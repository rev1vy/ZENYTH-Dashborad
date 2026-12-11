import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Lock } from 'lucide-react';
import type { CombatRank } from '../../types/zenyth';
import { RANK_METADATA, RANK_ORDER } from '../../lib/zenyth-logic';
import { getXRankWhisper } from '../../lib/combat-logic';
import {
  buildNearbyLadderSlice,
  evaluateDuelEligibility,
  findNextOpponent,
  type LadderDuelRecord,
  type LadderEntry,
  type LadderPolicyConfig,
} from '../../lib/ladder-logic';
import {
  getDistanceAdaptedIndicatorSpring,
  SPRING_INDICATOR,
  stepSpring,
  type SpringConfig,
} from '../../lib/spring-physics';
import { CircularRankMark } from '../combat/CircularRankMark';
import { LadderRowCapsule } from './LadderRowCapsule';
import { useFlipList } from '../../hooks/useMotionPrimitives';

interface LadderRankExplorerProps {
  currentRank: CombatRank;
  currentEntryId: string | null;
  standings: Record<CombatRank, LadderEntry[]>;
  duels: readonly LadderDuelRecord[];
  policy: LadderPolicyConfig;
  reducedMotion: boolean;
  onInitiateDuel: (opponent: LadderEntry) => void;
  onInspectMember: (memberId: string) => void;
}

export function LadderRankExplorer({
  currentRank,
  currentEntryId,
  standings,
  duels,
  policy,
  reducedMotion,
  onInitiateDuel,
  onInspectMember,
}: LadderRankExplorerProps) {
  const [selectedRank, setSelectedRank] = useState<CombatRank>(currentRank);
  const [displayedRank, setDisplayedRank] = useState<CombatRank>(currentRank);
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const [showFullLadder, setShowFullLadder] = useState(false);
  const [xTapCount, setXTapCount] = useState(0);

  const displayedRankRef = useRef<CombatRank>(currentRank);
  const swapTimerRef = useRef<number | null>(null);
  const swapRafRef = useRef<number | null>(null);

  // Sync if member's actual combat rank changes externally
  useEffect(() => {
    setSelectedRank(currentRank);
  }, [currentRank]);

  // Ref-tracked coordinated content transition when sliding between ranks
  useEffect(() => {
    if (displayedRankRef.current === selectedRank) return;

    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (swapRafRef.current !== null) {
      cancelAnimationFrame(swapRafRef.current);
      swapRafRef.current = null;
    }

    if (reducedMotion) {
      displayedRankRef.current = selectedRank;
      setDisplayedRank(selectedRank);
      setPhase('visible');
      return;
    }

    setPhase('exiting');
    swapTimerRef.current = window.setTimeout(() => {
      swapTimerRef.current = null;
      displayedRankRef.current = selectedRank;
      setDisplayedRank(selectedRank);
      setPhase('entering');
      swapRafRef.current = requestAnimationFrame(() => {
        swapRafRef.current = requestAnimationFrame(() => {
          swapRafRef.current = null;
          setPhase('visible');
        });
      });
    }, 95);
  }, [selectedRank, reducedMotion]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (swapRafRef.current !== null) cancelAnimationFrame(swapRafRef.current);
    };
  }, []);

  // --- Continuous sliding warm-ivory selection indicator (D -> X) ---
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

  const isOwnRank = displayedRank === currentRank;
  const isExploringOtherRank = selectedRank !== currentRank;
  const isClassified = displayedRank === 'X';
  const rankEntries = standings[displayedRank] ?? [];
  const rankMeta = RANK_METADATA[displayedRank];
  const xWhisper = getXRankWhisper(xTapCount);

  const nextOpponentInOwnRank = useMemo(() => {
    if (!isOwnRank || !currentEntryId) return null;
    return findNextOpponent(rankEntries, currentEntryId);
  }, [isOwnRank, currentEntryId, rankEntries]);

  const slice = useMemo(
    () =>
      buildNearbyLadderSlice({
        rankEntries,
        currentEntryId: isOwnRank ? currentEntryId : null,
        expanded: showFullLadder || !isOwnRank,
      }),
    [rankEntries, isOwnRank, currentEntryId, showFullLadder]
  );

  const standingsListRef = useRef<HTMLDivElement | null>(null);
  const ladderFlipSignature = useMemo(
    () =>
      `${displayedRank}:${showFullLadder ? 'full' : 'near'}:${slice.leaderEntry?.id ?? ''}:${slice.entries
        .map((e) => `${e.id}#${e.position}`)
        .join('|')}`,
    [displayedRank, showFullLadder, slice.leaderEntry, slice.entries]
  );
  useFlipList(standingsListRef, ladderFlipSignature, reducedMotion);

  const listMotionClass = reducedMotion
    ? ''
    : phase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[95ms] ease-out'
      : phase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[200ms] [transition-timing-function:var(--ease-out-expo)]';

  const renderEntryRow = (entry: LadderEntry) => {
    const isSelf = isOwnRank && entry.id === currentEntryId;
    const isNext = Boolean(nextOpponentInOwnRank && entry.id === nextOpponentInOwnRank.id);
    const hasActiveDuelWith = Boolean(
      isNext &&
        currentEntryId &&
        duels.some(
          (d) =>
            (d.status === 'Pending' || d.status === 'Scheduled' || d.status === 'Disputed') &&
            d.challengerId === currentEntryId &&
            d.defenderId === entry.id
        )
    );
    const eligibility =
      isNext && currentEntryId
        ? evaluateDuelEligibility({
            entries: rankEntries,
            challengerId: currentEntryId,
            targetId: entry.id,
            activeDuels: duels,
            policy,
          })
        : null;

    return (
      <LadderRowCapsule
        key={entry.id}
        entry={entry}
        isCurrentMember={isSelf}
        isNextOpponent={isNext}
        canDuel={Boolean(eligibility?.eligible)}
        hasActiveDuelWith={hasActiveDuelWith}
        isReadOnlyRank={!isOwnRank}
        reducedMotion={reducedMotion}
        onInitiateDuel={onInitiateDuel}
        onInspectMember={onInspectMember}
      />
    );
  };

  return (
    <section
      aria-label="Rank ladder standings and exploration"
      data-testid="ladder-rank-explorer"
      className="space-y-5 pt-1"
    >
      {/* Top Bar: Heading + Distance to #1 + Jump back to your rank */}
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              data-testid="ladder-section-heading"
              className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
            >
              {isOwnRank ? `rank ${displayedRank} ladder.` : `exploring rank ${displayedRank}.`}
            </h2>

            {isOwnRank && slice.spotsFromFirst !== null && (
              <span
                data-testid="ladder-distance-indicator"
                className="text-[13px] font-medium text-[var(--z-text-muted)]"
              >
                {slice.spotsFromFirst === 0
                  ? '· holding #1'
                  : `· ${slice.spotsFromFirst} ${slice.spotsFromFirst === 1 ? 'spot' : 'spots'} from #1`}
              </span>
            )}
          </div>
          <p className="text-[13.5px] text-[var(--z-text-secondary)]">
            {isClassified
              ? 'standing records for rank X are not publicly disclosed.'
              : isOwnRank
                ? showFullLadder
                  ? `showing all ${slice.totalInRank} competitors in ${rankMeta.tierName.toLowerCase()}.`
                  : `your immediate surroundings in ${rankMeta.tierName.toLowerCase()}.`
                : `read-only view · you compete inside the rank ${currentRank} ladder.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isExploringOtherRank ? (
            <button
              type="button"
              data-testid="ladder-jump-own-rank-btn"
              onClick={() => setSelectedRank(currentRank)}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-full z-capsule z-capsule-interactive text-[12.5px] font-medium text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--z-accent)]" aria-hidden="true" />
              <span>your rank: {currentRank} · jump back</span>
            </button>
          ) : (
            !isClassified &&
            (slice.hasHiddenEntries || showFullLadder) && (
              <button
                type="button"
                data-testid="ladder-toggle-full-btn"
                onClick={() => setShowFullLadder((prev) => !prev)}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule z-capsule-interactive text-[12.5px] font-medium text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
              >
                <span>
                  {showFullLadder
                    ? 'show nearby'
                    : `view full ladder (${slice.totalInRank})`}
                </span>
                {showFullLadder ? (
                  <ChevronUp className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            )
          )}
        </div>
      </div>

      {/* Horizontal Sliding Rank Selector (D · C · B · A · S · SS · SSS · X) */}
      <div
        role="tablist"
        aria-label="Explore rank ladders"
        data-testid="ladder-rank-selector"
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
            data-testid="ladder-rank-indicator"
            className="absolute left-0 top-0 bottom-0 rounded-full pointer-events-none"
            style={{
              backgroundColor: 'var(--z-dock-active-bg)',
              boxShadow:
                '0 4px 14px -4px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
              willChange: 'transform, width',
              opacity: 0,
            }}
          />

          {/* Base interactive rank tabs */}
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
                data-testid={`ladder-rank-tab-${rank}`}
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

          {/* Synchronized clipped contrast overlay */}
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

      {/* Coordinated Rank Standings List */}
      <div
        data-testid="ladder-standings-origin"
        data-explored-rank={displayedRank}
        className={listMotionClass}
      >
        {isClassified ? (
          <div
            data-testid="ladder-classified-surface"
            className="z-overview-surface rounded-[34px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
          >
            <div className="flex items-start gap-4 min-w-0">
              <CircularRankMark rank="X" size="lg" />
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="ladder-x-easter-egg"
                    onClick={() => setXTapCount((c) => c + 1)}
                    className={`text-[19px] font-semibold text-[var(--z-text)] cursor-pointer select-none ${
                      reducedMotion ? '' : 'transition-all duration-300'
                    } ${xTapCount % 2 === 1 ? 'tracking-[0.06em]' : 'tracking-[-0.02em]'}`}
                  >
                    classified.
                  </button>
                  <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--z-text-muted)]">
                    <Lock className="w-3 h-3" strokeWidth={1.85} aria-hidden="true" />
                    <span>restricted</span>
                  </span>
                </div>
                <p className="text-[14.5px] font-medium text-[var(--z-text-secondary)]">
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
              className="self-start sm:self-center shrink-0 h-9 px-4 rounded-full z-capsule font-mono-tabular text-[12px] text-[var(--z-text-muted)] hover:text-[var(--z-text)] transition-colors cursor-pointer select-none"
            >
              [ redacted ]
            </button>
          </div>
        ) : slice.entries.length === 0 ? (
          <div
            data-testid="ladder-empty-rank"
            className="z-capsule rounded-[30px] px-6 py-12 text-center space-y-2"
          >
            <p className="text-[16px] font-medium text-[var(--z-text)]">
              nobody&apos;s placed here yet.
            </p>
            <p className="text-[13.5px] text-[var(--z-text-muted)]">
              rank {displayedRank} ladder standings will populate once verified placements are logged.
            </p>
          </div>
        ) : (
          <div ref={standingsListRef} className="space-y-3">
            {/* Optional #1 anchor when viewing nearby window further down the ladder */}
            {slice.leaderEntry && (
              <>
                {renderEntryRow(slice.leaderEntry)}
                {slice.showLeaderGap && (
                  <div
                    aria-hidden="true"
                    className="flex items-center justify-center gap-2 py-0.5 text-[12px] text-[var(--z-text-muted)] select-none"
                  >
                    <span>·</span>
                    <span>·</span>
                    <span>·</span>
                  </div>
                )}
              </>
            )}

            {/* Main nearby or full ladder capsules */}
            {slice.entries.map(renderEntryRow)}

            {/* Bottom full-ladder trigger when entries are condensed */}
            {isOwnRank && !showFullLadder && slice.hasHiddenEntries && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  data-testid="ladder-expand-bottom-btn"
                  onClick={() => setShowFullLadder(true)}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none"
                >
                  <span>view complete rank {displayedRank} ladder ({slice.totalInRank})</span>
                  <ChevronDown className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
