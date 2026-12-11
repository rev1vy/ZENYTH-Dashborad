import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import {
  getDistanceAdaptedIndicatorSpring,
  SPRING_INDICATOR,
  stepSpring,
  type SpringConfig,
} from '../../lib/spring-physics';

export interface SegmentedOption<T extends string> {
  key: T;
  label: string;
  count?: number;
  accentDot?: boolean;
}

interface SlidingSegmentedCapsuleProps<T extends string> {
  ariaLabel: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  reducedMotion: boolean;
  testIdPrefix?: string;
  /** Compact mode slightly tightens horizontal padding for dense strips like rank selectors */
  compact?: boolean;
  /** Optional full-width distribution */
  fullWidth?: boolean;
}

/**
 * Shared visionOS-inspired floating segmented capsule with ONE continuously sliding
 * warm-ivory selection indicator driven by spring physics and a pixel-synchronized
 * clipped contrast text overlay.
 */
export function SlidingSegmentedCapsule<T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
  reducedMotion,
  testIdPrefix = 'segmented',
  compact = false,
  fullWidth = false,
}: SlidingSegmentedCapsuleProps<T>) {
  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const clipOverlayRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});

  const animRef = useRef<{
    x: number;
    vx: number;
    targetX: number;
    w: number;
    vw: number;
    targetW: number;
    config: SpringConfig;
  }>({
    x: 0,
    vx: 0,
    targetX: 0,
    w: 0,
    vw: 0,
    targetW: 0,
    config: SPRING_INDICATOR,
  });

  const initializedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const applyGeometry = useCallback((x: number, width: number) => {
    const track = trackRef.current;
    const indicator = indicatorRef.current;
    const overlay = clipOverlayRef.current;
    if (!track || !indicator) return;

    indicator.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    indicator.style.width = `${Math.max(0, width).toFixed(2)}px`;
    indicator.style.opacity = width > 0 ? '1' : '0';

    if (overlay) {
      const trackWidth = track.clientWidth;
      const left = Math.max(0, x);
      const right = Math.max(0, trackWidth - (x + width));
      overlay.style.clipPath = `inset(0px ${right.toFixed(2)}px 0px ${left.toFixed(2)}px round 9999px)`;
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const measureAndAnimate = useCallback(
    (snapImmediately: boolean) => {
      const btn = buttonRefs.current[value];
      const track = trackRef.current;
      if (!btn || !track) return;

      const targetX = btn.offsetLeft;
      const targetW = btn.offsetWidth;
      const state = animRef.current;

      if (!initializedRef.current || snapImmediately || reducedMotion) {
        stopLoop();
        state.x = targetX;
        state.vx = 0;
        state.targetX = targetX;
        state.w = targetW;
        state.vw = 0;
        state.targetW = targetW;
        initializedRef.current = true;
        applyGeometry(targetX, targetW);
        return;
      }

      const travelDistance = Math.abs(targetX - state.x);
      state.targetX = targetX;
      state.targetW = targetW;
      state.config = getDistanceAdaptedIndicatorSpring(travelDistance);

      if (rafRef.current !== null) return;

      lastTimeRef.current = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
        lastTimeRef.current = now;

        const nextX = stepSpring(state.x, state.vx, state.targetX, dt, state.config);
        const nextW = stepSpring(state.w, state.vw, state.targetW, dt, state.config);

        state.x = nextX.value;
        state.vx = nextX.velocity;
        state.w = nextW.value;
        state.vw = nextW.velocity;

        applyGeometry(state.x, state.w);

        if (nextX.settled && nextW.settled) {
          rafRef.current = null;
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [applyGeometry, reducedMotion, stopLoop, value]
  );

  useLayoutEffect(() => {
    measureAndAnimate(!initializedRef.current);
  }, [measureAndAnimate, options.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      measureAndAnimate(true);
    });
    observer.observe(track);
    return () => {
      observer.disconnect();
      stopLoop();
    };
  }, [measureAndAnimate, stopLoop]);

  const itemPadding = compact
    ? 'h-9 px-2.5 sm:px-3.5 text-[12.5px] sm:text-[13px]'
    : 'h-9 px-3 sm:px-4.5 text-[13px] sm:text-[13.5px]';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      data-testid={`${testIdPrefix}-capsule`}
      className={`${
        fullWidth ? 'flex w-full' : 'inline-flex max-w-full'
      } items-center p-1.5 rounded-full z-capsule overflow-x-auto`}
    >
      <div
        ref={trackRef}
        className={`relative ${fullWidth ? 'flex w-full' : 'inline-flex'} items-center`}
      >
        {/* Single continuously sliding warm-ivory selection indicator */}
        <div
          ref={indicatorRef}
          aria-hidden="true"
          data-testid={`${testIdPrefix}-indicator`}
          className="absolute left-0 top-0 bottom-0 rounded-full pointer-events-none"
          style={{
            backgroundColor: 'var(--z-dock-active-bg)',
            boxShadow:
              '0 4px 14px -4px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
            willChange: 'transform, width',
            opacity: 0,
          }}
        />

        {/* Base interactive tabs */}
        {options.map((item) => {
          const isActive = item.key === value;
          return (
            <button
              key={item.key}
              ref={(el) => {
                buttonRefs.current[item.key] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`${testIdPrefix}-tab-${item.key}`}
              onClick={() => onChange(item.key)}
              className={`relative z-10 ${itemPadding} ${
                fullWidth ? 'flex-1 justify-center' : ''
              } rounded-full inline-flex items-center gap-1.5 font-medium tracking-[-0.01em] text-[var(--z-text-secondary)] hover:text-[var(--z-text)] transition-colors duration-150 cursor-pointer select-none whitespace-nowrap shrink-0 active:scale-[0.97]`}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="hidden sm:inline font-mono-tabular text-[11px] opacity-65">
                  {item.count}
                </span>
              )}
              {item.accentDot && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-[4px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--z-accent)]"
                />
              )}
            </button>
          );
        })}

        {/* Pixel-synchronized clipped contrast overlay */}
        <div
          ref={clipOverlayRef}
          aria-hidden="true"
          className={`absolute inset-0 z-20 ${
            fullWidth ? 'flex w-full' : 'inline-flex'
          } items-center pointer-events-none select-none`}
          style={{
            clipPath: 'inset(0px 100% 0px 0px round 9999px)',
            willChange: 'clip-path',
          }}
        >
          {options.map((item) => (
            <span
              key={item.key}
              className={`relative ${itemPadding} ${
                fullWidth ? 'flex-1 justify-center' : ''
              } inline-flex items-center justify-center gap-1.5 font-medium tracking-[-0.01em] whitespace-nowrap shrink-0`}
              style={{ color: 'var(--z-dock-active-fg)' }}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="hidden sm:inline font-mono-tabular text-[11px] opacity-75">
                  {item.count}
                </span>
              )}
              {item.accentDot && (
                <span
                  className="absolute bottom-[4px] left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--z-accent)]"
                />
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
