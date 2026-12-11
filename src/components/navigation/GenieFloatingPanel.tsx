import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  buildGeniePanelShape,
  type GenieShapeResult,
} from '../../lib/genie-geometry';
import {
  computeClampedPanelTop,
  SPRING_GENIE_CLOSE,
  SPRING_GENIE_OPEN,
  SPRING_PANEL_GLIDE,
  stepSpring,
} from '../../lib/spring-physics';

export interface GenieFloatingPanelProps {
  /** Whether this floating island is currently open */
  open: boolean;
  /** Unique content identity (switching keys while open glides vertically instead of closing) */
  panelKey: string | null;
  /** Horizontal X inside the originating dock icon (viewport px) */
  originX: number;
  /** Vertical center Y of the originating dock icon (viewport px) */
  originCenterY: number;
  /** Settled left X of the independent floating island (dockRightEdge + gap) */
  panelLeft: number;
  /** Fixed unstretched width of the floating island */
  panelWidth: number;
  /** Anchor mode: centered around icon or bottom-aligned (for Member Identity Hub) */
  anchorMode?: 'centered' | 'bottom-aligned';
  /** Accessible dialog label */
  ariaLabel: string;
  /** Data attribute hook for testing/inspection */
  panelType: 'contextual' | 'identity';
  reducedMotion: boolean;
  onClose: (restoreFocus?: boolean) => void;
  children: React.ReactNode;
}

interface SpringState {
  value: number;
  velocity: number;
  target: number;
}

/**
 * Horizontal macOS Genie Effect Floating Island Panel.
 *
 * - Renders an independent floating rounded island (`rounded-[26px]`) separated
 *   from the dock by a consistent gap when settled (`progress === 1`).
 * - During opening (`0 -> 1`) and closing (`1 -> 0`), renders a true parametric
 *   curved sinusoidal Genie funnel SVG path emerging directly from and absorbing
 *   straight back into the clicked icon's exact `(originX, originCenterY)` region.
 * - While open, switching categories glides ONE single continuous island vertically
 *   and adapts its height smoothly without destroying/remounting the panel.
 * - Typography stays in a separate fixed-width unstretched content layer revealed
 *   progressively as surface area opens and withdrawn cleanly before absorption.
 * - 100% interruptible mid-opening, mid-closing, and during rapid category switching.
 */
export function GenieFloatingPanel({
  open,
  panelKey,
  originX,
  originCenterY,
  panelLeft,
  panelWidth,
  anchorMode = 'centered',
  ariaLabel,
  panelType,
  reducedMotion,
  onClose,
  children,
}: GenieFloatingPanelProps) {
  const gradId = useId();
  const sheenGradId = useId();
  const clipId = useId();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const sheenPathRef = useRef<SVGPathElement | null>(null);
  const clipPathRef = useRef<SVGPathElement | null>(null);
  const clipWrapperRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const contentLayerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);

  const [mounted, setMounted] = useState(open);

  // Live refs read by the single unified rAF loop (zero React re-renders per frame)
  const openRef = useRef(open);
  const originXRef = useRef(originX);
  const panelLeftRef = useRef(panelLeft);
  const panelWidthRef = useRef(panelWidth);
  const reducedMotionRef = useRef(reducedMotion);

  openRef.current = open;
  originXRef.current = originX;
  panelLeftRef.current = panelLeft;
  panelWidthRef.current = panelWidth;
  reducedMotionRef.current = reducedMotion;

  const springsRef = useRef<{
    progress: SpringState;
    originY: SpringState;
    panelTop: SpringState;
    panelH: SpringState;
    panelLeft: SpringState;
  }>({
    progress: { value: 0, velocity: 0, target: 0 },
    originY: { value: originCenterY, velocity: 0, target: originCenterY },
    panelTop: { value: Math.max(16, originCenterY - 80), velocity: 0, target: Math.max(16, originCenterY - 80) },
    panelH: { value: 220, velocity: 0, target: 220 },
    panelLeft: { value: panelLeft, velocity: 0, target: panelLeft },
  });

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const applyFrameToDom = () => {
    const s = springsRef.current;
    const p = Math.min(1, Math.max(0, s.progress.value));

    const shape: GenieShapeResult = buildGeniePanelShape({
      progress: p,
      originX: originXRef.current,
      originCenterY: s.originY.value,
      originHeight: 32,
      panelLeft: s.panelLeft.value,
      panelTop: s.panelTop.value,
      panelWidth: panelWidthRef.current,
      panelHeight: s.panelH.value,
      panelRadius: 26,
    });

    if (pathRef.current) {
      pathRef.current.setAttribute('d', shape.pathD);
    }
    if (sheenPathRef.current) {
      sheenPathRef.current.setAttribute('d', shape.pathD);
    }
    if (clipPathRef.current) {
      clipPathRef.current.setAttribute('d', shape.pathD);
    }
    if (clipWrapperRef.current) {
      clipWrapperRef.current.style.clipPath = shape.isSettledIsland
        ? 'none'
        : `url(#${clipId})`;
    }

    // Dynamic shadow develops smoothly as the floating island separates from its dock origin
    if (svgRef.current) {
      const isDark = document.documentElement.classList.contains('dark');
      const k = shape.shadowStrength;
      if (k <= 0.01) {
        svgRef.current.style.filter = 'none';
      } else if (isDark) {
        const a1 = (0.48 * k).toFixed(3);
        const a2 = (0.24 * k).toFixed(3);
        const blur1 = (10 + 26 * k).toFixed(1);
        const y1 = (4 + 14 * k).toFixed(1);
        svgRef.current.style.filter = `drop-shadow(0px ${y1}px ${blur1}px rgba(0,0,0,${a1})) drop-shadow(0px 3px 9px rgba(0,0,0,${a2}))`;
      } else {
        const a1 = (0.13 * k).toFixed(3);
        const a2 = (0.055 * k).toFixed(3);
        const blur1 = (8 + 22 * k).toFixed(1);
        const y1 = (4 + 12 * k).toFixed(1);
        svgRef.current.style.filter = `drop-shadow(0px ${y1}px ${blur1}px rgba(20,20,22,${a1})) drop-shadow(0px 3px 8px rgba(20,20,22,${a2}))`;
      }
      svgRef.current.setAttribute('data-genie-progress', p.toFixed(3));
      svgRef.current.setAttribute(
        'data-genie-state',
        shape.isSettledIsland ? 'settled' : openRef.current ? 'opening' : 'closing'
      );
    }

    // Position fixed-width unstretched content layer directly over the island bounds
    if (dialogRef.current) {
      dialogRef.current.style.left = `${s.panelLeft.value.toFixed(2)}px`;
      dialogRef.current.style.top = `${s.panelTop.value.toFixed(2)}px`;
      dialogRef.current.style.width = `${panelWidthRef.current}px`;
      dialogRef.current.style.height = `${Math.max(48, s.panelH.value).toFixed(2)}px`;
      dialogRef.current.style.pointerEvents =
        openRef.current && p > 0.42 ? 'auto' : 'none';
    }

    if (contentLayerRef.current) {
      if (reducedMotionRef.current) {
        contentLayerRef.current.style.opacity = openRef.current ? '1' : '0';
        contentLayerRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      } else {
        contentLayerRef.current.style.opacity = shape.contentOpacity.toFixed(3);
        // Subtle directional reveal + tiny physical vertical magnetic follow-through
        const verticalLag = Math.max(-3.5, Math.min(3.5, s.panelTop.velocity * 0.0045));
        contentLayerRef.current.style.transform = `translate3d(${shape.contentShiftX.toFixed(
          2
        )}px, ${verticalLag.toFixed(2)}px, 0)`;
      }
    }
  };

  const ensureLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = null;

    const tick = (now: number) => {
      const dt = lastTimeRef.current === null ? 1 / 60 : (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const s = springsRef.current;
      const progressCfg = openRef.current ? SPRING_GENIE_OPEN : SPRING_GENIE_CLOSE;

      const rP = stepSpring(s.progress.value, s.progress.velocity, s.progress.target, dt, progressCfg);
      const rOy = stepSpring(s.originY.value, s.originY.velocity, s.originY.target, dt, SPRING_PANEL_GLIDE);
      const rTop = stepSpring(s.panelTop.value, s.panelTop.velocity, s.panelTop.target, dt, SPRING_PANEL_GLIDE);
      const rH = stepSpring(s.panelH.value, s.panelH.velocity, s.panelH.target, dt, SPRING_PANEL_GLIDE);
      const rLeft = stepSpring(s.panelLeft.value, s.panelLeft.velocity, s.panelLeft.target, dt, SPRING_PANEL_GLIDE);

      s.progress.value = Math.min(1.03, Math.max(-0.02, rP.value));
      s.progress.velocity = rP.velocity;
      s.originY.value = rOy.value;
      s.originY.velocity = rOy.velocity;
      s.panelTop.value = rTop.value;
      s.panelTop.velocity = rTop.velocity;
      s.panelH.value = rH.value;
      s.panelH.velocity = rH.velocity;
      s.panelLeft.value = rLeft.value;
      s.panelLeft.velocity = rLeft.velocity;

      applyFrameToDom();

      const allSettled = rP.settled && rOy.settled && rTop.settled && rH.settled && rLeft.settled;
      if (allSettled) {
        // Clamp exact endpoints on settle
        s.progress.value = s.progress.target;
        s.progress.velocity = 0;
        applyFrameToDom();

        rafRef.current = null;
        lastTimeRef.current = null;

        if (!openRef.current && s.progress.target <= 0.002) {
          setMounted(false);
        }
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Helper to compute viewport-clamped settled top & height from live unstretched content
  const computeSettledBounds = () => {
    const viewportH = typeof window !== 'undefined' ? window.innerHeight : 900;
    const maxH = Math.max(160, viewportH - 32);
    const measuredH = measureRef.current ? Math.ceil(measureRef.current.scrollHeight) : 220;
    const clampedH = Math.min(Math.max(76, measuredH), maxH);

    let targetTop: number;
    if (anchorMode === 'bottom-aligned') {
      // Align bottom of identity panel cleanly with the bottom margin of the avatar dock
      targetTop = Math.max(16, Math.min(viewportH - clampedH - 16, originCenterY + 28 - clampedH));
    } else {
      targetTop = computeClampedPanelTop(originCenterY, clampedH, viewportH, 16).top;
    }

    return { targetTop, clampedH };
  };

  // Handle mount / open / interruptible close transitions
  useLayoutEffect(() => {
    if (open && panelKey) {
      setMounted(true);
      return;
    }

    if (!open && mounted) {
      const s = springsRef.current;
      s.progress.target = 0;
      if (reducedMotion) {
        s.progress.value = 0;
        s.progress.velocity = 0;
        applyFrameToDom();
        setMounted(false);
      } else {
        ensureLoop();
      }
    }
  }, [open, panelKey, mounted, reducedMotion]);

  // Synchronize geometric targets whenever mounted & open (or category/viewport/dockWidth changes)
  useLayoutEffect(() => {
    if (!mounted || !open) return;

    const syncTargets = (allowSnapIfFresh: boolean) => {
      const s = springsRef.current;
      const { targetTop, clampedH } = computeSettledBounds();

      const isStartingFromRest = allowSnapIfFresh && s.progress.value <= 0.015;
      if (isStartingFromRest) {
        // Fresh Genie emergence: snap spatial anchor straight to the clicked icon
        // so the panel NEVER flies in from an unrelated previous category!
        s.originY.value = originCenterY;
        s.originY.velocity = 0;
        s.panelTop.value = targetTop;
        s.panelTop.velocity = 0;
        s.panelH.value = clampedH;
        s.panelH.velocity = 0;
        s.panelLeft.value = panelLeft;
        s.panelLeft.velocity = 0;
      }

      s.progress.target = 1;
      s.originY.target = originCenterY;
      s.panelTop.target = targetTop;
      s.panelH.target = clampedH;
      s.panelLeft.target = panelLeft;

      if (reducedMotion) {
        s.progress.value = 1;
        s.progress.velocity = 0;
        s.originY.value = originCenterY;
        s.originY.velocity = 0;
        s.panelTop.value = targetTop;
        s.panelTop.velocity = 0;
        s.panelH.value = clampedH;
        s.panelH.velocity = 0;
        s.panelLeft.value = panelLeft;
        s.panelLeft.velocity = 0;
        applyFrameToDom();
      } else {
        applyFrameToDom();
        ensureLoop();
      }
    };

    syncTargets(true);

    const measureEl = measureRef.current;
    const obs =
      measureEl && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncTargets(false))
        : null;
    if (measureEl && obs) obs.observe(measureEl);

    const onResize = () => syncTargets(false);
    window.addEventListener('resize', onResize);

    return () => {
      obs?.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [mounted, open, panelKey, originX, originCenterY, panelLeft, panelWidth, anchorMode, reducedMotion]);

  // Escape & outside-pointer dismissal
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose(true);
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (dialogRef.current?.contains(target)) return;
      if (target.closest('[data-adaptive-dock-root="true"]')) return;
      onClose(false);
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const dataAttrs =
    panelType === 'identity'
      ? { 'data-member-identity-hub': 'true' as const, 'data-genie-panel': 'identity' as const }
      : { 'data-adaptive-contextual-panel': 'true' as const, 'data-genie-panel': 'contextual' as const };

  return (
    <div
      data-genie-layer={panelType}
      className="hidden md:block fixed inset-0 z-[28] pointer-events-none select-none"
    >
      {/* =====================================================================
          GENIE DEFORMING MATERIAL SVG SURFACE
          Curved horizontal funnel during open/close -> exact rounded island when settled
          ===================================================================== */}
      <svg
        ref={svgRef}
        aria-hidden="true"
        data-genie-svg={panelType}
        className="pointer-events-none fixed inset-0 w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--z-dock-top)" />
            <stop offset="100%" stopColor="var(--z-dock-bottom)" />
          </linearGradient>
          <linearGradient id={sheenGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--z-dock-sheen)" stopOpacity="0.62" />
            <stop offset="15%" stopColor="var(--z-dock-sheen)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--z-dock-sheen)" stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path ref={clipPathRef} />
          </clipPath>
        </defs>
        <path
          ref={pathRef}
          fill={`url(#${gradId})`}
          stroke="var(--z-dock-stroke)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          ref={sheenPathRef}
          fill="none"
          stroke={`url(#${sheenGradId})`}
          strokeWidth="0.9"
          style={{ transform: 'translateY(0.75px)' }}
        />
      </svg>

      {/* =====================================================================
          SEPARATE UNSTRETCHED CONTENT LAYER
          Clipped strictly inside the live Genie silhouette during morphing;
          typography & icons keep natural proportions at fixed panelWidth
          ===================================================================== */}
      <div
        ref={clipWrapperRef}
        className="fixed inset-0 pointer-events-none"
      >
        <div
          ref={dialogRef}
          {...(open ? dataAttrs : {})}
          role={open ? 'dialog' : undefined}
          aria-label={open ? ariaLabel : undefined}
          aria-hidden={!open}
          className="fixed overflow-hidden rounded-[26px] will-change-[top,left,height]"
        >
          <div
            ref={contentLayerRef}
            style={{
              width: `${panelWidth}px`,
              opacity: reducedMotion ? (open ? 1 : 0) : 0,
            }}
            className="will-change-[opacity,transform]"
          >
            <div
              ref={measureRef}
              style={{ width: `${panelWidth}px` }}
              className="max-h-[calc(100vh-32px)] overflow-y-auto [scrollbar-width:none]"
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
