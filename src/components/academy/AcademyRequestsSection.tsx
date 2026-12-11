import { Check, Clock, Plus } from 'lucide-react';
import type {
  MemberRecord,
  TrainerProfile,
  TrainingRequest,
} from '../../types/zenyth';
import {
  EXISTING_TRAINER_FEEDBACK,
  formatAcademyDate,
  resolveTrainerIdentity,
} from '../../lib/academy-logic';
import { CircularRankMark } from '../combat/CircularRankMark';

interface AcademyRequestsSectionProps {
  requests: readonly TrainingRequest[];
  trainers: readonly TrainerProfile[];
  members: readonly MemberRecord[];
  onOpenRequest: () => void;
}

export function AcademyRequestsSection({
  requests,
  trainers,
  members,
  onOpenRequest,
}: AcademyRequestsSectionProps) {
  const feedbackTrainer = resolveTrainerIdentity(
    EXISTING_TRAINER_FEEDBACK.trainerName,
    trainers,
    members
  );

  return (
    <div data-testid="academy-requests-section" className="space-y-8">
      <div className="space-y-1 px-1">
        <h2
          data-testid="academy-requests-heading"
          className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
        >
          your requests.
        </h2>
        <p className="text-[14px] text-[var(--z-text-secondary)]">
          asking for help is character development btw.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Horizontal Request Capsules */}
        <div className="lg:col-span-7 space-y-3">
          {requests.length === 0 ? (
            <div className="z-capsule rounded-[28px] px-6 py-12 text-center space-y-4">
              <p className="text-[15px] font-medium text-[var(--z-text-secondary)]">
                no coaching requests yet.
              </p>
              <button
                type="button"
                onClick={onOpenRequest}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-semibold cursor-pointer select-none"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                }}
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>request training</span>
              </button>
            </div>
          ) : (
            requests.map((req) => {
              const trainer = resolveTrainerIdentity(
                req.preferredTrainer,
                trainers,
                members
              );
              const isAssigned = req.status === 'Assigned';
              const isCompleted = req.status === 'Completed';

              return (
                <article
                  key={req.id}
                  data-testid={`academy-request-capsule-${req.id}`}
                  className="z-capsule rounded-[26px] p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-full z-capsule-well flex items-center justify-center overflow-hidden shrink-0">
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

                      <div className="min-w-0">
                        <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[var(--z-text)] leading-snug">
                          {req.focusArea}
                        </h3>
                        <p className="text-[12.5px] text-[var(--z-text-muted)] mt-0.5">
                          trainer: {req.preferredTrainer} ·{' '}
                          <span className="font-mono-tabular">
                            {formatAcademyDate(req.submittedAt)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-full z-capsule-well text-[12px] font-medium shrink-0 ${
                        isAssigned || isCompleted
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[var(--z-text-secondary)]'
                      }`}
                    >
                      {isAssigned || isCompleted ? (
                        <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                      ) : (
                        <Clock className="w-3 h-3" strokeWidth={1.9} aria-hidden="true" />
                      )}
                      <span>{req.status.toLowerCase()}</span>
                    </span>
                  </div>

                  {req.notes && (
                    <p className="text-[13.5px] leading-[1.58] text-[var(--z-text-secondary)] pl-[54px]">
                      {req.notes}
                    </p>
                  )}
                </article>
              );
            })
          )}
        </div>

        {/* Preserved Recent Trainer Feedback Surface */}
        <aside className="lg:col-span-5 z-overview-surface rounded-[30px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-[var(--z-text-muted)]">
              recent trainer note
            </span>
            <span className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
              {formatAcademyDate(EXISTING_TRAINER_FEEDBACK.date)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full z-capsule-well flex items-center justify-center overflow-hidden shrink-0">
              {feedbackTrainer.avatarUrl ? (
                <img
                  src={feedbackTrainer.avatarUrl}
                  alt={feedbackTrainer.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[12px] font-semibold text-[var(--z-text-secondary)]">
                  {feedbackTrainer.initials}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14.5px] font-semibold text-[var(--z-text)]">
                {EXISTING_TRAINER_FEEDBACK.trainerName}
              </span>
              <CircularRankMark
                rank={EXISTING_TRAINER_FEEDBACK.trainerRank}
                size="xs"
              />
            </div>
          </div>

          <p className="text-[14px] leading-[1.65] text-[var(--z-text-secondary)]">
            {EXISTING_TRAINER_FEEDBACK.note}
          </p>
        </aside>
      </div>
    </div>
  );
}
