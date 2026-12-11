import { useLayoutEffect, useRef, type RefObject } from 'react';
import {
  computeFlipItemDelta,
  MOTION_TOKENS,
  type OriginRect,
} from '../lib/motion-system';

export interface InteractionOriginSnapshot {
  rect: OriginRect;
  element: HTMLElement | null;
  capturedAt: number;
}

const ORIGIN_STALE_MS = 1800;

let lastOriginSnapshot: InteractionOriginSnapshot | null = null;
let listenerInitialized = false;

function readElementRect(el: HTMLElement | null): OriginRect | null {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return {
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
  };
}

function resolveInteractiveOriginElement(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const candidate = target.closest(
    '[data-origin-card], button, a, [role="button"], [role="option"], [role="menuitem"]'
  );
  if (candidate instanceof HTMLElement) {
    return candidate;
  }
  return target instanceof HTMLElement ? target : null;
}

/**
 * Initializes a single lightweight global capture listener that remembers the
 * most recently interacted element so any modal, drawer, or detail sheet can
 * emerge directly from the triggering object and reverse smoothly back into it.
 */
export function ensureGlobalOriginTracker(): void {
  if (listenerInitialized || typeof document === 'undefined') return;
  listenerInitialized = true;

  const capture = (target: EventTarget | null) => {
    const el = resolveInteractiveOriginElement(target);
    const rect = readElementRect(el);
    if (!rect) return;
    lastOriginSnapshot = {
      rect,
      element: el,
      capturedAt: performance.now(),
    };
  };

  document.addEventListener(
    'pointerdown',
    (event) => {
      capture(event.target);
    },
    { capture: true, passive: true }
  );

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        capture(event.target);
      }
    },
    { capture: true, passive: true }
  );
}

/**
 * Returns the most recent fresh interaction origin snapshot (or null if stale).
 */
export function getRecentInteractionOrigin(): InteractionOriginSnapshot | null {
  ensureGlobalOriginTracker();
  if (!lastOriginSnapshot) return null;
  if (performance.now() - lastOriginSnapshot.capturedAt > ORIGIN_STALE_MS) {
    return null;
  }
  return lastOriginSnapshot;
}

/**
 * Re-reads the live rect of a previously captured origin element if it is still
 * connected in the DOM; otherwise falls back to its original captured rect.
 */
export function resolveLiveOriginRect(
  snapshot: InteractionOriginSnapshot | null
): OriginRect | null {
  if (!snapshot) return null;
  const live = readElementRect(snapshot.element);
  return live ?? snapshot.rect;
}

/**
 * Interruptible FLIP layout redistribution & reordering hook using the Web
 * Animations API. Place `data-flip-id={item.id}` on each direct/nested item
 * inside `containerRef`, and pass a stable `signature` string representing the
 * ordered visible keys (e.g. `items.map((i) => i.id).join('|')`).
 *
 * - Persisting items glide smoothly from their old `(left, top)` to their new slot.
 * - Newly entering items settle softly into place without harsh opacity pops.
 * - Rapid clicks cancel in-flight animations cleanly with zero stacking glitches.
 */
export function useFlipList(
  containerRef: RefObject<HTMLElement | null>,
  signature: string,
  reducedMotion: boolean
): void {
  const prevRectsRef = useRef<Map<string, OriginRect>>(new Map());
  const activeAnimationsRef = useRef<Animation[]>([]);
  const mountedRef = useRef(false);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Cancel in-flight FLIP animations cleanly before re-measuring
    if (activeAnimationsRef.current.length > 0) {
      activeAnimationsRef.current.forEach((anim) => anim.cancel());
      activeAnimationsRef.current = [];
    }

    const nodes = container.querySelectorAll<HTMLElement>('[data-flip-id]');
    const nextRects = new Map<string, OriginRect>();

    nodes.forEach((node) => {
      const id = node.getAttribute('data-flip-id');
      if (!id) return;
      const r = node.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      nextRects.set(id, {
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    });

    if (mountedRef.current && !reducedMotion && prevRectsRef.current.size > 0) {
      nodes.forEach((node) => {
        const id = node.getAttribute('data-flip-id');
        if (!id || typeof node.animate !== 'function') return;
        const nextRect = nextRects.get(id);
        if (!nextRect) return;

        const prevRect = prevRectsRef.current.get(id);
        if (prevRect) {
          const delta = computeFlipItemDelta(prevRect, nextRect);
          if (delta.shouldAnimate) {
            const anim = node.animate(
              [
                { transform: `translate3d(${delta.dx.toFixed(2)}px, ${delta.dy.toFixed(2)}px, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
              ],
              {
                duration: MOTION_TOKENS.duration.flip,
                easing: MOTION_TOKENS.easing.standard,
                fill: 'none',
              }
            );
            activeAnimationsRef.current.push(anim);
          }
        } else {
          // Subtle connected settle for newly revealed items during filter changes
          const anim = node.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 8px, 0) scale(0.985)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
            ],
            {
              duration: MOTION_TOKENS.duration.slide,
              easing: MOTION_TOKENS.easing.standard,
              fill: 'none',
            }
          );
          activeAnimationsRef.current.push(anim);
        }
      });
    }

    mountedRef.current = true;
    prevRectsRef.current = nextRects;
  }, [containerRef, signature, reducedMotion]);
}
