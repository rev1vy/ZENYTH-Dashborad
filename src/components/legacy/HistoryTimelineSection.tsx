import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  filterHistoryByEra,
  HISTORY_ERA_TABS,
  ZENYTH_HISTORY_MILESTONES,
  type HistoryEraFilter,
} from '../../lib/community-logic';
import { SlidingSegmentedCapsule } from '../ui/SlidingSegmentedCapsule';

interface HistoryTimelineSectionProps {
  reducedMotion: boolean;
}

/**
 * Zenyth History — Clean Editorial Vertical Timeline.
 * Generous negative space, subtle hairline rail, architectural year markers, and in-place milestone detail expansion.
 */
export function HistoryTimelineSection({ reducedMotion }: HistoryTimelineSectionProps) {
  const [era, setEra] = useState<HistoryEraFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(
    ZENYTH_HISTORY_MILESTONES[0]?.id ?? null
  );

  const milestones = useMemo(
    () => filterHistoryByEra(ZENYTH_HISTORY_MILESTONES, era),
    [era]
  );

  return (
    <div data-testid="history-section" className="space-y-7">
      {/* Section Header & Era Filter */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.032em] text-[var(--z-text)] leading-tight">
            how we got here.
          </h2>
          <p className="text-[14px] text-[var(--z-text-secondary)]">
            quite a lot happened actually.
          </p>
        </div>

        <div className="self-start lg:self-auto max-w-full overflow-x-auto">
          <SlidingSegmentedCapsule
            ariaLabel="Filter history milestones by era"
            options={HISTORY_ERA_TABS}
            value={era}
            onChange={(next) => {
              setEra(next);
              const nextItems = filterHistoryByEra(ZENYTH_HISTORY_MILESTONES, next);
              setExpandedId(nextItems[0]?.id ?? null);
            }}
            reducedMotion={reducedMotion}
            testIdPrefix="history-era"
          />
        </div>
      </div>

      {/* Vertical Chronological Timeline */}
      <div className="relative space-y-4">
        {milestones.map((milestone, index) => {
          const isExpanded = expandedId === milestone.id;
          const showYearHeading =
            index === 0 || milestones[index - 1]?.year !== milestone.year;

          return (
            <div
              key={milestone.id}
              className="grid grid-cols-1 md:grid-cols-[92px_1fr] gap-2 md:gap-6 items-start"
            >
              {/* Architectural Year Numeral Column */}
              <div className="pt-1 md:pt-5">
                {showYearHeading ? (
                  <span className="font-mono-tabular text-[22px] sm:text-[26px] font-semibold tracking-[-0.04em] text-[var(--z-text-muted)]">
                    {milestone.year}
                  </span>
                ) : (
                  <span className="hidden md:block text-[12px] font-mono-tabular text-[var(--z-text-muted)] opacity-50">
                    {milestone.dateLabel.split(' ')[0]}
                  </span>
                )}
              </div>

              {/* Hairline Rail & Interactive Milestone Card */}
              <div className="relative pl-6 sm:pl-7">
                {/* Vertical Connecting Rail */}
                {index < milestones.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[5px] top-7 -bottom-6 w-px bg-[var(--z-border)]"
                  />
                )}

                {/* Minimal Circular Marker */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-6 w-[11px] h-[11px] rounded-full border transition-colors duration-200"
                  style={
                    isExpanded
                      ? {
                          backgroundColor: 'var(--z-dock-active-bg)',
                          borderColor: 'var(--z-dock-active-bg)',
                        }
                      : {
                          backgroundColor: 'var(--z-surface)',
                          borderColor: 'var(--z-border-strong)',
                        }
                  }
                />

                <button
                  type="button"
                  data-testid={`history-milestone-${milestone.id}`}
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedId((prev) => (prev === milestone.id ? null : milestone.id))
                  }
                  className="z-capsule z-capsule-interactive w-full rounded-[28px] p-5 sm:p-6 text-left cursor-pointer transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
                        <span className="font-mono-tabular">{milestone.dateLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{milestone.categoryLabel}</span>
                      </div>
                      <h3 className="text-[17px] sm:text-[18.5px] font-semibold tracking-[-0.025em] text-[var(--z-text)] leading-snug">
                        {milestone.title}
                      </h3>
                      <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
                        {milestone.summary}
                      </p>
                    </div>

                    <span className="w-8 h-8 rounded-full z-capsule-well inline-flex items-center justify-center shrink-0 mt-0.5 text-[var(--z-text-muted)]">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  {/* Smooth In-Place Archival Detail Expansion */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-4 mt-4 border-t border-[var(--z-border)] space-y-2.5">
                        <p className="text-[14px] leading-[1.65] text-[var(--z-text-secondary)]">
                          {milestone.archivalDetail}
                        </p>
                        {milestone.notableOutcome && (
                          <p className="text-[12.5px] font-medium text-[var(--z-text-muted)]">
                            outcome — {milestone.notableOutcome.toLowerCase()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
