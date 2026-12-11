import { Search, X } from 'lucide-react';
import {
  RANKINGS_FILTER_ORDER,
  type RankingsRankFilter,
} from '../../lib/rankings-logic';
import {
  SlidingSegmentedCapsule,
  type SegmentedOption,
} from '../ui/SlidingSegmentedCapsule';
import type { CombatRank } from '../../types/zenyth';

interface RankingsFilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  rankFilter: RankingsRankFilter;
  onRankFilterChange: (rank: RankingsRankFilter) => void;
  currentMemberRank: CombatRank;
  reducedMotion: boolean;
}

export function RankingsFilterBar({
  query,
  onQueryChange,
  rankFilter,
  onRankFilterChange,
  currentMemberRank,
  reducedMotion,
}: RankingsFilterBarProps) {
  const options: SegmentedOption<RankingsRankFilter>[] = RANKINGS_FILTER_ORDER.map((r) => ({
    key: r,
    label: r === 'ALL' ? 'all' : r,
    accentDot: r === currentMemberRank,
  }));

  return (
    <div
      data-testid="rankings-filter-bar"
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5"
    >
      {/* Horizontal sliding rank selector (all · X · SSS · SS · S · A · B · C · D) */}
      <div className="max-w-full overflow-x-auto">
        <SlidingSegmentedCapsule
          ariaLabel="Filter rankings by combat rank"
          options={options}
          value={rankFilter}
          onChange={onRankFilterChange}
          reducedMotion={reducedMotion}
          testIdPrefix="rankings-rank"
          compact
        />
      </div>

      {/* Compact pill-shaped search input */}
      <div className="relative w-full lg:w-[270px] shrink-0">
        <Search
          className="w-4 h-4 text-[var(--z-text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.85}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="find someone..."
          aria-label="Search clan rankings"
          data-testid="rankings-search-input"
          className="z-bare-input w-full h-11 pl-10 pr-9 rounded-full z-capsule text-[13.5px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] focus:ring-1 focus:ring-[var(--z-border-strong)] transition-shadow"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Clear search"
            data-testid="rankings-search-clear"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
