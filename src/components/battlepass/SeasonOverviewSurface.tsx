import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import type {
  BattlePassSeasonConfig,
  SeasonProgressSummary,
} from '../../lib/battle-pass-logic';
import { getBattlePassMilestoneCopy } from '../../lib/battle-pass-logic';

interface SeasonOverviewSurfaceProps {
  season: BattlePassSeasonConfig;
  progress: SeasonProgressSummary;
  claimableCount: number;
  onJumpToClaimable: () => void;
  onOpenMissions: () => void;
}

export function SeasonOverviewSurface({
  season,
  progress,
  claimableCount,
  onJumpToClaimable,
  onOpenMissions,
}: SeasonOverviewSurfaceProps) {
  const milestoneCopy = getBattlePassMilestoneCopy(progress);

  return (
    <section
      aria-label="Season overview"
      data-testid="bp-season-overview"
      className="z-overview-surface rounded-[34px] p-6 sm:p-7 space-y-6"
    >
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--z-text-muted)]">
          <span className="font-medium text-[var(--z-text-secondary)]">{season.cycleLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{season.scheduleNote}</span>
        </div>

        <p
          data-testid="bp-milestone-copy"
          className="text-[13px] font-medium text-[var(--z-text-secondary)]"
        >
          {milestoneCopy}
        </p>
      </div>

      {/* Main Level + Action Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-[12px] text-[var(--z-text-muted)]">current tier</p>
          <div className="flex items-baseline gap-2.5">
            <span
              data-testid="bp-current-tier"
              className="tabular-nums text-[40px] sm:text-[48px] font-semibold tracking-[-0.04em] leading-none text-[var(--z-text)]"
            >
              level {progress.currentTier}
            </span>
            <span className="tabular-nums text-[18px] font-medium text-[var(--z-text-muted)]">
              / {progress.totalTiers}
            </span>
          </div>
          <p
            data-testid="bp-season-xp-readout"
            className="font-mono-tabular text-[13.5px] text-[var(--z-text-secondary)] pt-1"
          >
            {progress.totalSeasonXp.toLocaleString()} season xp total
            {!progress.isMaxTier && (
              <>
                {' '}
                <span aria-hidden="true" className="text-[var(--z-text-muted)]">
                  ·
                </span>{' '}
                {progress.xpToNextTier.toLocaleString()} xp to level {progress.currentTier + 1}
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {claimableCount > 0 && (
            <button
              type="button"
              data-testid="bp-jump-claimable-btn"
              onClick={onJumpToClaimable}
              className="h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
                boxShadow:
                  '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
              }}
            >
              <ArrowDownToLine className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>
                {claimableCount} ready to claim
              </span>
            </button>
          )}

          <button
            type="button"
            data-testid="bp-open-missions-btn"
            onClick={onOpenMissions}
            className="z-capsule z-capsule-interactive h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--z-text)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>earn season xp</span>
            <ArrowUpRight className="w-4 h-4 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Season XP Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[12px] text-[var(--z-text-muted)] font-mono-tabular">
          <span>
            {progress.isMaxTier
              ? `tier ${progress.totalTiers} completed`
              : `level ${progress.currentTier} → ${progress.currentTier + 1}`}
          </span>
          <span>
            {progress.xpIntoCurrentTier.toLocaleString()} / {progress.xpPerTier.toLocaleString()} season xp
          </span>
        </div>

        <div
          className="h-2.5 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--z-capsule-well)' }}
          role="progressbar"
          aria-label="Season XP progress toward next tier"
          aria-valuemin={0}
          aria-valuemax={progress.xpPerTier}
          aria-valuenow={progress.xpIntoCurrentTier}
        >
          <div
            data-testid="bp-xp-progress-fill"
            className="h-full rounded-full transition-all duration-500 [transition-timing-function:var(--ease-out-expo)]"
            style={{
              width: `${progress.tierProgressPercent}%`,
              backgroundColor: 'var(--z-dock-active-bg)',
            }}
          />
        </div>
      </div>
    </section>
  );
}
