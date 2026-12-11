import { ArrowUpRight, Crosshair, Swords } from 'lucide-react';
import type { RouteId } from '../../types/zenyth';

interface RankingsHeaderProps {
  currentOverallPosition: number | null;
  onJumpToSelf: () => void;
  onNavigate: (route: RouteId) => void;
}

export function RankingsHeader({
  currentOverallPosition,
  onJumpToSelf,
  onNavigate,
}: RankingsHeaderProps) {
  return (
    <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
      <div className="max-w-2xl">
        <h1
          data-testid="rankings-page-heading"
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          so who&apos;s actually good?
        </h1>
        <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
          someone&apos;s gotta be first.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-end shrink-0">
        {currentOverallPosition !== null && (
          <button
            type="button"
            data-testid="rankings-jump-me-btn"
            onClick={onJumpToSelf}
            className="inline-flex items-center gap-2 h-11 pl-2.5 pr-4 rounded-full text-[13.5px] font-medium cursor-pointer select-none whitespace-nowrap transition-transform duration-150 active:scale-[0.97]"
            style={{
              backgroundColor: 'var(--z-dock-active-bg)',
              color: 'var(--z-dock-active-fg)',
              boxShadow:
                '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
            }}
          >
            <span className="w-7 h-7 rounded-full bg-black/10 dark:bg-black/12 flex items-center justify-center">
              <Crosshair className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span>jump to me</span>
            <span className="font-mono-tabular text-[12px] opacity-75">
              #{currentOverallPosition}
            </span>
          </button>
        )}

        <button
          type="button"
          data-testid="rankings-ladder-link"
          onClick={() => onNavigate('ladder')}
          className="inline-flex items-center gap-2 h-11 pl-2.5 pr-4 rounded-full z-capsule z-capsule-interactive text-[13.5px] font-medium text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
        >
          <span className="w-7 h-7 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)]">
            <Swords className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span>ladder</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
