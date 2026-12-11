import { useEffect, useMemo, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useFlipList } from '../hooks/useMotionPrimitives';
import {
  buildClanRankings,
  extractTopThree,
  filterClanRankings,
  type RankingsRankFilter,
} from '../lib/rankings-logic';
import { RankingsHeader } from '../components/rankings/RankingsHeader';
import { RankingsTopThree } from '../components/rankings/RankingsTopThree';
import { RankingsFilterBar } from '../components/rankings/RankingsFilterBar';
import { RankingsMemberRow } from '../components/rankings/RankingsMemberRow';

export function RankingsPage() {
  const {
    members,
    ladderStandings,
    currentMember,
    reducedMotion,
    inspectMember,
    navigate,
  } = usePlatform();

  const [rankFilter, setRankFilter] = useState<RankingsRankFilter>('ALL');
  const [query, setQuery] = useState('');
  const [selfHighlight, setSelfHighlight] = useState(false);

  const highlightTimerRef = useRef<number | null>(null);
  const rowNodeMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const listRef = useRef<HTMLDivElement | null>(null);

  const authoritativeRows = useMemo(
    () =>
      buildClanRankings({
        members,
        ladderStandings,
        currentMemberId: currentMember.id,
      }),
    [members, ladderStandings, currentMember.id]
  );

  const currentOverallPosition = useMemo(() => {
    const mine = authoritativeRows.find((r) => r.isCurrentMember);
    return mine ? mine.overallPosition : null;
  }, [authoritativeRows]);

  const topThree = useMemo(() => extractTopThree(authoritativeRows), [authoritativeRows]);

  const visibleRows = useMemo(
    () => filterClanRankings(authoritativeRows, rankFilter, query),
    [authoritativeRows, rankFilter, query]
  );

  const flipSignature = useMemo(
    () => visibleRows.map((row) => `${row.memberId}:${row.overallPosition}`).join('|'),
    [visibleRows]
  );
  useFlipList(listRef, flipSignature, reducedMotion);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const handleJumpToSelf = () => {
    const needsFilterReset = rankFilter !== 'ALL' || query.trim().length > 0;
    if (needsFilterReset) {
      setQuery('');
      setRankFilter('ALL');
    }

    const scrollTarget = () => {
      const node = rowNodeMapRef.current.get(currentMember.id);
      if (!node) return;
      node.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      setSelfHighlight(true);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setSelfHighlight(false);
      }, 1500);
    };

    if (needsFilterReset) {
      requestAnimationFrame(() => requestAnimationFrame(scrollTarget));
    } else {
      scrollTarget();
    }
  };

  const showTopThree = rankFilter === 'ALL' && query.trim().length === 0;
  const isRankXFilter = rankFilter === 'X';

  return (
    <div
      data-testid="rankings-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <RankingsHeader
        currentOverallPosition={currentOverallPosition}
        onJumpToSelf={handleJumpToSelf}
        onNavigate={navigate}
      />

      {/* Layer 2: Minimal Top Three Podium (shown in full clan view) */}
      {showTopThree && (
        <RankingsTopThree topThree={topThree} onInspectMember={inspectMember} />
      )}

      {/* Layer 3: Sliding Rank Selector & Pill Search */}
      <RankingsFilterBar
        query={query}
        onQueryChange={setQuery}
        rankFilter={rankFilter}
        onRankFilterChange={setRankFilter}
        currentMemberRank={currentMember.combatRank}
        reducedMotion={reducedMotion}
      />

      {/* Layer 4: Authoritative Standings List */}
      <section aria-label="Clan-wide competitive standings" className="space-y-3">
        {isRankXFilter && (
          <div
            data-testid="rankings-rank-x-notice"
            className="z-overview-surface rounded-[28px] px-5 py-4 flex items-center gap-3.5 text-[13px] text-[var(--z-text-secondary)]"
          >
            <span className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text)] shrink-0">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
            </span>
            <p className="leading-[1.45]">
              rank X metrics and internal ladder placements remain redacted. clan-wide standing
              is shown without exposing restricted records.
            </p>
          </div>
        )}

        {visibleRows.length === 0 ? (
          <div
            data-testid="rankings-empty-state"
            className="z-capsule rounded-[30px] px-6 py-12 text-center space-y-3"
          >
            <p className="text-[16px] font-medium text-[var(--z-text)]">
              nobody matched that.
            </p>
            <p className="text-[13.5px] text-[var(--z-text-muted)]">
              try clearing the search or switching back to all ranks.
            </p>
            <div className="pt-1">
              <button
                type="button"
                data-testid="rankings-reset-filters-btn"
                onClick={() => {
                  setQuery('');
                  setRankFilter('ALL');
                }}
                className="h-9 px-4 rounded-full z-capsule-active text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
              >
                reset filters
              </button>
            </div>
          </div>
        ) : (
          <div ref={listRef} data-testid="rankings-list" className="space-y-2.5">
            {visibleRows.map((row) => (
              <RankingsMemberRow
                key={row.memberId}
                row={row}
                highlighted={selfHighlight && row.isCurrentMember}
                rowRef={(el) => {
                  if (el) {
                    rowNodeMapRef.current.set(row.memberId, el);
                  } else {
                    rowNodeMapRef.current.delete(row.memberId);
                  }
                }}
                onInspectMember={inspectMember}
              />
            ))}
          </div>
        )}

        {/* Quiet footer distinction between clan-wide Rankings and rank-specific Ladder */}
        {visibleRows.length > 0 && (
          <p className="pt-2 px-2 text-[12.5px] text-[var(--z-text-muted)]">
            ordered by official combat rank, then verified placement within each rank ladder.
          </p>
        )}
      </section>
    </div>
  );
}
