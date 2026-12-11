import { ArrowUpRight, GraduationCap, ShieldCheck } from 'lucide-react';
import type { MemberRecord, RouteId, TrainingSession } from '../../types/zenyth';
import {
  DEMO_RANK_HISTORY,
  formatCombatDate,
  resolveCombatPerson,
} from '../../lib/combat-logic';
import { CircularRankMark } from './CircularRankMark';

interface CombatHistorySectionProps {
  enrolledTraining: readonly TrainingSession[];
  members: readonly MemberRecord[];
  onNavigate: (route: RouteId) => void;
}

export function CombatHistorySection({
  enrolledTraining,
  members,
  onNavigate,
}: CombatHistorySectionProps) {
  const nextSession = enrolledTraining[0] ?? null;
  const nextTrainer = nextSession
    ? resolveCombatPerson(nextSession.trainerName, members)
    : null;

  return (
    <div data-testid="combat-history-section" className="space-y-8">
      <div className="space-y-1">
        <h2
          data-testid="combat-history-heading"
          className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
        >
          look how far you&apos;ve come.
        </h2>
        <p className="text-[14px] text-[var(--z-text-muted)]">
          official rank promotions on record.
        </p>
      </div>

      {/* Clean unboxed vertical timeline (no heavy enclosing cards or cluttered dividers) */}
      <ol className="relative space-y-6 pl-1" aria-label="Rank progression history">
        {DEMO_RANK_HISTORY.map((entry, idx) => {
          const isLatest = idx === 0;
          const isLast = idx === DEMO_RANK_HISTORY.length - 1;
          return (
            <li
              key={entry.id}
              data-testid={`combat-history-entry-${entry.rank}`}
              className="relative flex items-start gap-4 sm:gap-5"
            >
              {/* Subtle connecting vertical rail */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute left-[21px] top-12 bottom-[-24px] w-px bg-[var(--z-border)]"
                />
              )}

              <div className="relative z-10 pt-0.5">
                <CircularRankMark rank={entry.rank} size="md" emphasized={isLatest} />
              </div>

              <div className="min-w-0 flex-1 pt-0.5 pb-1 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[16px] font-semibold tracking-[-0.016em] text-[var(--z-text)]">
                      {entry.title}
                    </p>
                    {entry.verifiedBy && (
                      <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full z-capsule-well text-[11.5px] font-medium text-[var(--z-text-secondary)]">
                        <ShieldCheck className="w-3 h-3 text-[var(--z-text-muted)]" strokeWidth={1.85} aria-hidden="true" />
                        <span>verified · {entry.verifiedBy}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[14px] leading-[1.55] text-[var(--z-text-secondary)]">
                    {entry.detail}
                  </p>
                </div>

                <span className="font-mono-tabular text-[12.5px] text-[var(--z-text-muted)] shrink-0">
                  {formatCombatDate(entry.date, true)}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Compact Actionable Academy Capsule (replaces heavy Training Alignment card) */}
      <div className="pt-2">
        {nextSession ? (
          <button
            type="button"
            data-testid="combat-academy-capsule"
            onClick={() => onNavigate('academy')}
            className="w-full text-left z-capsule z-capsule-interactive rounded-[28px] px-5 py-4 flex items-center justify-between gap-4 cursor-pointer select-none"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full z-capsule-well flex items-center justify-center shrink-0 overflow-hidden text-[var(--z-text-secondary)]">
                {nextTrainer?.avatarUrl ? (
                  <img
                    src={nextTrainer.avatarUrl}
                    alt={nextTrainer.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <GraduationCap className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-[12px] text-[var(--z-text-muted)]">
                  next academy session · {nextSession.scheduledAt}
                </p>
                <p className="text-[14.5px] font-semibold tracking-[-0.012em] text-[var(--z-text)] truncate mt-0.5">
                  {nextSession.title}
                </p>
                <p className="text-[12.5px] text-[var(--z-text-secondary)] truncate">
                  trainer {nextSession.trainerName} · rank {nextSession.trainerRank}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text)] shrink-0">
              <span>academy</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
            </span>
          </button>
        ) : (
          <button
            type="button"
            data-testid="combat-academy-capsule"
            onClick={() => onNavigate('academy')}
            className="w-full text-left z-capsule z-capsule-interactive rounded-[28px] px-5 py-3.5 flex items-center justify-between gap-4 cursor-pointer select-none"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
                <GraduationCap className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[14px] text-[var(--z-text-secondary)] truncate">
                no academy sessions scheduled yet.
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text)] shrink-0">
              <span>open academy</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
