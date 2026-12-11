import React, { useEffect, useRef } from 'react';
import { SPRING_MAGNETIC, stepSpring } from '../../lib/spring-physics';

interface MagneticDockButtonProps {
  buttonRef?: (el: HTMLButtonElement | null) => void;
  /** Ref for the pixel-aligned inverted foreground layer clipped by the sliding ivory indicator */
  invertedLayerRef?: (el: HTMLSpanElement | null) => void;
  label: string;
  expanded: boolean;
  /** True ONLY when the member's active route belongs to this category */
  isActiveRoute: boolean;
  /** True when this category's contextual menu is currently open */
  isContextualOpen: boolean;
  indicatorTitle?: string;
  reducedMotion: boolean;
  onClick: () => void;
  onTooltipEnter?: (el: HTMLElement) => void;
  onTooltipLeave?: () => void;
  onTooltipFocus?: (el: HTMLElement) => void;
  onTooltipBlur?: () => void;
  children: React.ReactNode;
}

/**
 * Tactile macOS-inspired dock icon button with:
 *  - Stationary 52x52px interaction target (expanded: full inner capsule width)
 *  - Dual pixel-aligned icon+label color layers so the sliding ivory indicator
 *    progressively illuminates & inverts every icon it passes over via live clip-path
 *  - Subtle spring-damped magnetic hover synchronized across both icon layers
 *  - Strict separation between Active Route (ivory slider) and Explored Category (#38383D graphite)
 */
export function MagneticDockButton({
  buttonRef,
  invertedLayerRef,
  label,
  expanded,
  isActiveRoute,
  isContextualOpen,
  indicatorTitle,
  reducedMotion,
  onClick,
  onTooltipEnter,
  onTooltipLeave,
  onTooltipFocus,
  onTooltipBlur,
  children,
}: MagneticDockButtonProps) {
  const localBtnRef = useRef<HTMLButtonElement | null>(null);
  const baseArtworkRef = useRef<HTMLSpanElement | null>(null);
  const invertedArtworkRef = useRef<HTMLSpanElement | null>(null);
  const pressedRef = useRef(false);

  const springRef = useRef({
    x: 0,
    y: 0,
    scale: 1,
    vx: 0,
    vy: 0,
    vScale: 0,
    tx: 0,
    ty: 0,
    tScale: 1,
    raf: null as number | null,
    last: null as number | null,
  });

  const applyTransform = () => {
    const s = springRef.current;
    const transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) scale(${s.scale.toFixed(4)})`;
    if (baseArtworkRef.current) baseArtworkRef.current.style.transform = transform;
    if (invertedArtworkRef.current) invertedArtworkRef.current.style.transform = transform;
  };

  const startLoop = () => {
    const s = springRef.current;
    if (s.raf !== null) return;
    s.last = null;

    const tick = (now: number) => {
      const dt = s.last === null ? 1 / 60 : (now - s.last) / 1000;
      s.last = now;

      const rx = stepSpring(s.x, s.vx, s.tx, dt, SPRING_MAGNETIC);
      const ry = stepSpring(s.y, s.vy, s.ty, dt, SPRING_MAGNETIC);
      const rs = stepSpring(s.scale, s.vScale, s.tScale, dt, {
        stiffness: 520,
        damping: 30,
        mass: 0.72,
        precision: 0.002,
      });

      s.x = rx.value;
      s.vx = rx.velocity;
      s.y = ry.value;
      s.vy = ry.velocity;
      s.scale = rs.value;
      s.vScale = rs.velocity;

      applyTransform();

      if (rx.settled && ry.settled && rs.settled) {
        s.raf = null;
        s.last = null;
      } else {
        s.raf = requestAnimationFrame(tick);
      }
    };

    s.raf = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (springRef.current.raf !== null) {
        cancelAnimationFrame(springRef.current.raf);
      }
    };
  }, []);

  const canMagnet = (pointerType: string) =>
    !reducedMotion && pointerType === 'mouse';

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!canMagnet(e.pointerType) || !localBtnRef.current) return;
    const rect = localBtnRef.current.getBoundingClientRect();
    const cx = rect.left + Math.min(rect.width, 52) / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 26));
    const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 26));
    springRef.current.tx = dx * 2.6;
    springRef.current.ty = dy * 2.6;
    springRef.current.tScale = pressedRef.current ? 0.93 : 1.055;
    startLoop();
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    onTooltipEnter?.(e.currentTarget);
    if (!canMagnet(e.pointerType)) return;
    springRef.current.tScale = 1.055;
    startLoop();
  };

  const handlePointerLeave = () => {
    pressedRef.current = false;
    onTooltipLeave?.();
    springRef.current.tx = 0;
    springRef.current.ty = 0;
    springRef.current.tScale = 1;
    if (reducedMotion) {
      springRef.current.x = 0;
      springRef.current.y = 0;
      springRef.current.scale = 1;
      applyTransform();
    } else {
      startLoop();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    pressedRef.current = true;
    if (reducedMotion) return;
    springRef.current.tScale = e.pointerType === 'mouse' ? 0.93 : 0.94;
    startLoop();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    pressedRef.current = false;
    if (reducedMotion) return;
    springRef.current.tScale = e.pointerType === 'mouse' ? 1.055 : 1;
    startLoop();
  };

  // Separate Active Route vs Explored Contextual Category (Section 09)
  const isExploredOnly = isContextualOpen && !isActiveRoute;

  const renderLabelSpan = () => (
    <span
      aria-hidden={!expanded}
      className={`text-[14px] font-medium tracking-[-0.01em] whitespace-nowrap overflow-hidden transition-[opacity,transform] duration-220 ease-out pr-7 ${
        expanded
          ? 'opacity-100 translate-x-0'
          : 'opacity-0 -translate-x-2 pointer-events-none'
      }`}
    >
      {label}
    </span>
  );

  return (
    <button
      ref={(el) => {
        localBtnRef.current = el;
        buttonRef?.(el);
      }}
      type="button"
      data-active-route={isActiveRoute ? 'true' : 'false'}
      data-contextual-open={isContextualOpen ? 'true' : 'false'}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerLeave}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) {
          onTooltipFocus?.(e.currentTarget);
        }
      }}
      onBlur={() => onTooltipBlur?.()}
      aria-label={indicatorTitle ? `${label} — ${indicatorTitle}` : label}
      aria-current={isActiveRoute ? 'true' : undefined}
      aria-expanded={isContextualOpen}
      className={`group relative z-20 w-full h-[52px] rounded-[17px] flex items-center cursor-pointer select-none transition-[background-color,box-shadow] duration-150 ${
        isExploredOnly
          ? 'bg-[var(--z-dock-explore)] shadow-[var(--z-inner-highlight-soft)] text-[var(--z-text)]'
          : isActiveRoute
          ? 'text-[var(--z-text-muted)]'
          : 'text-[var(--z-text-muted)] hover:text-[var(--z-text)] hover:bg-[var(--z-dock-hover)]'
      }`}
    >
      {/* LAYER 1: Base foreground icon & label (normal / hovered / explored) */}
      <span className="relative w-full h-full flex items-center pointer-events-none">
        <span className="relative w-[52px] h-[52px] shrink-0 flex items-center justify-center">
          <span
            ref={baseArtworkRef}
            className="pointer-events-none flex items-center justify-center will-change-transform"
          >
            {children}
          </span>
        </span>
        {renderLabelSpan()}
      </span>

      {/* LAYER 2: Clipped inverted foreground layer synchronized pixel-for-pixel
          with the physical ivory sliding indicator passing underneath */}
      <span
        ref={invertedLayerRef}
        aria-hidden="true"
        data-inverted-layer="true"
        style={{
          color: 'var(--z-dock-active-fg)',
          clipPath: isActiveRoute ? 'inset(0px 0px 0px 0px round 17px)' : 'inset(100% 0px 0px 0px)',
          opacity: isActiveRoute ? 1 : 0,
        }}
        className="pointer-events-none absolute inset-0 flex items-center will-change-[clip-path]"
      >
        <span className="relative w-[52px] h-[52px] shrink-0 flex items-center justify-center">
          <span
            ref={invertedArtworkRef}
            className="pointer-events-none flex items-center justify-center will-change-transform"
          >
            {children}
          </span>
        </span>
        {renderLabelSpan()}
      </span>

      {/* Compact mode: calm corner-tucked crimson indicator dot */}
      {indicatorTitle && !expanded && (
        <span
          aria-hidden="true"
          title={indicatorTitle}
          className={`pointer-events-none absolute top-[10px] left-[36px] w-[6px] h-[6px] rounded-full bg-[#C1121F] transition-colors ${
            isActiveRoute
              ? 'ring-[2px] ring-[var(--z-dock-active-bg)]'
              : 'ring-[2px] ring-[var(--z-dock)]'
          }`}
        />
      )}

      {/* Expanded mode: calm right-aligned trailing crimson dot */}
      {indicatorTitle && expanded && (
        <span
          aria-hidden="true"
          title={indicatorTitle}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-[6px] h-[6px] rounded-full bg-[#C1121F]"
        />
      )}
    </button>
  );
}
