/**
 * ZENYTH — CONSOLIDATED PHYSICAL MOTION SYSTEM
 * Pure, deterministic timing tokens and geometry helpers powering:
 * - Origin-based reversible FLIP modals, sheets, and drawers
 * - Genie-inspired contextual popover emergence & dismissal
 * - Interruptible FLIP list/grid redistribution and rank position swaps
 *
 * Every function is pure and unit-testable with zero DOM dependencies.
 */

export const MOTION_TOKENS = {
  duration: {
    press: 90,
    minor: 160,
    slide: 280,
    expand: 320,
    close: 210,
    genie: 320,
    genieClose: 200,
    shared: 380,
    flip: 340,
    counter: 520,
  },
  easing: {
    standard: 'cubic-bezier(0.22, 1, 0.36, 1)',
    spring: 'cubic-bezier(0.16, 1, 0.3, 1)',
    exit: 'cubic-bezier(0.32, 0, 0.58, 1)',
  },
} as const;

export interface OriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface OriginSurfaceDelta {
  dx: number;
  dy: number;
  scaleX: number;
  scaleY: number;
  hasOrigin: boolean;
}

export interface GeniePopoverGeometry {
  originXPercent: number;
  originYPercent: number;
  startDx: number;
  startDy: number;
  startScaleX: number;
  startScaleY: number;
  hasOrigin: boolean;
}

export interface FlipItemDelta {
  dx: number;
  dy: number;
  shouldAnimate: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Checks whether a captured origin rectangle is valid and reasonably visible
 * within the current viewport. Prevents flying surfaces off-screen if the user
 * scrolled far away or the origin unmounted before dismissal.
 */
export function isRectVisibleInViewport(
  rect: OriginRect | null | undefined,
  viewport: ViewportSize,
  margin = 96
): rect is OriginRect {
  if (!rect) return false;
  if (rect.width <= 0 || rect.height <= 0) return false;
  if (viewport.width <= 0 || viewport.height <= 0) return false;

  const right = rect.left + rect.width;
  const bottom = rect.top + rect.height;

  return (
    right >= -margin &&
    rect.left <= viewport.width + margin &&
    bottom >= -margin &&
    rect.top <= viewport.height + margin
  );
}

/**
 * Computes clamped FLIP transform deltas from a triggering object rect into a
 * resting modal/sheet/drawer rect. When no valid visible origin exists, returns
 * a calm restrained fallback (`hasOrigin: false`) so surfaces never jump awkwardly.
 */
export function computeOriginSurfaceDelta(
  originRect: OriginRect | null | undefined,
  targetRect: OriginRect | null | undefined,
  viewport: ViewportSize,
  variant: 'center' | 'drawer-right' = 'center'
): OriginSurfaceDelta {
  if (!targetRect || targetRect.width <= 0 || targetRect.height <= 0) {
    return { dx: 0, dy: 12, scaleX: 0.96, scaleY: 0.96, hasOrigin: false };
  }

  if (!isRectVisibleInViewport(originRect, viewport)) {
    if (variant === 'drawer-right') {
      return {
        dx: Math.min(48, targetRect.width * 0.14),
        dy: 0,
        scaleX: 0.985,
        scaleY: 0.985,
        hasOrigin: false,
      };
    }
    return { dx: 0, dy: 14, scaleX: 0.96, scaleY: 0.96, hasOrigin: false };
  }

  const originCenterX = originRect.left + originRect.width / 2;
  const originCenterY = originRect.top + originRect.height / 2;
  const targetCenterX = targetRect.left + targetRect.width / 2;
  const targetCenterY = targetRect.top + targetRect.height / 2;

  const rawDx = originCenterX - targetCenterX;
  const rawDy = originCenterY - targetCenterY;

  if (variant === 'drawer-right') {
    // Drawers emerge along a smooth arc from the clicked row/avatar while maintaining
    // structural composure so tall panels never squash uncomfortably.
    const dx = clamp(rawDx * 0.58, -viewport.width * 0.55, viewport.width * 0.35);
    const dy = clamp(rawDy * 0.45, -viewport.height * 0.42, viewport.height * 0.42);
    const scaleX = clamp(Math.max(0.76, originRect.width / targetRect.width), 0.76, 0.95);
    const scaleY = clamp(Math.max(0.72, originRect.height / targetRect.height), 0.72, 0.94);

    return { dx, dy, scaleX, scaleY, hasOrigin: true };
  }

  // Center modal/sheet: blend physical travel with controlled scale so small buttons
  // expand naturally into generous rounded surfaces without harsh distortion.
  const travelWeight = 0.72;
  const dx = clamp(rawDx * travelWeight, -viewport.width * 0.48, viewport.width * 0.48);
  const dy = clamp(rawDy * travelWeight, -viewport.height * 0.48, viewport.height * 0.48);

  const rawScaleX = originRect.width / targetRect.width;
  const rawScaleY = originRect.height / targetRect.height;

  // Keep aspect ratio dignified while visibly honoring the trigger's footprint
  const scaleX = clamp(Math.max(rawScaleX, 0.56), 0.56, 0.96);
  const scaleY = clamp(Math.max(rawScaleY, 0.52), 0.52, 0.96);

  return { dx, dy, scaleX, scaleY, hasOrigin: true };
}

/**
 * Computes Genie-inspired emergence geometry for contextual popovers and dropdowns
 * anchored to a triggering pill or circular button.
 */
export function computeGeniePopoverGeometry(
  triggerRect: OriginRect | null | undefined,
  panelRect: OriginRect | null | undefined,
  viewport: ViewportSize
): GeniePopoverGeometry {
  if (
    !panelRect ||
    panelRect.width <= 0 ||
    panelRect.height <= 0 ||
    !isRectVisibleInViewport(triggerRect, viewport)
  ) {
    return {
      originXPercent: 50,
      originYPercent: 0,
      startDx: 0,
      startDy: -10,
      startScaleX: 0.9,
      startScaleY: 0.84,
      hasOrigin: false,
    };
  }

  const triggerCenterX = triggerRect.left + triggerRect.width / 2;
  const triggerCenterY = triggerRect.top + triggerRect.height / 2;
  const panelCenterY = panelRect.top + panelRect.height / 2;

  const originXPercent = clamp(
    ((triggerCenterX - panelRect.left) / panelRect.width) * 100,
    10,
    90
  );
  const opensAbove = triggerCenterY > panelCenterY;
  const originYPercent = opensAbove ? 100 : 0;

  const startDy = opensAbove ? 12 : -12;
  const startDx = clamp((triggerCenterX - (panelRect.left + panelRect.width / 2)) * 0.14, -18, 18);

  // Subtle funnel taper echoing the Adaptive Dock's Genie silhouette
  const startScaleX = clamp(triggerRect.width / panelRect.width, 0.48, 0.86);
  const startScaleY = 0.24;

  return {
    originXPercent,
    originYPercent,
    startDx,
    startDy,
    startScaleX,
    startScaleY,
    hasOrigin: true,
  };
}

/**
 * Computes safe FLIP displacement between previous and next positions of a
 * persisting list or grid item (e.g., Rankings filter, Ladder swap, Shop filter).
 */
export function computeFlipItemDelta(
  prevRect: OriginRect | null | undefined,
  nextRect: OriginRect | null | undefined,
  maxDistance = 560
): FlipItemDelta {
  if (!prevRect || !nextRect) {
    return { dx: 0, dy: 0, shouldAnimate: false };
  }

  const dx = prevRect.left - nextRect.left;
  const dy = prevRect.top - nextRect.top;
  const distance = Math.hypot(dx, dy);

  if (distance < 1.5 || distance > maxDistance) {
    return { dx: 0, dy: 0, shouldAnimate: false };
  }

  return { dx, dy, shouldAnimate: true };
}
