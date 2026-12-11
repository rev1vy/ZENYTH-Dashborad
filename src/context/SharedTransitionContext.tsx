import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { usePlatform } from './PlatformContext';
import type { RouteId } from '../types/zenyth';
import {
  CIRCULAR_SHARED_KEYS,
  computeSharedElementFlight,
  resolveOverviewEntrancePolicy,
  type AnchorRectSnapshot,
  type OverviewEntrancePolicy,
  type SharedAnchorKey,
  type SharedTransitionPayload,
} from '../lib/shared-transition';
import { MOTION_TOKENS } from '../lib/motion-system';
import { ensureGlobalOriginTracker } from '../hooks/useMotionPrimitives';

interface PendingTransition {
  fromRoute: RouteId;
  toRoute: RouteId | null;
  preferredKeys: SharedAnchorKey[] | null;
  snapshots: Partial<Record<SharedAnchorKey, AnchorRectSnapshot>>;
  capturedAt: number;
  payload?: SharedTransitionPayload;
}

interface SharedTransitionContextValue {
  startSharedTransition: (params: {
    toRoute: RouteId;
    keys: SharedAnchorKey[];
    payload?: SharedTransitionPayload;
  }) => void;
  consumeSharedPayload: (route: RouteId) => SharedTransitionPayload | null;
  entrancePolicy: OverviewEntrancePolicy;
}

const SharedTransitionContext = createContext<SharedTransitionContextValue | null>(null);

const SNAPSHOT_MAX_AGE_MS = 2500;
const FLIGHT_DURATION_MS = MOTION_TOKENS.duration.shared;
const FLIGHT_EASING = MOTION_TOKENS.easing.standard;

function snapshotVisibleAnchors(
  filterKeys?: readonly SharedAnchorKey[] | null
): Partial<Record<SharedAnchorKey, AnchorRectSnapshot>> {
  if (typeof document === 'undefined') return {};
  const nodes = document.querySelectorAll<HTMLElement>('[data-shared-id]');
  const result: Partial<Record<SharedAnchorKey, AnchorRectSnapshot>> = {};
  const allowSet = filterKeys && filterKeys.length > 0 ? new Set(filterKeys) : null;

  nodes.forEach((el) => {
    const key = el.getAttribute('data-shared-id') as SharedAnchorKey | null;
    if (!key) return;
    if (allowSet && !allowSet.has(key)) return;
    if (result[key]) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    // Ignore off-screen anchors far outside the viewport so they don't fly in awkwardly
    if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
    const computed = window.getComputedStyle(el);
    result[key] = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: computed.borderRadius || '0px',
    };
  });

  return result;
}

export function SharedTransitionProvider({ children }: { children: React.ReactNode }) {
  const { activeRoute, navigate, reducedMotion } = usePlatform();

  const pendingRef = useRef<PendingTransition | null>(null);
  const payloadRef = useRef<{ route: RouteId; payload: SharedTransitionPayload } | null>(null);
  const prevRouteRef = useRef<RouteId>(activeRoute);
  const hasVisitedOverviewRef = useRef<boolean>(activeRoute === 'overview');
  const activeAnimationsRef = useRef<Animation[]>([]);

  const [entrancePolicy, setEntrancePolicy] = useState<OverviewEntrancePolicy>({
    animateEntrance: false,
    direction: 'none',
  });

  // Initialize global origin tracker & passively capture visible shared anchors
  useEffect(() => {
    ensureGlobalOriginTracker();

    const handlePointerDown = () => {
      if (reducedMotion) return;
      const now = performance.now();
      const existing = pendingRef.current;
      // Preserve explicit startSharedTransition snapshots captured within the same gesture
      if (existing && existing.preferredKeys && now - existing.capturedAt < 180) {
        return;
      }
      const snapshots = snapshotVisibleAnchors(null);
      if (Object.keys(snapshots).length > 0) {
        pendingRef.current = {
          fromRoute: prevRouteRef.current,
          toRoute: null,
          preferredKeys: null,
          snapshots,
          capturedAt: now,
        };
      }
    };

    const handlePopState = () => {
      if (activeAnimationsRef.current.length > 0) {
        activeAnimationsRef.current.forEach((anim) => anim.cancel());
        activeAnimationsRef.current = [];
      }
    };

    document.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });
    window.addEventListener('popstate', handlePopState);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      window.removeEventListener('popstate', handlePopState);
    };
  }, [reducedMotion]);

  const startSharedTransition = useCallback(
    ({
      toRoute,
      keys,
      payload,
    }: {
      toRoute: RouteId;
      keys: SharedAnchorKey[];
      payload?: SharedTransitionPayload;
    }) => {
      if (payload) {
        payloadRef.current = { route: toRoute, payload };
      }

      if (!reducedMotion) {
        const snapshots = snapshotVisibleAnchors(keys);
        pendingRef.current = {
          fromRoute: activeRoute,
          toRoute,
          preferredKeys: keys,
          snapshots,
          capturedAt: performance.now(),
          payload,
        };
      } else {
        pendingRef.current = null;
      }

      navigate(toRoute);
    },
    [activeRoute, navigate, reducedMotion]
  );

  const consumeSharedPayload = useCallback((route: RouteId): SharedTransitionPayload | null => {
    const stored = payloadRef.current;
    if (!stored || stored.route !== route) return null;
    return stored.payload;
  }, []);

  // Execute compositor-only FLIP shared-element flights synchronously after route mount
  useLayoutEffect(() => {
    const fromRoute = prevRouteRef.current;
    const toRoute = activeRoute;
    const visitedOverviewBefore = hasVisitedOverviewRef.current;

    if (toRoute === 'overview') {
      hasVisitedOverviewRef.current = true;
    }

    if (fromRoute === toRoute) {
      return;
    }

    prevRouteRef.current = toRoute;

    // Clear any payload belonging to an outgoing route
    if (payloadRef.current && payloadRef.current.route !== toRoute) {
      payloadRef.current = null;
    }

    // Cancel any in-flight route animations cleanly on rapid navigation
    if (activeAnimationsRef.current.length > 0) {
      activeAnimationsRef.current.forEach((anim) => anim.cancel());
      activeAnimationsRef.current = [];
    }

    const pending = pendingRef.current;
    pendingRef.current = null;

    let matchedCount = 0;

    if (
      !reducedMotion &&
      pending &&
      performance.now() - pending.capturedAt <= SNAPSHOT_MAX_AGE_MS
    ) {
      const targetNodes = document.querySelectorAll<HTMLElement>('[data-shared-id]');
      const animatedKeys = new Set<string>();

      targetNodes.forEach((el) => {
        const key = el.getAttribute('data-shared-id') as SharedAnchorKey | null;
        if (!key || animatedKeys.has(key)) return;
        const fromRect = pending.snapshots[key];
        if (!fromRect) return;

        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;

        const toRect: AnchorRectSnapshot = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          borderRadius: window.getComputedStyle(el).borderRadius || '0px',
        };

        const flight = computeSharedElementFlight(fromRect, toRect, {
          preserveAspect: CIRCULAR_SHARED_KEYS.has(key),
        });

        if (!flight.shouldAnimate) return;
        animatedKeys.add(key);
        matchedCount += 1;

        if (typeof el.animate === 'function') {
          const prevZIndex = el.style.zIndex;
          const prevPosition = el.style.position;
          const prevWillChange = el.style.willChange;

          if (!prevPosition || prevPosition === 'static') {
            el.style.position = 'relative';
          }
          el.style.zIndex = '35';
          el.style.willChange = 'transform';

          const anim = el.animate(
            [
              {
                transform: `translate3d(${flight.dx.toFixed(2)}px, ${flight.dy.toFixed(2)}px, 0) scale(${flight.scaleX.toFixed(4)}, ${flight.scaleY.toFixed(4)})`,
              },
              {
                transform: 'translate3d(0, 0, 0) scale(1, 1)',
              },
            ],
            {
              duration: FLIGHT_DURATION_MS,
              easing: FLIGHT_EASING,
              fill: 'none',
            }
          );

          const cleanup = () => {
            el.style.zIndex = prevZIndex;
            el.style.position = prevPosition;
            el.style.willChange = prevWillChange;
          };

          anim.onfinish = cleanup;
          anim.oncancel = cleanup;
          activeAnimationsRef.current.push(anim);
        }
      });
    }

    const nextPolicy = resolveOverviewEntrancePolicy({
      fromRoute,
      toRoute,
      hasVisitedOverview: visitedOverviewBefore,
      hasSharedMatch: matchedCount > 0,
      reducedMotion,
    });
    setEntrancePolicy(nextPolicy);
  }, [activeRoute, reducedMotion]);

  return (
    <SharedTransitionContext.Provider
      value={{
        startSharedTransition,
        consumeSharedPayload,
        entrancePolicy,
      }}
    >
      {children}
    </SharedTransitionContext.Provider>
  );
}

export function useSharedTransition() {
  const ctx = useContext(SharedTransitionContext);
  if (!ctx) {
    throw new Error('useSharedTransition must be used inside SharedTransitionProvider');
  }
  return ctx;
}
