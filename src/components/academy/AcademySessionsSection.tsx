import { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Lock,
  Shield,
  Users,
} from 'lucide-react';
import type {
  CombatRank,
  MemberRecord,
  TrainerProfile,
  TrainingSession,
} from '../../types/zenyth';
import {
  evaluateSessionEligibility,
  partitionAcademySessions,
  resolveTrainerIdentity,
} from '../../lib/academy-logic';
import { CircularRankMark } from '../combat/CircularRankMark';
import { AnimatedSeatCount } from './AnimatedSeatCount';

interface AcademySessionsSectionProps {
  sessions: readonly TrainingSession[];
  trainers: readonly TrainerProfile[];
  members: readonly MemberRecord[];
  currentRank: CombatRank;
  reducedMotion: boolean;
  onToggleEnrollment: (sessionId: string) => void;
}

export function AcademySessionsSection({
  sessions,
  trainers,
  members,
  currentRank,
  reducedMotion,
  onToggleEnrollment,
}: AcademySessionsSectionProps) {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [justBookedId, setJustBookedId] = useState<string | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const { bookedFeatured, moreSessions } = partitionAcademySessions(sessions);

  const handleReserve = (session: TrainingSession) => {
    const eligibility = evaluateSessionEligibility(session, currentRank);
    if (!eligibility.eligible || session.enrolled) return;
    setConfirmCancelId(null);
    setJustBookedId(session.id);
    onToggleEnrollment(session.id);
  };

  const handleConfirmCancel = (sessionId: string) => {
    setConfirmCancelId(null);
    if (justBookedId === sessionId) setJustBookedId(null);
    onToggleEnrollment(sessionId);
  };

  if (sessions.length === 0) {
    return (
      <div
        data-testid="academy-sessions-empty"
        className="z-capsule rounded-[30px] px-6 py-14 text-center"
      >
        <p className="text-[16px] font-medium text-[var(--z-text-secondary)]">
          even the trainers have lives apparently.
        </p>
      </div>
    );
  }

  return (
    <div data-testid="academy-sessions-section" className="space-y-9">
      {/* Prominent Featured Reservation ("you're booked.") */}
      {bookedFeatured && (() => {
        const trainer = resolveTrainerIdentity(
          bookedFeatured.trainerName,
          trainers,
          members
        );
        const confirmingCancel = confirmCancelId === bookedFeatured.id;
        const showBookedNote = justBookedId === bookedFeatured.id;

        return (
          <section aria-label="Upcoming reserved training" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
              <h2
                data-testid="academy-booked-heading"
                className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
              >
                you&apos;re booked.
              </h2>
              {showBookedNote && (
                <span
                  data-testid="academy-booked-confirmation"
                  className="text-[13.5px] font-medium text-[var(--z-text-secondary)]"
                >
                  alr now actually show up.
                </span>
              )}
            </div>

            <article
              data-testid={`academy-featured-session-${bookedFeatured.id}`}
              className="z-overview-surface rounded-[34px] p-6 sm:p-8 space-y-6"
            >
              {/* Top row: Trainer Discord-ready avatar + name + rank + reserved pill */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-full z-capsule-well flex items-center justify-center overflow-hidden shrink-0">
                    {trainer.avatarUrl ? (
                      <img
                        src={trainer.avatarUrl}
                        alt={trainer.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[13px] font-semibold text-[var(--z-text-secondary)]">
                        {trainer.initials}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[15.5px] font-semibold text-[var(--z-text)] truncate">
                        {trainer.name}
                      </span>
                      <CircularRankMark rank={bookedFeatured.trainerRank} size="xs" />
                    </div>
                    <p className="text-[12.5px] text-[var(--z-text-muted)]">
                      {trainer.verifiedRole.toLowerCase()}
                    </p>
                  </div>
                </div>

                <span
                  data-testid={`academy-session-status-${bookedFeatured.id}`}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text)]"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} aria-hidden="true" />
                  <span>reserved</span>
                </span>
              </div>

              {/* Actual trainer-authored session title + concise focus */}
              <div className="space-y-1.5 max-w-2xl">
                <h3 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.026em] leading-[1.2] text-[var(--z-text)] text-balance">
                  {bookedFeatured.title}
                </h3>
                <p className="text-[15px] leading-[1.6] text-[var(--z-text-secondary)]">
                  {bookedFeatured.focus}
                </p>
              </div>

              {/* Compact metadata pills (no separate admin rows) */}
              <div className="flex flex-wrap items-center gap-2.5 text-[12.5px] text-[var(--z-text-secondary)]">
                <span className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well">
                  <Calendar className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.8} aria-hidden="true" />
                  <span>{bookedFeatured.scheduledAt}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well font-mono-tabular">
                  <Clock className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.8} aria-hidden="true" />
                  <span>{bookedFeatured.durationMinutes} min</span>
                </span>
                <span className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well">
                  <Shield className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.8} aria-hidden="true" />
                  <span>ranks {bookedFeatured.recommendedRanks}</span>
                </span>
                <span
                  data-testid={`academy-seat-count-${bookedFeatured.id}`}
                  className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well"
                >
                  <Users className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.8} aria-hidden="true" />
                  <AnimatedSeatCount
                    seatsTaken={bookedFeatured.seatsTaken}
                    seatLimit={bookedFeatured.seatLimit}
                    reducedMotion={reducedMotion}
                  />
                </span>
              </div>

              {/* Bottom action row with deliberate two-step cancel confirmation */}
              <div className="pt-4 border-t border-[var(--z-border-subtle)] flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-[var(--z-text-muted)]">
                  {showBookedNote
                    ? 'seat locked in. we’ll ping u in discord before start.'
                    : 'your seat is confirmed for this session.'}
                </p>

                {confirmingCancel ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-testid={`academy-keep-seat-${bookedFeatured.id}`}
                      onClick={() => setConfirmCancelId(null)}
                      className="h-9 px-3.5 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
                    >
                      keep seat
                    </button>
                    <button
                      type="button"
                      data-testid={`academy-confirm-cancel-${bookedFeatured.id}`}
                      onClick={() => handleConfirmCancel(bookedFeatured.id)}
                      className="h-9 px-4 rounded-full z-capsule-active text-[13px] font-semibold text-[#C1121F] dark:text-[#FF7882] cursor-pointer select-none"
                    >
                      confirm cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid={`academy-cancel-btn-${bookedFeatured.id}`}
                    onClick={() => setConfirmCancelId(bookedFeatured.id)}
                    className="h-9 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none"
                  >
                    cancel reservation
                  </button>
                )}
              </div>
            </article>
          </section>
        );
      })()}

      {/* Remaining Sessions ("more sessions.") */}
      <section aria-label="More Academy sessions" className="space-y-4">
        <div className="flex items-baseline justify-between gap-2 px-1">
          <h2
            data-testid="academy-more-sessions-heading"
            className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
          >
            {bookedFeatured ? 'more sessions.' : 'upcoming sessions.'}
          </h2>
          <span className="font-mono-tabular text-[12.5px] text-[var(--z-text-muted)]">
            {moreSessions.length} available to browse
          </span>
        </div>

        {moreSessions.length === 0 ? (
          <div className="z-capsule rounded-[28px] px-6 py-10 text-center">
            <p className="text-[15px] font-medium text-[var(--z-text-secondary)]">
              even the trainers have lives apparently.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {moreSessions.map((ses) => {
              const trainer = resolveTrainerIdentity(ses.trainerName, trainers, members);
              const eligibility = evaluateSessionEligibility(ses, currentRank);
              const isExpanded = expandedSessionId === ses.id;
              const confirmingCancel = confirmCancelId === ses.id;

              return (
                <div
                  key={ses.id}
                  data-testid={`academy-session-row-${ses.id}`}
                  className={`rounded-[28px] overflow-hidden ${
                    isExpanded ? 'z-capsule-active' : 'z-capsule'
                  }`}
                >
                  <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Trainer avatar + session title + compact pills */}
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedSessionId(isExpanded ? null : ses.id)
                      }
                      className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer select-none"
                    >
                      <div className="w-11 h-11 rounded-full z-capsule-well flex items-center justify-center overflow-hidden shrink-0 mt-0.5 sm:mt-0">
                        {trainer.avatarUrl ? (
                          <img
                            src={trainer.avatarUrl}
                            alt={trainer.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[12px] font-semibold text-[var(--z-text-secondary)]">
                            {trainer.initials}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[15.5px] font-semibold tracking-[-0.016em] text-[var(--z-text)] leading-snug">
                            {ses.title}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[var(--z-text-muted)]">
                          <span className="inline-flex items-center gap-1.5 text-[var(--z-text-secondary)] font-medium">
                            <span>{trainer.name}</span>
                            <span className="font-mono-tabular text-[11px] opacity-75">
                              rank {ses.trainerRank}
                            </span>
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span>{ses.scheduledAt}</span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span className="font-mono-tabular">
                            {ses.durationMinutes} min
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span>ranks {ses.recommendedRanks}</span>
                        </div>
                      </div>
                    </button>

                    {/* Right: Seat count pill + booking action pill + details chevron */}
                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 shrink-0 pl-[58px] lg:pl-0">
                      <span
                        data-testid={`academy-seat-count-${ses.id}`}
                        className="inline-flex items-center h-8 px-3 rounded-full z-capsule-well text-[12px] text-[var(--z-text-secondary)]"
                      >
                        <AnimatedSeatCount
                          seatsTaken={ses.seatsTaken}
                          seatLimit={ses.seatLimit}
                          reducedMotion={reducedMotion}
                        />
                      </span>

                      {eligibility.state === 'available' && (
                        <button
                          type="button"
                          data-testid={`academy-reserve-btn-${ses.id}`}
                          onClick={() => handleReserve(ses)}
                          className="h-9 px-4 rounded-full text-[13px] font-semibold cursor-pointer select-none transition-transform duration-150 active:scale-[0.97]"
                          style={{
                            backgroundColor: 'var(--z-dock-active-bg)',
                            color: 'var(--z-dock-active-fg)',
                          }}
                        >
                          reserve
                        </button>
                      )}

                      {eligibility.state === 'reserved' &&
                        (confirmingCancel ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="h-9 px-3 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text)] cursor-pointer"
                            >
                              keep
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmCancel(ses.id)}
                              className="h-9 px-3.5 rounded-full z-capsule-active text-[12.5px] font-semibold text-[#C1121F] dark:text-[#FF7882] cursor-pointer"
                            >
                              confirm cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(ses.id)}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule-well text-[13px] font-medium text-[var(--z-text)] hover:opacity-85 cursor-pointer select-none"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.2} />
                            <span>reserved</span>
                          </button>
                        ))}

                      {eligibility.state === 'full' && (
                        <button
                          type="button"
                          disabled
                          data-testid={`academy-full-btn-${ses.id}`}
                          title="apparently everyone has a skill issue."
                          className="h-9 px-4 rounded-full z-capsule-well text-[13px] font-medium text-[var(--z-text-muted)] opacity-75 cursor-not-allowed select-none"
                        >
                          full
                        </button>
                      )}

                      {eligibility.state === 'ineligible' && (
                        <button
                          type="button"
                          disabled
                          data-testid={`academy-ineligible-btn-${ses.id}`}
                          title={`Open to ranks ${ses.recommendedRanks}`}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text-muted)] opacity-75 cursor-not-allowed select-none"
                        >
                          <Lock className="w-3 h-3" strokeWidth={1.9} aria-hidden="true" />
                          <span>ranks {ses.recommendedRanks}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        aria-label="Toggle session details"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedSessionId(isExpanded ? null : ses.id)
                        }
                        className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
                      >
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

                  {/* Subtle helper note for full or rank-gated sessions + expandable focus */}
                  <div
                    className={`grid ${
                      reducedMotion
                        ? ''
                        : 'transition-[grid-template-rows,opacity] duration-220 [transition-timing-function:var(--ease-out-expo)]'
                    } ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0.5">
                        <div className="rounded-[20px] z-capsule-well px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13.5px]">
                          <p className="text-[var(--z-text-secondary)]">
                            {ses.focus}
                          </p>
                          {eligibility.helperCopy && (
                            <span className="text-[12.5px] text-[var(--z-text-muted)] shrink-0">
                              {eligibility.helperCopy}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
