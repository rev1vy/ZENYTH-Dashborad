/**
 * Lightweight, zero-dependency damped harmonic oscillator spring physics engine
 * for interruptible 60–120fps spatial UI motion (indicator travel, Dynamic Island
 * geometry morphing, and magnetic dock displacement).
 */

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
  precision?: number;
}

export const SPRING_INDICATOR: SpringConfig = {
  stiffness: 340,
  damping: 29,
  mass: 1,
  precision: 0.1,
};

/**
 * Returns a distance-sensitive spring configuration for the sliding ivory indicator:
 * - Short hops (1 slot ~58px): crisp, snappy ~250ms settle
 * - Long sweeps (Home -> Community ~232px+): smooth velocity-carrying ~340-400ms travel
 *   with subtle, controlled elasticity and zero rubbery oscillation.
 */
export function getDistanceAdaptedIndicatorSpring(distancePx: number): SpringConfig {
  const d = Math.abs(distancePx);
  if (d <= 80) {
    return { stiffness: 420, damping: 34, mass: 0.96, precision: 0.1 };
  }
  if (d <= 180) {
    return { stiffness: 330, damping: 28.5, mass: 1.0, precision: 0.1 };
  }
  // Long end-to-end sweep (e.g., Home -> Community or Home -> Settings): ~360-400ms expressive glide
  return { stiffness: 235, damping: 24.5, mass: 1.05, precision: 0.1 };
}

/**
 * Computes subtle directional stretch along the direction of vertical slider travel.
 * Conserves visual volume (slight height expansion + tiny horizontal narrowing)
 * and relaxes cleanly to resting 52px proportions as velocity settles to zero.
 */
export function computeSliderStretch(
  velocityPxPerSec: number,
  baseHeight = 52
): { height: number; topOffset: number; scaleX: number } {
  const speed = Math.abs(velocityPxPerSec);
  // Bounded soft-knee stretch: max +8.5px (~16%) during rapid long-distance sweep
  const normalized = Math.min(1, speed / 1450);
  const eased = normalized * normalized * (3 - 2 * normalized);
  const extraHeight = eased * 8.5;
  const height = baseHeight + extraHeight;
  // Slightly trail the leading edge so elongation feels physically directional
  const direction = velocityPxPerSec >= 0 ? 1 : -1;
  const topOffset = -extraHeight * (direction > 0 ? 0.62 : 0.38);
  const scaleX = 1 - eased * 0.045;
  return { height, topOffset, scaleX };
}

export const SPRING_MORPH: SpringConfig = {
  stiffness: 350,
  damping: 31,
  mass: 1,
  precision: 0.2,
};

export const SPRING_GENIE_OPEN: SpringConfig = {
  stiffness: 215,
  damping: 24.5,
  mass: 1.02,
  precision: 0.0025,
};

export const SPRING_GENIE_CLOSE: SpringConfig = {
  stiffness: 295,
  damping: 30,
  mass: 0.94,
  precision: 0.003,
};

export const SPRING_PANEL_GLIDE: SpringConfig = {
  stiffness: 310,
  damping: 29,
  mass: 1.0,
  precision: 0.18,
};

export const SPRING_WING_OPEN: SpringConfig = {
  stiffness: 380,
  damping: 31,
  mass: 0.96,
  precision: 0.25,
};

export const SPRING_WING_CLOSE: SpringConfig = {
  stiffness: 500,
  damping: 38,
  mass: 0.88,
  precision: 0.25,
};

export const SPRING_DISMISS: SpringConfig = {
  stiffness: 500,
  damping: 38,
  mass: 0.88,
  precision: 0.25,
};

export const SPRING_MAGNETIC: SpringConfig = {
  stiffness: 340,
  damping: 26,
  mass: 0.85,
  precision: 0.02,
};

export interface SpringStepResult {
  value: number;
  velocity: number;
  settled: boolean;
}

/**
 * Pure semi-implicit Euler integration step for a damped spring.
 * Clamps dt to prevent instability after tab suspension.
 */
export function stepSpring(
  value: number,
  velocity: number,
  target: number,
  dtSeconds: number,
  config: SpringConfig
): SpringStepResult {
  const mass = config.mass ?? 1;
  const precision = config.precision ?? 0.1;
  const dt = Math.min(Math.max(dtSeconds, 0.001), 0.032);

  // Sub-step if frame delta is long for rock-solid high-stiffness stability
  const steps = dt > 0.018 ? 2 : 1;
  const subDt = dt / steps;

  let x = value;
  let v = velocity;

  for (let i = 0; i < steps; i++) {
    const displacement = x - target;
    const springForce = -config.stiffness * displacement;
    const dampingForce = -config.damping * v;
    const acceleration = (springForce + dampingForce) / mass;
    v += acceleration * subDt;
    x += v * subDt;
  }

  const isSettled =
    Math.abs(target - x) <= precision && Math.abs(v) <= precision * 4;

  if (isSettled) {
    return { value: target, velocity: 0, settled: true };
  }

  return { value: x, velocity: v, settled: false };
}

export interface SpringController {
  setTarget: (nextTarget: number, config?: SpringConfig) => void;
  snap: (nextValue: number) => void;
  getValue: () => number;
  getVelocity: () => number;
  stop: () => void;
}

/**
 * Interruptible rAF spring controller that mutates DOM directly via `onUpdate`
 * without triggering React re-renders per frame.
 */
export function createSpringController(
  initialValue: number,
  onUpdate: (value: number, velocity: number) => void,
  defaultConfig: SpringConfig = SPRING_INDICATOR
): SpringController {
  let value = initialValue;
  let velocity = 0;
  let target = initialValue;
  let activeConfig = defaultConfig;
  let rafId: number | null = null;
  let lastTime: number | null = null;

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTime = null;
  };

  const tick = (now: number) => {
    const dt = lastTime === null ? 1 / 60 : (now - lastTime) / 1000;
    lastTime = now;

    const next = stepSpring(value, velocity, target, dt, activeConfig);
    value = next.value;
    velocity = next.velocity;
    onUpdate(value, velocity);

    if (next.settled) {
      rafId = null;
      lastTime = null;
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };

  const setTarget = (nextTarget: number, config?: SpringConfig) => {
    target = nextTarget;
    if (config) activeConfig = config;

    if (
      Math.abs(target - value) <= (activeConfig.precision ?? 0.1) &&
      Math.abs(velocity) <= (activeConfig.precision ?? 0.1) * 4
    ) {
      value = target;
      velocity = 0;
      onUpdate(value, 0);
      stop();
      return;
    }

    if (rafId === null) {
      lastTime = null;
      rafId = requestAnimationFrame(tick);
    }
  };

  const snap = (nextValue: number) => {
    stop();
    value = nextValue;
    target = nextValue;
    velocity = 0;
    onUpdate(value, 0);
  };

  return {
    setTarget,
    snap,
    getValue: () => value,
    getVelocity: () => velocity,
    stop,
  };
}

/**
 * Computes a viewport-safe top coordinate for the contextual navigation panel
 * anchored beside its origin icon, preventing clipping on short viewports.
 */
export function computeClampedPanelTop(
  originCenterY: number,
  panelHeight: number,
  viewportHeight: number,
  edgeMargin = 16
): { top: number; originOffsetY: number } {
  const idealTop = originCenterY - Math.min(panelHeight * 0.36, 92);
  const maxTop = Math.max(edgeMargin, viewportHeight - panelHeight - edgeMargin);
  const clampedTop = Math.round(Math.min(Math.max(idealTop, edgeMargin), maxTop));
  const originOffsetY = Math.round(
    Math.min(Math.max(originCenterY - clampedTop, 22), Math.max(22, panelHeight - 22))
  );
  return { top: clampedTop, originOffsetY };
}
