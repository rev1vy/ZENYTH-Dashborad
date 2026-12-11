import { useState } from 'react';
import { ArrowRight, CalendarClock, ChevronDown, ShieldCheck } from 'lucide-react';
import type { EvaluationRecord, MemberRecord } from '../../types/zenyth';
import { resolveCombatPerson } from '../../lib/combat-logic';
import { CircularRankMark } from './CircularRankMark';

interface CombatEvaluationsSectionProps {
  evaluations: readonly EvaluationRecord[];
  members: readonly MemberRecord[];
  reducedMotion: boolean;
}

export function CombatEvaluationsSection({
  evaluations,
  members,
  reducedMotion,
}: CombatEvaluationsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    evaluations[0]?.id ?? null
  );

  return (
    <div data-testid="combat-evaluations-section" className="space-y-6">
      <div className="space-y-1">
        <h2
          data-testid="combat-evaluations-heading"
          className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
        >
          time to prove it.
        </h2>
        <p className="text-[14px] text-[var(--z-text-muted)]">
          official rank evaluations scheduled by authorized testers.
        </p>
      </div>

      {evaluations.length === 0 ? (
        <div
          data-testid="combat-evaluations-empty"
          className="z-capsule rounded-[28px] px-6 py-12 text-center space-y-1.5"
        >
          <p className="text-[15.5px] font-medium text-[var(--z-text-secondary)]">
            no evaluations scheduled right now.
          </p>
          <p className="text-[13px] text-[var(--z-text-muted)]">
            when an authorized rank tester assigns your next bracket evaluation, it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {evaluations.map((ev) => {
            const tester = resolveCombatPerson(ev.testerName, members);
            const isExpanded = expandedId === ev.id;
            const isCompleted = ev.status === 'Completed';

            return (
              <article
                key={ev.id}
                data-testid={`combat-eval-card-${ev.id}`}
                className="z-overview-surface rounded-[30px] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Current -> Target rank visual */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex items-center gap-2 shrink-0">
                      <CircularRankMark rank={ev.currentRank} size="sm" />
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
                      <CircularRankMark rank={ev.targetRank} size="sm" emphasized />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-[16px] font-semibold tracking-[-0.018em] text-[var(--z-text)] truncate">
                        Rank {ev.targetRank} Evaluation
                      </h3>
                      <p className="inline-flex items-center gap-1.5 text-[13px] text-[var(--z-text-secondary)] mt-0.5">
                        <CalendarClock className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" strokeWidth={1.8} aria-hidden="true" />
                        <span className="font-mono-tabular">{ev.scheduledAt}</span>
                      </p>
                    </div>
                  </div>

                  {/* Status + inspect toggle */}
                  <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full z-capsule-well text-[12px] font-medium ${
                        isCompleted
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[var(--z-text)]'
                      }`}
                    >
                      {!isCompleted && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[var(--z-accent)]"
                        />
                      )}
                      <span>{ev.status.toLowerCase()}</span>
                    </span>

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full z-capsule z-capsule-interactive text-[12px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none"
                    >
                      <span>{isExpanded ? 'hide' : 'details'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 ${
                          reducedMotion ? '' : 'transition-transform duration-200'
                        } ${isExpanded ? 'rotate-180' : ''}`}
                        strokeWidth={1.9}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                {/* Assigned Rank Tester strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center overflow-hidden shrink-0">
                      {tester.avatarUrl ? (
                        <img
                          src={tester.avatarUrl}
                          alt={tester.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] font-semibold text-[var(--z-text-secondary)]">
                          {tester.initials}
                        </span>
                      )}
                    </div>
                    <div className="text-[13px]">
                      <span className="text-[var(--z-text-muted)]">rank tester · </span>
                      <span className="font-medium text-[var(--z-text)]">{ev.testerName}</span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--z-text-muted)]">
                    <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
                    <span>authorized tester assignment</span>
                  </span>
                </div>

                {/* Expandable official evaluation notes */}
                <div
                  className={`grid ${
                    reducedMotion
                      ? ''
                      : 'transition-[grid-template-rows,opacity] duration-220 [transition-timing-function:var(--ease-out-expo)]'
                  } ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <div className="rounded-[22px] z-capsule-well px-4 py-3.5 text-[13.5px] leading-[1.6] text-[var(--z-text-secondary)]">
                      {ev.notes}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
