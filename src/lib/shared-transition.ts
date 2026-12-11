import type { RouteId } from '../types/zenyth';

export type SharedAnchorKey =
  | 'profile-avatar'
  | 'daily-surface'
  | 'daily-balance-zt'
  | 'daily-balance-xp'
  | 'combat-rank'
  | 'rankings-standing'
  | 'event-surface'
  | 'announcement-item'
  | 'cosmetic-item'
  | 'economy-balance-zt'
  | 'notification-origin';

export interface AnchorRectSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
  borderRadius: string;
}

export interface SharedFlightTransform {
  dx: number;
  dy: number;
  scaleX: number;
  scaleY: number;
  fromRadius: string;
  shouldAnimate: boolean;
}

export interface SharedTransitionPayload {
  eventId?: string;
  announcementId?: string;
  cosmeticId?: string;
}

export interface OverviewEntrancePolicy {
  animateEntrance: boolean;
  direction: 'none' | 'forward' | 'back';
}

const MAX_FLIGHT_SCALE_RATIO = 3.2;
const MIN_FLIGHT_SCALE_RATIO = 0.28;
const MIN_TRAVEL_THRESHOLD_PX = 1.5;

/**
 * Pure FLIP geometry computation between an outgoing anchor snapshot and its
 * incoming destination bounding rect. Uses uniform scaling for circular/avatar
 * anchors so portraits enlarge or shrink cleanly without distortion.
 */
export function computeSharedElementFlight(
  from: AnchorRectSnapshot,
  to: AnchorRectSnapshot,
  options?: { preserveAspect?: boolean }
): SharedFlightTransform {
  if (from.width <= 0 || from.height <= 0 || to.width <= 0 || to.height <= 0) {
    return {
      dx: 0,
      dy: 0,
      scaleX: 1,
      scaleY: 1,
      fromRadius: from.borderRadius,
      shouldAnimate: false,
    };
  }

  const fromCenterX = from.left + from.width / 2;
  const fromCenterY = from.top + from.height / 2;
  const toCenterX = to.left + to.width / 2;
  const toCenterY = to.top + to.height / 2;

  const dx = fromCenterX - toCenterX;
  const dy = fromCenterY - toCenterY;

  const rawScaleX = from.width / to.width;
  const rawScaleY = from.height / to.height;

  const clampScale = (s: number) =>
    Math.min(MAX_FLIGHT_SCALE_RATIO, Math.max(MIN_FLIGHT_SCALE_RATIO, s));

  let scaleX = clampScale(rawScaleX);
  let scaleY = clampScale(rawScaleY);

  if (options?.preserveAspect) {
    const avg = clampScale((rawScaleX + rawScaleY) / 2);
    scaleX = avg;
    scaleY = avg;
  }

  const movedEnough =
    Math.abs(dx) >= MIN_TRAVEL_THRESHOLD_PX ||
    Math.abs(dy) >= MIN_TRAVEL_THRESHOLD_PX ||
    Math.abs(scaleX - 1) >= 0.04 ||
    Math.abs(scaleY - 1) >= 0.04;

  return {
    dx,
    dy,
    scaleX,
    scaleY,
    fromRadius: from.borderRadius,
    shouldAnimate: movedEnough,
  };
}

/**
 * Determines whether a route change should play a restrained directional page
 * entrance. Returning to Overview NEVER replays its entrance animation, and
 * transitions with active shared-element continuity skip generic page pop-ins.
 */
export function resolveOverviewEntrancePolicy(params: {
  fromRoute: RouteId | null;
  toRoute: RouteId;
  hasVisitedOverview: boolean;
  hasSharedMatch: boolean;
  reducedMotion: boolean;
}): OverviewEntrancePolicy {
  const { fromRoute, toRoute, hasVisitedOverview, hasSharedMatch, reducedMotion } = params;

  if (reducedMotion || fromRoute === null || fromRoute === toRoute) {
    return { animateEntrance: false, direction: 'none' };
  }

  // Never replay Overview entrance animations when returning to Overview
  if (toRoute === 'overview' && hasVisitedOverview) {
    return { animateEntrance: false, direction: 'none' };
  }

  if (hasSharedMatch) {
    return { animateEntrance: false, direction: 'none' };
  }

  if (fromRoute === 'overview') {
    return { animateEntrance: true, direction: 'forward' };
  }

  if (toRoute === 'overview') {
    return { animateEntrance: true, direction: 'back' };
  }

  return { animateEntrance: true, direction: 'forward' };
}

export const CIRCULAR_SHARED_KEYS: ReadonlySet<SharedAnchorKey> = new Set([
  'profile-avatar',
  'combat-rank',
]);
