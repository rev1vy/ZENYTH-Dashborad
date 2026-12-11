import { Award, Calendar, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import type { LegendInductee } from '../../lib/community-logic';
import { formatEconomyDate } from '../../lib/economy-logic';
import { CircularRankMark } from '../combat/CircularRankMark';
import { LadderAvatar } from '../ladder/LadderAvatar';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface LegendRecordSheetProps {
  legend: LegendInductee | null;
  onClose: () => void;
}

/**
 * Complete public archival record for a Hall of Legends inductee.
 * Calm, editorial, and structured — zero cluttered dashboards or trophy clipart.
 */
export function LegendRecordSheet({ legend, onClose }: LegendRecordSheetProps) {
  const { reducedMotion } = usePlatform();

  return (
    <OriginModalSurface
      open={Boolean(legend)}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[85]"
      backdropClassName="bg-black/68 backdrop-blur-[12px]"
      surfaceClassName="w-full max-w-[700px] max-h-[88vh] overflow-y-auto z-overview-surface z-overview-apple-type rounded-[36px] p-6 sm:p-8 space-y-5"
      testId="legend-record-sheet"
      ariaLabel={legend ? `${legend.displayName} archival legend record` : 'Archival legend record'}
    >
      {legend && (
        <>
          {/* Top Meta Bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--z-text-muted)]">
              <span
                className="w-5 h-[2px] rounded-full shrink-0"
                style={{ backgroundColor: 'rgba(193, 18, 31, 0.8)' }}
                aria-hidden="true"
              />
              <span>hall of legends record</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                inducted {formatEconomyDate(legend.inductionDate)}
              </span>
              {legend.isDemoArchive && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>demo archive</span>
                </>
              )}
            </div>

            <button
              type="button"
              data-testid="legend-record-close"
              onClick={onClose}
              aria-label="Close archival record"
              className="w-9 h-9 rounded-full z-capsule z-capsule-interactive inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Portrait & Identity Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
            <div
              className="w-[96px] h-[96px] rounded-full overflow-hidden shrink-0 ring-1 ring-[var(--z-border-strong)] p-1"
              style={{ backgroundColor: 'var(--z-capsule-well)' }}
            >
              <div className="w-full h-full rounded-full overflow-hidden">
                <LadderAvatar
                  name={legend.displayName}
                  avatarUrl={legend.avatarUrl}
                  avatarZoom={legend.avatarZoom}
                  size="full"
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.04em] text-[var(--z-text)] leading-none">
                  {legend.displayName}
                </h2>
                <CircularRankMark rank={legend.highestRank} size="md" />
              </div>

              <p className="text-[15.5px] font-medium text-[var(--z-text-secondary)]">
                {legend.inductionTitle}
              </p>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[var(--z-text-muted)]">
                <span className="font-mono-tabular">@{legend.discordHandle}</span>
                <span aria-hidden="true">·</span>
                <span>{legend.era}</span>
                <span aria-hidden="true">·</span>
                <span>highest rank {legend.highestRank}</span>
              </div>
            </div>
          </div>

          {/* Official Induction Statement */}
          <div
            className="rounded-[24px] p-4 sm:p-5 space-y-1.5"
            style={{ backgroundColor: 'var(--z-capsule-well)' }}
          >
            <p className="text-[11.5px] font-medium text-[var(--z-text-muted)]">
              induction statement
            </p>
            <p className="text-[14.5px] leading-[1.58] text-[var(--z-text)]">
              {legend.inductionStatement}
            </p>
          </div>

          {/* Official Distinctions (Quiet Unboxed Row) */}
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[var(--z-text)]">
              official distinctions
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[var(--z-text-secondary)]">
              {legend.distinctions.map((distinction) => (
                <span
                  key={distinction}
                  className="inline-flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>{distinction}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Chronological Accomplishment Timeline */}
          <div className="space-y-4 pt-4 border-t border-[var(--z-border)]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-semibold text-[var(--z-text)]">
                notable timeline
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--z-text-muted)]">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {legend.accomplishments.length} milestones
              </span>
            </div>

            <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[var(--z-border-strong)]">
              {legend.accomplishments.map((item, idx) => (
                <div key={`${item.year}-${idx}`} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[22px] top-1.5 w-2.5 h-2.5 rounded-full border border-[var(--z-border-strong)]"
                    style={{
                      backgroundColor:
                        idx === legend.accomplishments.length - 1
                          ? 'var(--z-dock-active-bg)'
                          : 'var(--z-surface)',
                    }}
                  />
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono-tabular text-[12px] font-semibold text-[var(--z-text-muted)]">
                      {item.year}
                    </span>
                    <p className="text-[14.5px] font-semibold tracking-[-0.015em] text-[var(--z-text)]">
                      {item.title}
                    </p>
                  </div>
                  <p className="text-[13.5px] leading-[1.55] text-[var(--z-text-secondary)] mt-1">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Archival Note */}
          <div className="pt-4 border-t border-[var(--z-border)] space-y-1.5">
            <p className="text-[11.5px] font-medium text-[var(--z-text-muted)]">archival note</p>
            <p className="text-[13.5px] leading-[1.6] text-[var(--z-text-secondary)]">
              {legend.archivalNote}
            </p>
          </div>
        </>
      )}
    </OriginModalSurface>
  );
}
