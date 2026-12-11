/**
 * Parametric Horizontal macOS Genie Effect & Dual-Layer Slider Clip Geometry.
 *
 * Pure mathematical functions (zero DOM dependencies) enabling deterministic
 * unit tests and 60–120fps rAF SVG path + clip-path rendering.
 *
 * Core Genie principle:
 *  - During p in (0, 1), the contextual surface emerges horizontally from the
 *    exact clicked icon region (originX, originCenterY) with a genuine curved
 *    S-curve funnel silhouette whose leading right edge extends & unfolds ahead
 *    of the trailing pinched left neck.
 *  - As p -> 1, the left neck detaches cleanly from the dock across the gap
 *    and resolves into a completely separate, perfectly rounded floating island.
 *  - As p -> 0 (closing), the exact reverse pulls the panel smoothly back into
 *    a narrowing curved funnel absorbed straight into the originating icon.
 */

export interface GeniePanelGeometryInput {
  /** Animation progress in [0..1] (0 = absorbed into icon, 1 = settled separate floating island) */
  progress: number;
  /** Origin X inside the clicked dock icon (viewport px) */
  originX: number;
  /** Origin Y center of the clicked dock icon (viewport px) */
  originCenterY: number;
  /** Compact height of the icon origin mouth (default 34px) */
  originHeight?: number;
  /** Settled left X of the separate floating island (dockRightEdge + gap) */
  panelLeft: number;
  /** Settled top Y of the floating island */
  panelTop: number;
  /** Settled width of the floating island */
  panelWidth: number;
  /** Settled height of the floating island */
  panelHeight: number;
  /** Settled corner radius of the floating island (default 26px) */
  panelRadius?: number;
}

export interface GenieShapeResult {
  /** Closed SVG path in viewport coordinates (or local coordinates if offset subtracted) */
  pathD: string;
  /** Current bounding box of the live silhouette */
  leftX: number;
  rightX: number;
  leftTopY: number;
  leftBotY: number;
  rightTopY: number;
  rightBotY: number;
  /** Content layer reveal opacity [0..1] derived directly from physical surface opening */
  contentOpacity: number;
  /** Restrained horizontal entrance offset (px) for unstretched typography */
  contentShiftX: number;
  /** Ambient shadow strength [0..1] developing as island separates from origin */
  shadowStrength: number;
  /** True when fully settled as an independent rounded island */
  isSettledIsland: boolean;
}

export interface ButtonClipSlice {
  visible: boolean;
  /** Top inset in px inside the button */
  topInset: number;
  /** Bottom inset in px inside the button */
  bottomInset: number;
  /** CSS clip-path value ready for direct DOM assignment */
  clipPath: string;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const easeOutCubic = (t: number): number => {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
};

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

const fmt = (n: number): string => {
  if (!Number.isFinite(n)) return '0';
  return Math.abs(n) < 0.005 ? '0' : Number(n.toFixed(2)).toString();
};

/**
 * Pure analytic rounded rectangle SVG path for the settled floating island (p === 1).
 */
export function buildRoundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const width = Math.max(2, w);
  const height = Math.max(2, h);
  const radius = Math.min(Math.max(0, r), width / 2, height / 2);

  return [
    `M ${fmt(x + radius)} ${fmt(y)}`,
    `H ${fmt(x + width - radius)}`,
    `A ${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(x + width)} ${fmt(y + radius)}`,
    `V ${fmt(y + height - radius)}`,
    `A ${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(x + width - radius)} ${fmt(y + height)}`,
    `H ${fmt(x + radius)}`,
    `A ${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(x)} ${fmt(y + height - radius)}`,
    `V ${fmt(y + radius)}`,
    `A ${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(x + radius)} ${fmt(y)}`,
    'Z',
  ].join(' ');
}

/**
 * Generates a genuine horizontal macOS Genie Effect curved funnel SVG silhouette
 * that smoothly connects the compact icon origin to the full floating island,
 * then detaches and resolves C1-continuously into an independent rounded rectangle.
 *
 * All coordinates are expressed relative to `(originX, 0)` or absolute viewport
 * space directly — pass viewport coords and render inside a `fixed inset-0` SVG
 * for zero coordinate-space clipping!
 */
export function buildGeniePanelShape(input: GeniePanelGeometryInput): GenieShapeResult {
  const p = clamp01(input.progress);
  const panelRadius = input.panelRadius ?? 26;
  const originHeight = Math.max(18, input.originHeight ?? 32);
  const panelWidth = Math.max(40, input.panelWidth);
  const panelHeight = Math.max(48, input.panelHeight);
  const panelLeft = input.panelLeft;
  const panelRight = panelLeft + panelWidth;
  const panelTop = input.panelTop;
  const panelBottom = panelTop + panelHeight;

  const originTop = input.originCenterY - originHeight / 2;
  const originBot = input.originCenterY + originHeight / 2;

  // Fully absorbed inside icon
  if (p <= 0.002) {
    return {
      pathD: '',
      leftX: input.originX,
      rightX: input.originX,
      leftTopY: originTop,
      leftBotY: originBot,
      rightTopY: originTop,
      rightBotY: originBot,
      contentOpacity: 0,
      contentShiftX: -12,
      shadowStrength: 0,
      isSettledIsland: false,
    };
  }

  // Fully settled as a clean independent floating island (zero Genie deformation)
  if (p >= 0.996) {
    return {
      pathD: buildRoundedRectPath(panelLeft, panelTop, panelWidth, panelHeight, panelRadius),
      leftX: panelLeft,
      rightX: panelRight,
      leftTopY: panelTop,
      leftBotY: panelBottom,
      rightTopY: panelTop,
      rightBotY: panelBottom,
      contentOpacity: 1,
      contentShiftX: 0,
      shadowStrength: 1,
      isSettledIsland: true,
    };
  }

  // --- TWO-PHASE HORIZONTAL GENIE KINEMATICS ---
  // 1. Leading right edge shoots out early to establish horizontal reach
  const rightXProgress = easeOutCubic(clamp01(p / 0.76));
  // 2. Trailing left edge stays anchored at icon mouth during early expansion,
  //    then pulls free across the dock gap to settle at panelLeft
  const leftXProgress = smoothstep(0.24, 0.98, p);

  const leftX = lerp(input.originX, panelLeft, leftXProgress);
  const rightX = Math.max(
    leftX + 10,
    lerp(input.originX + 14, panelRight, rightXProgress)
  );
  const spanX = rightX - leftX;

  // 3. Asynchronous vertical unfolding:
  //    - Right side unfolds quickly to full panel height (creates the iconic wide bell!)
  //    - Left side stays pinched at the icon height much longer (creates the iconic narrow funnel neck!)
  const rightUnfold = smoothstep(0.06, 0.74, p);
  const leftUnfold = smoothstep(0.46, 0.99, p);

  const leftTopY = lerp(originTop, panelTop, leftUnfold);
  const leftBotY = lerp(originBot, panelBottom, leftUnfold);
  const rightTopY = lerp(originTop, panelTop, rightUnfold);
  const rightBotY = lerp(originBot, panelBottom, rightUnfold);

  const leftH = Math.max(12, leftBotY - leftTopY);
  const rightH = Math.max(14, rightBotY - rightTopY);

  // Corner radii scale cleanly with live local end heights & span so corners never pinch
  const rLeft = Math.min(panelRadius, leftH * 0.46, spanX * 0.34);
  const rRight = Math.min(panelRadius, rightH * 0.46, spanX * 0.38);

  const curveStartX = leftX + rLeft;
  const curveEndX = Math.max(curveStartX + 1, rightX - rRight);

  // Genie funnel profile curve:
  // Uses a raised-cosine S-curve with gentle belly inflection (macOS Genie signature)
  // that smoothly flattens to a straight horizontal line as leftUnfold -> 1.
  const genieEase = (u: number): number => {
    const c = clamp01(u);
    // Slightly front-loaded sinusoidal S-curve produces the unmistakable tapered neck
    const warped = Math.pow(c, 0.92);
    return 0.5 - 0.5 * Math.cos(Math.PI * warped);
  };

  // Subtle inward waist pinch strictly during the active funnel mid-phase (peaks at p ~ 0.48, 0 at p = 0 or 1)
  const funnelIntensity = Math.sin(Math.PI * smoothstep(0.05, 0.96, p));
  const neckWaistPinch = funnelIntensity * Math.min(16, Math.max(0, (rightH - leftH) * 0.13));

  const evalTopY = (u: number): number => {
    const s = genieEase(u);
    const base = lerp(leftTopY, rightTopY, s);
    // Gentle inward waist curve around u ~ 0.25..0.45 reinforces the graceful macOS Genie funnel silhouette
    const waist = Math.sin(Math.PI * Math.pow(clamp01(u), 0.72)) * (1 - u) * neckWaistPinch;
    return base + waist;
  };

  const evalBotY = (u: number): number => {
    const s = genieEase(u);
    const base = lerp(leftBotY, rightBotY, s);
    const waist = Math.sin(Math.PI * Math.pow(clamp01(u), 0.72)) * (1 - u) * neckWaistPinch;
    return base - waist;
  };

  const SAMPLES = 20;
  const cmds: string[] = [];

  // Start at top-left after left-top corner
  cmds.push(`M ${fmt(curveStartX)} ${fmt(leftTopY)}`);

  // Top Genie S-curve (left -> right)
  for (let i = 1; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    const x = lerp(curveStartX, curveEndX, u);
    const y = evalTopY(u);
    cmds.push(`L ${fmt(x)} ${fmt(y)}`);
  }

  // Right outer edge with smooth rounded corners
  cmds.push(
    `Q ${fmt(rightX)} ${fmt(rightTopY)} ${fmt(rightX)} ${fmt(rightTopY + rRight)}`
  );
  cmds.push(`V ${fmt(rightBotY - rRight)}`);
  cmds.push(
    `Q ${fmt(rightX)} ${fmt(rightBotY)} ${fmt(curveEndX)} ${fmt(rightBotY)}`
  );

  // Bottom Genie S-curve (right -> left)
  for (let i = SAMPLES - 1; i >= 0; i--) {
    const u = i / SAMPLES;
    const x = lerp(curveStartX, curveEndX, u);
    const y = evalBotY(u);
    cmds.push(`L ${fmt(x)} ${fmt(y)}`);
  }

  // Left cap with smooth rounded corners
  cmds.push(
    `Q ${fmt(leftX)} ${fmt(leftBotY)} ${fmt(leftX)} ${fmt(leftBotY - rLeft)}`
  );
  cmds.push(`V ${fmt(leftTopY + rLeft)}`);
  cmds.push(
    `Q ${fmt(leftX)} ${fmt(leftTopY)} ${fmt(curveStartX)} ${fmt(leftTopY)}`
  );
  cmds.push('Z');

  // Content reveal & withdrawal directly coupled to available unfolded surface area
  const contentReveal = smoothstep(0.58, 0.94, p);
  const contentShiftX = lerp(-10, 0, contentReveal);
  const shadowStrength = smoothstep(0.14, 0.92, p);

  return {
    pathD: cmds.join(' '),
    leftX,
    rightX,
    leftTopY,
    leftBotY,
    rightTopY,
    rightBotY,
    contentOpacity: contentReveal,
    contentShiftX,
    shadowStrength,
    isSettledIsland: false,
  };
}

/**
 * Computes the exact vertical CSS clip-path slice on a dock button where the
 * moving ivory selection slider physically overlaps it — enabling pixel-exact
 * progressive color inversion as the ivory slider sweeps over intermediate icons.
 */
export function computeClipSliceForButton(
  indicatorTop: number,
  indicatorHeight: number,
  buttonTop: number,
  buttonHeight: number,
  cornerRadius = 17
): ButtonClipSlice {
  const indBottom = indicatorTop + indicatorHeight;
  const btnBottom = buttonTop + buttonHeight;

  const overlapTop = Math.max(indicatorTop, buttonTop);
  const overlapBottom = Math.min(indBottom, btnBottom);

  if (overlapBottom - overlapTop <= 0.5 || buttonHeight <= 0) {
    return {
      visible: false,
      topInset: buttonHeight,
      bottomInset: 0,
      clipPath: 'inset(100% 0px 0px 0px)',
    };
  }

  const topInset = Math.max(0, overlapTop - buttonTop);
  const bottomInset = Math.max(0, btnBottom - overlapBottom);

  return {
    visible: true,
    topInset,
    bottomInset,
    clipPath: `inset(${fmt(topInset)}px 0px ${fmt(bottomInset)}px 0px round ${fmt(cornerRadius)}px)`,
  };
}
