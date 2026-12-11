import { ArrowUpRight, Trophy } from 'lucide-react';
import type { CombatRank, RouteId } from '../../types/zenyth';
import { getLadderHeaderCopy } from '../../lib/ladder-logic';

interface LadderHeaderProps {
  currentRank: CombatRank;
  currentPosition: number | null;
  onNavigate: (route: RouteId) => void;
}

export function LadderHeader({
  currentRank,
  currentPosition,
  onNavigate,
}: LadderHeaderProps) {
  const copy = getLadderHeaderCopy(currentPosition, currentRank);

  return (
    <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
      <div className="max-w-2xl">
        <h1
          data-testid="ladder-page-heading"
          data-header-state={copy.state}
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          {copy.heading}
        </h1>
        <p
          data-testid="ladder-page-subtitle"
          className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl"
        >
          {copy.subtitle}
        </p>
      </div>

      <button
        type="button"
        data-testid="ladder-rankings-pill"
        onClick={() => onNavigate('rankings')}
        className="self-start sm:self-end inline-flex items-center gap-2.5 h-11 pl-2.5 pr-4 rounded-full z-capsule z-capsule-interactive text-[13.5px] font-medium text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap shrink-0"
      >
        <span className="w-7 h-7 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)]">
          <Trophy className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span>rankings</span>
        <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
      </button>
    </header>
  );
}
