import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import type { CombatRank } from '../../types/zenyth';
import { RANK_METADATA, RANK_ORDER } from '../../lib/zenyth-logic';
import {
  getExploredRankRelationship,
  getXRankWhisper,
} from '../../lib/combat-logic';
import {
  getDistanceAdaptedIndicatorSpring,
  SPRING_INDICATOR,
  stepSpring,
  type SpringConfig,
} from '../../lib/spring-physics';
import { CircularRankMark } from './CircularRankMark';

interface RankHierarchyExplorerProps {
  currentRank: CombatRank;
  reducedMotion: boolean;
}

export function RankHierarchyExplorer({
  currentRank,
  reducedMotion,
}: RankHierarchyExplorerProps) {
  const [selectedRank, setSelectedRank] = useState<CombatRank>(currentRank);
  const [displayedRank, setDisplayedRank] = useState<CombatRank>(currentRank);
  const [descPhase, setDescPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const [xTapCount, setXTapCount] = useState(0);

  const displayedRankRef = useRef<CombatRank>(currentRank);
  const descTimerRef = useRef<number | null>(null);
  const descRafRef = useRef<number | null>(null);

  // Sync slider when member's actual rank changes externally
  useEffect(() => {
    setSelectedRank(currentRank);
  }, [currentRank]);

  // Ref-tracked coordinated description transition (never cancels its own reveal frame)
  useEffect(() => {
    if (displayedRankRef.current === selectedRank) return;

    if (descTimerRef.current !== null) {
      window.clearTimeout(descTimerRef.current);
      descTimerRef.current = null;
    }
    if (descRafRef.current !== null) {
      cancelAnimationFrame(descRafRef.current);
      descRafRef.current = null;
    }

    if (reducedMotion) {
      displayedRankRef.current = selectedRank;
      setDisplayedRank(selectedRank);
      setDescPhase('visible');
      return;
    }

    setDescPhase('exiting');
    descTimerRef.current = window.setTimeout(() => {
      descTimerRef.current = null;
      displayedRankRef.current = selectedRank;
      setDisplayedRank(selectedRank);
      setDescPhase('entering');
      descRafRef.current = requestAnimationFrame(() => {
        descRafRef.current = requestAnimationFrame(() => {
          descRafRef.current = null;
          setDescPhase('visible');
        });
      });
    }, 105);
  }, [selectedRank, reducedMotion]);

  useEffect(() => {
    return () => {
      if (descTimerRef.current !== null) window.clearTimeout(descTimerRef.current);
      if (descRafRef.current !== null) cancelAnimationFrame(descRafRef.current);
    };
  }, []);

  // --- Continuous sliding warm-ivory selection indicator ---
  const trackRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const clipOverlayRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Partial<Record<CombatRank, HTMLButtonElement | null>>>({});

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
      const btn = buttonRefs.current[selectedRank];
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
    [applyGeometry, reducedMotion, selectedRank, stopLoop]
  );

  useLayoutEffect(() => {
    measureAndAnimate(!initializedRef.current);
  }, [measureAndAnimate]);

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

  const rankMeta = RANK_METADATA[displayedRank];
  const relationship = getExploredRankRelationship(displayedRank, currentRank);
  const isExploringDifferentRank = selectedRank !== currentRank;
  const isClassified = displayedRank === 'X';
  const xWhisper = getXRankWhisper(xTapCount);

  const descMotionClass = reducedMotion
    ? ''
    : descPhase === 'exiting'
      ? 'opacity-0 translate-y-[3px] transition-all duration-[105ms] ease-out'
      : descPhase === 'entering'
        ? 'opacity-0 translate-y-[5px]'
        : 'opacity-100 translate-y-0 transition-all duration-[200ms] [transition-timing-function:var(--ease-out-expo)]';

  return (
    <section
      aria-label="Combat rank hierarchy explorer"
      data-testid="combat-rank-explorer"
      className="z-overview-surface rounded-[34px] p-5 sm:p-7 space-y-5"
    >
      {/* Top quiet header row keeping actual standing unambiguously visible */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
        <span className="text-[13px] font-medium text-[var(--z-text-muted)]">
          rank ladder
        </span>

        <button
          type="button"
          data-testid="combat-actual-rank-anchor"
          onClick={() => setSelectedRank(currentRank)}
          className={`inline-flex items-center gap-2 h-7 px-3 rounded-full text-[12px] font-medium select-none transition-opacity ${
            isExploringDifferentRank
              ? 'z-capsule z-capsule-interactive text-[var(--z-text)] cursor-pointer'
              : 'z-capsule-well text-[var(--z-text-secondary)] cursor-default'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--z-accent)]" aria-hidden="true" />
          <span>your rank: {currentRank}</span>
          {isExploringDifferentRank && (
            <span className="text-[var(--z-text-muted)]">· jump back</span>
          )}
        </button>
      </div>

      {/* Single continuous horizontal capsule containing D · C · B · A · S · SS · SSS · X */}
      <div
        role="tablist"
        aria-label="Inspect combat ranks"
        data-testid="combat-rank-capsule"
        className="w-full p-1.5 rounded-full z-capsule"
      >
        <div
          ref={trackRef}
          className="relative grid grid-cols-8 items-center w-full"
        >
          {/* Single continuously sliding warm-ivory selection indicator */}
          <div
            ref={indicatorRef}
            aria-hidden="true"
            data-testid="combat-rank-indicator"
            className="absolute left-0 top-0 bottom-0 rounded-full pointer-events-none"
            style={{
              backgroundColor: 'var(--z-dock-active-bg)',
              boxShadow:
                '0 4px 14px -4px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
              willChange: 'transform, width',
              opacity: 0,
            }}
          />

          {/* Base interactive rank cells */}
          {RANK_ORDER.map((rank) => {
            const isSelected = rank === selectedRank;
            const isCurrent = rank === currentRank;
            return (
              <button
                key={rank}
                ref={(el) => {
                  buttonRefs.current[rank] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`combat-rank-option-${rank}`}
                data-current-rank={isCurrent ? 'true' : 'false'}
                onClick={() => setSelectedRank(rank)}
                className="relative z-10 h-11 sm:h-12 flex flex-col items-center justify-center rounded-full text-[13px] sm:text-[14.5px] font-semibold tracking-[-0.02em] text-[var(--z-text-secondary)] hover:text-[var(--z-text)] transition-colors duration-150 cursor-pointer select-none active:scale-[0.96]"
              >
                <span>{rank}</span>
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[5px] w-1 h-1 rounded-full bg-[var(--z-accent)]"
                  />
                )}
              </button>
            );
          })}

          {/* Synchronized clipped contrast overlay — inverts lettering pixel-for-pixel as indicator glides */}
          <div
            ref={clipOverlayRef}
            aria-hidden="true"
            className="absolute inset-0 z-20 grid grid-cols-8 items-center pointer-events-none select-none"
            style={{
              clipPath: 'inset(0px 100% 0px 0px round 9999px)',
              willChange: 'clip-path',
            }}
          >
            {RANK_ORDER.map((rank) => {
              const isCurrent = rank === currentRank;
              return (
                <span
                  key={rank}
                  className="relative h-11 sm:h-12 flex flex-col items-center justify-center text-[13px] sm:text-[14.5px] font-semibold tracking-[-0.02em]"
                  style={{ color: 'var(--z-dock-active-fg)' }}
                >
                  <span>{rank}</span>
                  {isCurrent && (
                    <span
                      className="absolute bottom-[5px] w-1 h-1 rounded-full bg-[var(--z-accent)]"
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Synchronized Rank Description Area (stays mounted, smooth coordinated swap) */}
      <div
        data-testid="combat-rank-description"
        data-explored-rank={displayedRank}
        className={`rounded-[24px] z-capsule-well px-5 py-4 sm:px-6 sm:py-5 ${descMotionClass}`}
      >
        {isClassified ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <CircularRankMark rank="X" size="lg" />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="combat-x-easter-egg"
                    onClick={() => setXTapCount((c) => c + 1)}
                    className={`inline-flex items-center gap-1.5 text-[18px] font-semibold text-[var(--z-text)] cursor-pointer select-none ${
                      reducedMotion ? '' : 'transition-all duration-300'
                    } ${xTapCount % 2 === 1 ? 'tracking-[0.06em]' : 'tracking-[-0.02em]'}`}
                    title="Rank X record"
                  >
                    <span>classified.</span>
                  </button>
                  <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full z-capsule text-[11.5px] font-medium text-[var(--z-text-muted)]">
                    <Lock className="w-3 h-3" strokeWidth={1.85} aria-hidden="true" />
                    <span>restricted</span>
                  </span>
                </div>
                <p
                  data-testid="combat-x-whisper"
                  className="text-[14.5px] font-medium text-[var(--z-text-secondary)]"
                >
                  {xWhisper}
                </p>
                <p className="text-[13px] leading-[1.55] text-[var(--z-text-muted)] max-w-xl">
                  {rankMeta.summary}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setXTapCount((c) => c + 1)}
              className="self-start sm:self-center shrink-0 h-8 px-3.5 rounded-full z-capsule font-mono-tabular text-[11.5px] text-[var(--z-text-muted)] hover:text-[var(--z-text)] transition-colors cursor-pointer select-none"
            >
              [ redacted ]
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <CircularRankMark
                rank={displayedRank}
                size="lg"
                emphasized={displayedRank === currentRank}
              />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
                    Rank {rankMeta.rank} — {rankMeta.tierName}
                  </h3>
                  <span
                    data-testid="combat-rank-relation-pill"
                    className={`inline-flex items-center h-6 px-2.5 rounded-full text-[11.5px] font-medium ${
                      relationship.relation === 'current'
                        ? 'z-capsule text-[var(--z-text)]'
                        : 'bg-transparent text-[var(--z-text-muted)]'
                    }`}
                  >
                    {relationship.label}
                  </span>
                </div>
                <p className="text-[14px] leading-[1.58] text-[var(--z-text-secondary)] max-w-2xl">
                  {rankMeta.summary}
                </p>
              </div>
            </div>

            <span className="text-[12px] text-[var(--z-text-muted)] shrink-0">
              verified by authorized rank testers
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
