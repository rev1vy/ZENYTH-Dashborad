import { ArrowUpRight } from 'lucide-react';
import {
  formatAchievementDate,
  type AchievementCollectionSummary,
  type PublicAchievementItem,
} from '../../lib/achievements-logic';
import { AchievementGlyph } from './AchievementGlyph';

interface CollectionOverviewBarProps {
  summary: AchievementCollectionSummary;
  onInspectRecent: (item: PublicAchievementItem) => void;
}

export function CollectionOverviewBar({
  summary,
  onInspectRecent,
}: CollectionOverviewBarProps) {
  return (
    <section
      aria-label="Achievement collection overview"
      data-testid="achievements-overview-bar"
      className="z-overview-surface rounded-[34px] p-6 sm:p-7 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <p className="text-[12px] text-[var(--z-text-muted)]">collection progress</p>
          <div className="flex items-baseline gap-2.5">
            <span
              data-testid="achievements-unlocked-count"
              className="tabular-nums text-[34px] sm:text-[40px] font-semibold tracking-[-0.038em] leading-none text-[var(--z-text)]"
            >
              {summary.unlockedCount}
            </span>
            <span className="tabular-nums text-[17px] font-medium text-[var(--z-text-muted)]">
              / {summary.totalCount} unlocked
            </span>
          </div>
          <p className="text-[13px] text-[var(--z-text-secondary)] pt-0.5">
            {summary.completionPercent}% complete
            {summary.hiddenCount > 0 && (
              <>
                {' '}
                <span aria-hidden="true" className="text-[var(--z-text-muted)]">
                  ·
                </span>{' '}
                {summary.hiddenCount} hidden
              </>
            )}
          </p>
        </div>

        {summary.mostRecent && (
          <button
            type="button"
            data-testid="achievements-recent-highlight"
            onClick={() => onInspectRecent(summary.mostRecent!)}
            className="z-capsule z-capsule-interactive rounded-[24px] px-4 py-3 flex items-center gap-3.5 text-left cursor-pointer max-w-sm"
          >
            <span
              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
              }}
            >
              <AchievementGlyph iconKey={summary.mostRecent.iconKey} className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-[var(--z-text-muted)]">recently unlocked</p>
              <p className="text-[14px] font-semibold text-[var(--z-text)] truncate">
                {summary.mostRecent.title}
              </p>
              {summary.mostRecent.unlockedAt && (
                <p className="text-[11.5px] text-[var(--z-text-muted)]">
                  {formatAchievementDate(summary.mostRecent.unlockedAt)}
                </p>
              )}
            </div>
            <ArrowUpRight
              className="w-4 h-4 text-[var(--z-text-muted)] shrink-0"
              strokeWidth={1.85}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {/* Rounded Completion Bar */}
      <div
        className="h-2 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--z-capsule-well)' }}
        role="progressbar"
        aria-label="Achievements unlocked progress"
        aria-valuemin={0}
        aria-valuemax={summary.totalCount}
        aria-valuenow={summary.unlockedCount}
      >
        <div
          className="h-full rounded-full transition-all duration-500 [transition-timing-function:var(--ease-out-expo)]"
          style={{
            width: `${summary.completionPercent}%`,
            backgroundColor: 'var(--z-dock-active-bg)',
          }}
        />
      </div>
    </section>
  );
}
