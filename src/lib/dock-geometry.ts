/**
 * Pure mathematical geometry helpers for the Zenyth Adaptive Dock's
 * unified continuous morphing surface (Dynamic Island / visionOS style).
 *
 * Generates ONE single closed SVG path uniting a dock capsule and its
 * emerging contextual wing (with smooth concave fillets and zero seams,
 * duplicated borders, or doubled shadows).
 */

export interface UnifiedCapsuleGeometry {
  dockW: number;
  dockH: number;
  dockR: number;
  wingW: number;
  wingTop: number; // relative to dock capsule top (0 = flush with dock top, negative = extends above dock)
  wingH: number;
  wingR: number;
  filletR?: number;
}

const fmt = (n: number): string => {
  if (!Number.isFinite(n)) return '0';
  return Math.abs(n) < 0.005 ? '0' : Number(n.toFixed(2)).toString();
};

/**
 * Builds a single continuous closed SVG path string for a dock capsule
 * smoothly merged with an expanding right-hand wing.
 *
 * Handles every vertical alignment cleanly without jumps or self-intersections:
 *  - wingW <= 0.5: pure rounded rectangle for the resting capsule
 *  - wingTop > 0: concave fillet from dock right edge into wing top edge
 *  - wingTop == 0: seamless continuous straight top edge
 *  - wingTop < 0: concave fillet turning upward from dock top edge into wing left edge
 *  - wingBottom < dockH: concave fillet from wing bottom edge back to dock right edge
 *  - wingBottom == dockH: seamless continuous straight bottom edge
 *  - wingBottom > dockH: concave fillet turning leftward from wing left edge into dock bottom edge
 */
export function buildUnifiedCapsulePath(geo: UnifiedCapsuleGeometry): string {
  const dockW = Math.max(16, geo.dockW);
  const dockH = Math.max(16, geo.dockH);
  const dockR = Math.min(Math.max(4, geo.dockR), dockW / 2, dockH / 2);
  const wingW = Math.max(0, geo.wingW);

  // Resting state: pure rounded capsule
  if (wingW <= 0.5) {
    return [
      `M ${fmt(dockR)} 0`,
      `H ${fmt(dockW - dockR)}`,
      `A ${fmt(dockR)} ${fmt(dockR)} 0 0 1 ${fmt(dockW)} ${fmt(dockR)}`,
      `V ${fmt(dockH - dockR)}`,
      `A ${fmt(dockR)} ${fmt(dockR)} 0 0 1 ${fmt(dockW - dockR)} ${fmt(dockH)}`,
      `H ${fmt(dockR)}`,
      `A ${fmt(dockR)} ${fmt(dockR)} 0 0 1 0 ${fmt(dockH - dockR)}`,
      `V ${fmt(dockR)}`,
      `A ${fmt(dockR)} ${fmt(dockR)} 0 0 1 ${fmt(dockR)} 0`,
      'Z',
    ].join(' ');
  }

  const wingH = Math.max(24, geo.wingH);
  const wingTop = geo.wingTop;
  const wingBottom = wingTop + wingH;
  const rightX = dockW + wingW;

  // Scale wing outer radii smoothly as wingW grows from 0 so early frames never pinch
  const baseWingR = Math.min(geo.wingR, wingH / 2, Math.max(6, wingW * 0.48));
  const maxFillet = Math.min(geo.filletR ?? 18, wingW * 0.42, dockW * 0.35);

  const cmds: string[] = [];

  // Start at top-left after dock's top-left corner arc
  cmds.push(`M ${fmt(dockR)} 0`);

  // --- TOP TRANSITION (Dock Top -> Wing Top) ---
  if (wingTop > 1) {
    // Wing starts below dock top: dock top-right corner + right edge + concave fillet into wing top
    const availableTopSpace = wingTop;
    const trR = Math.min(dockR, availableTopSpace * 0.55);
    const fTop = Math.min(maxFillet, Math.max(0, availableTopSpace - trR), wingH * 0.35);

    cmds.push(`H ${fmt(dockW - trR)}`);
    if (trR > 0.2) {
      cmds.push(`A ${fmt(trR)} ${fmt(trR)} 0 0 1 ${fmt(dockW)} ${fmt(trR)}`);
    } else {
      cmds.push(`L ${fmt(dockW)} 0`);
    }
    cmds.push(`V ${fmt(wingTop - fTop)}`);
    if (fTop > 0.2) {
      cmds.push(`Q ${fmt(dockW)} ${fmt(wingTop)} ${fmt(dockW + fTop)} ${fmt(wingTop)}`);
    } else {
      cmds.push(`L ${fmt(dockW)} ${fmt(wingTop)}`);
    }
  } else if (wingTop < -1) {
    // Wing rises above dock top: concave fillet turning UP from dock top edge into wing's top-left corner
    const rise = -wingTop;
    const fUp = Math.min(maxFillet, rise * 0.42, (dockW - dockR) * 0.6);
    const wingTL = Math.min(baseWingR, Math.max(0, rise - fUp), wingW * 0.46);

    cmds.push(`H ${fmt(dockW - fUp)}`);
    if (fUp > 0.2) {
      cmds.push(`Q ${fmt(dockW)} 0 ${fmt(dockW)} ${fmt(-fUp)}`);
    } else {
      cmds.push(`L ${fmt(dockW)} 0`);
    }
    cmds.push(`V ${fmt(wingTop + wingTL)}`);
    if (wingTL > 0.2) {
      cmds.push(`A ${fmt(wingTL)} ${fmt(wingTL)} 0 0 1 ${fmt(dockW + wingTL)} ${fmt(wingTop)}`);
    } else {
      cmds.push(`L ${fmt(dockW)} ${fmt(wingTop)}`);
    }
  } else {
    // Flush top alignment (|wingTop| <= 1): continuous straight top edge
    cmds.push(`H ${fmt(dockW)}`);
    if (Math.abs(wingTop) > 0.05) {
      cmds.push(`L ${fmt(dockW)} ${fmt(wingTop)}`);
    }
  }

  // --- WING OUTER RIGHT EDGE ---
  const wingTR = Math.min(baseWingR, wingW * 0.5, wingH * 0.48);
  const wingBR = Math.min(baseWingR, wingW * 0.5, wingH * 0.48);

  cmds.push(`H ${fmt(rightX - wingTR)}`);
  cmds.push(`A ${fmt(wingTR)} ${fmt(wingTR)} 0 0 1 ${fmt(rightX)} ${fmt(wingTop + wingTR)}`);
  cmds.push(`V ${fmt(wingBottom - wingBR)}`);
  cmds.push(`A ${fmt(wingBR)} ${fmt(wingBR)} 0 0 1 ${fmt(rightX - wingBR)} ${fmt(wingBottom)}`);

  // --- BOTTOM TRANSITION (Wing Bottom -> Dock Bottom) ---
  if (wingBottom < dockH - 1) {
    // Wing ends above dock bottom: concave fillet down into dock right edge + dock bottom-right corner
    const availableBotSpace = dockH - wingBottom;
    const brR = Math.min(dockR, availableBotSpace * 0.55);
    const fBot = Math.min(maxFillet, Math.max(0, availableBotSpace - brR), wingH * 0.35);

    cmds.push(`H ${fmt(dockW + fBot)}`);
    if (fBot > 0.2) {
      cmds.push(`Q ${fmt(dockW)} ${fmt(wingBottom)} ${fmt(dockW)} ${fmt(wingBottom + fBot)}`);
    } else {
      cmds.push(`L ${fmt(dockW)} ${fmt(wingBottom)}`);
    }
    cmds.push(`V ${fmt(dockH - brR)}`);
    if (brR > 0.2) {
      cmds.push(`A ${fmt(brR)} ${fmt(brR)} 0 0 1 ${fmt(dockW - brR)} ${fmt(dockH)}`);
    } else {
      cmds.push(`L ${fmt(dockW)} ${fmt(dockH)}`);
    }
  } else if (wingBottom > dockH + 1) {
    // Wing extends below dock bottom: wing bottom-left corner turning up + concave fillet into dock bottom edge
    const drop = wingBottom - dockH;
    const fDown = Math.min(maxFillet, drop * 0.42, (dockW - dockR) * 0.6);
    const wingBL = Math.min(baseWingR, Math.max(0, drop - fDown), wingW * 0.46);

    cmds.push(`H ${fmt(dockW + wingBL)}`);
    if (wingBL > 0.2) {
      cmds.push(
        `A ${fmt(wingBL)} ${fmt(wingBL)} 0 0 1 ${fmt(dockW)} ${fmt(wingBottom - wingBL)}`
      );
    } else {
      cmds.push(`L ${fmt(dockW)} ${fmt(wingBottom)}`);
    }
    cmds.push(`V ${fmt(dockH + fDown)}`);
    if (fDown > 0.2) {
      cmds.push(`Q ${fmt(dockW)} ${fmt(dockH)} ${fmt(dockW - fDown)} ${fmt(dockH)}`);
    } else {
      cmds.push(`L ${fmt(dockW)} ${fmt(dockH)}`);
    }
  } else {
    // Flush bottom alignment (|wingBottom - dockH| <= 1): continuous straight bottom edge
    cmds.push(`H ${fmt(dockW)}`);
    if (Math.abs(wingBottom - dockH) > 0.05) {
      cmds.push(`L ${fmt(dockW)} ${fmt(dockH)}`);
    }
  }

  // --- DOCK BOTTOM & LEFT EDGE ---
  cmds.push(`H ${fmt(dockR)}`);
  cmds.push(`A ${fmt(dockR)} ${fmt(dockR)} 0 0 1 0 ${fmt(dockH - dockR)}`);
  cmds.push(`V ${fmt(dockR)}`);
  cmds.push(`A ${fmt(dockR)} ${fmt(dockR)} 0 0 1 ${fmt(dockR)} 0`);
  cmds.push('Z');

  return cmds.join(' ');
}

/**
 * Computes viewport-clamped vertical placement for a wing attached to a dock capsule,
 * returning the wing's `top` relative to the capsule's top edge (`capsuleTopY`).
 */
export function computeClampedWingTop(params: {
  capsuleTopY: number;
  originCenterY: number;
  wingHeight: number;
  viewportHeight: number;
  edgeMargin?: number;
  anchorBias?: number;
}): number {
  const edgeMargin = params.edgeMargin ?? 16;
  const anchorBias = params.anchorBias ?? 0.34;
  const idealViewportTop =
    params.originCenterY - Math.min(params.wingHeight * anchorBias, 88);
  const maxViewportTop = Math.max(
    edgeMargin,
    params.viewportHeight - params.wingHeight - edgeMargin
  );
  const clampedViewportTop = Math.round(
    Math.min(Math.max(idealViewportTop, edgeMargin), maxViewportTop)
  );
  return clampedViewportTop - params.capsuleTopY;
}

/**
 * Computes the physical overlap ratio [0..1] between the moving ivory selection
 * indicator and a target button slot so icon foreground contrast transitions in
 * exact lockstep with the indicator's physical arrival.
 */
export function computeIndicatorOverlap(
  indicatorTop: number,
  buttonTop: number,
  buttonHeight: number
): number {
  if (buttonHeight <= 0) return 0;
  const distance = Math.abs(indicatorTop - buttonTop);
  const activationBand = buttonHeight * 0.72;
  if (distance >= activationBand) return 0;
  const t = 1 - distance / activationBand;
  // Smoothstep curve for perceptually balanced contrast arrival
  return t * t * (3 - 2 * t);
}

/**
 * Linearly interpolates between two RGB color triples based on overlap t in [0..1].
 */
export function mixRgbColor(
  from: readonly [number, number, number],
  to: readonly [number, number, number],
  t: number
): string {
  const k = Math.min(1, Math.max(0, t));
  const r = Math.round(from[0] + (to[0] - from[0]) * k);
  const g = Math.round(from[1] + (to[1] - from[1]) * k);
  const b = Math.round(from[2] + (to[2] - from[2]) * k);
  return `rgb(${r}, ${g}, ${b})`;
}
