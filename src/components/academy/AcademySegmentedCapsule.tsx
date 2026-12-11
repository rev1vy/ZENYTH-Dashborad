import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import {
  BASE_ACADEMY_TABS,
  type AcademyTab,
  type AcademyTabOption,
} from '../../lib/academy-logic';
import {
  getDistanceAdaptedIndicatorSpring,
  SPRING_INDICATOR,
  stepSpring,
  type SpringConfig,
} from '../../lib/spring-physics';

interface AcademySegmentedCapsuleProps {
  activeTab: AcademyTab;
  onSelectTab: (tab: AcademyTab) => void;
  counts: Partial<Record<AcademyTab, number>>;
  includeTrainerDesk: boolean;
  reducedMotion: boolean;
}

export function AcademySegmentedCapsule({
  activeTab,
  onSelectTab,
  counts,
  includeTrainerDesk,
  reducedMotion,
}: AcademySegmentedCapsuleProps) {
  const tabs: AcademyTabOption[] = includeTrainerDesk
    ? [...BASE_ACADEMY_TABS, { key: 'trainer-desk', label: 'trainer desk' }]
    : [...BASE_ACADEMY_TABS];

  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const clipOverlayRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Partial<Record<AcademyTab, HTMLButtonElement | null>>>({});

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
      const btn = buttonRefs.current[activeTab];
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
    [activeTab, applyGeometry, reducedMotion, stopLoop]
  );

  useLayoutEffect(() => {
    measureAndAnimate(!initializedRef.current);
  }, [measureAndAnimate, includeTrainerDesk]);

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

  return (
    <div
      role="tablist"
      aria-label="Academy sections"
      data-testid="academy-tab-capsule"
      className="inline-flex items-center p-1.5 rounded-full z-capsule max-w-full overflow-x-auto"
    >
      <div ref={trackRef} className="relative inline-flex items-center">
        {/* Continuously sliding warm-ivory selection indicator */}
        <div
          ref={indicatorRef}
          aria-hidden="true"
          data-testid="academy-tab-indicator"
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
        {tabs.map((item) => {
          const isActive = item.key === activeTab;
          const count = counts[item.key];
          return (
            <button
              key={item.key}
              ref={(el) => {
                buttonRefs.current[item.key] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-testid={`academy-tab-${item.key}`}
              onClick={() => onSelectTab(item.key)}
              className="relative z-10 h-9 px-3 sm:px-5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[13px] sm:text-[13.5px] font-medium tracking-[-0.01em] text-[var(--z-text-secondary)] hover:text-[var(--z-text)] transition-colors duration-150 cursor-pointer select-none whitespace-nowrap active:scale-[0.97]"
            >
              <span>{item.label}</span>
              {typeof count === 'number' && count > 0 && (
                <span className="hidden sm:inline font-mono-tabular text-[11.5px] opacity-70">
                  {count}
                </span>
              )}
            </button>
          );
        })}

        {/* Pixel-synchronized contrast overlay */}
        <div
          ref={clipOverlayRef}
          aria-hidden="true"
          className="absolute inset-0 z-20 inline-flex items-center pointer-events-none select-none"
          style={{
            clipPath: 'inset(0px 100% 0px 0px round 9999px)',
            willChange: 'clip-path',
          }}
        >
          {tabs.map((item) => {
            const count = counts[item.key];
            return (
              <span
                key={item.key}
                className="h-9 px-3 sm:px-5 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[13px] sm:text-[13.5px] font-medium tracking-[-0.01em] whitespace-nowrap"
                style={{ color: 'var(--z-dock-active-fg)' }}
              >
                <span>{item.label}</span>
                {typeof count === 'number' && count > 0 && (
                  <span className="hidden sm:inline font-mono-tabular text-[11.5px] opacity-75">
                    {count}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
