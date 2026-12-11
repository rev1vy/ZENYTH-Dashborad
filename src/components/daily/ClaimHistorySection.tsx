import { useState } from 'react';
import { Check, ChevronDown, History } from 'lucide-react';
import type { DailyClaimRecord } from '../../lib/daily-rewards-service';

interface ClaimHistorySectionProps {
  records: DailyClaimRecord[];
  reducedMotion: boolean;
}

/**
 * Minimal expandable claim history capsule (collapsed by default so no massive
 * transaction table clutters the Daily Rewards view).
 */
export function ClaimHistorySection({
  records,
  reducedMotion,
}: ClaimHistorySectionProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section aria-label="Claim history" className="space-y-4">
      <div className="px-1">
        <h2 className="text-[20px] sm:text-[21px] font-semibold tracking-[-0.022em] text-[var(--z-text)]">
          recent claims
        </h2>
        <p className="text-[13px] text-[var(--z-text-muted)] mt-0.5">
          synced across web and discord once live.
        </p>
      </div>

      <div
        className={`rounded-[30px] ${
          expanded ? 'z-overview-surface' : 'z-capsule z-capsule-interactive'
        } ${
          reducedMotion
            ? ''
            : 'transition-[background-color,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]'
        }`}
      >
        <button
          type="button"
          data-testid="claim-history-toggle"
          aria-expanded={expanded}
          aria-controls="daily-claim-history-panel"
          onClick={() => setExpanded((prev) => !prev)}
          className="w-full flex items-center justify-between gap-3 px-4.5 py-4 rounded-[30px] cursor-pointer text-left"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
              <History className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-medium text-[var(--z-text)] leading-tight">
                claim history
              </p>
              <p className="text-[12px] text-[var(--z-text-muted)] font-mono-tabular mt-0.5">
                {records.length} {records.length === 1 ? 'record' : 'records'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--z-text-muted)] pr-1 shrink-0">
            <span>{expanded ? 'hide' : 'view'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 ${
                reducedMotion ? '' : 'transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${expanded ? 'rotate-180 text-[var(--z-text)]' : ''}`}
              strokeWidth={1.85}
              aria-hidden="true"
            />
          </span>
        </button>

        <div
          id="daily-claim-history-panel"
          aria-hidden={!expanded}
          className={`grid ${
            reducedMotion
              ? ''
              : 'transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]'
          } ${expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}
        >
          <div className="overflow-hidden">
            <div data-testid="claim-history-list" className="px-4 pb-4 pt-1 space-y-1.5">
              {records.length === 0 ? (
                <p className="px-2 py-3 text-[13px] text-[var(--z-text-secondary)]">
                  nothing claimed yet.
                </p>
              ) : (
                records.map((rec) => (
                  <div
                    key={rec.id}
                    data-testid={`claim-history-row-${rec.dayInCycle}`}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-[20px] hover:bg-[var(--z-surface-elevated)]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--z-text)] leading-tight">
                          day {rec.dayInCycle} ·{' '}
                          <span className="font-mono-tabular text-[var(--z-text-secondary)] font-normal">
                            {rec.dateLabel}
                          </span>
                        </p>
                        <p className="text-[11px] text-[var(--z-text-muted)] mt-0.5">
                          {rec.status} · via {rec.source}
                        </p>
                      </div>
                    </div>

                    <div className="text-right font-mono-tabular shrink-0">
                      <p className="text-[13px] font-medium text-[var(--z-text)] leading-tight">
                        +{rec.tokens} zt
                      </p>
                      <p className="text-[11px] text-[var(--z-text-muted)] mt-0.5">
                        +{rec.xp} xp
                      </p>
                    </div>
                  </div>
                ))
              )}

              <p className="px-3 pt-2 text-[12px] text-[var(--z-text-muted)] leading-relaxed">
                one daily drop per utc cycle — claiming on discord or web locks both automatically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
