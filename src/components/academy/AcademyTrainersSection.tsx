import { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import type {
  MemberRecord,
  TrainerProfile,
  TrainingSession,
} from '../../types/zenyth';
import { resolveTrainerIdentity } from '../../lib/academy-logic';
import { CircularRankMark } from '../combat/CircularRankMark';

interface AcademyTrainersSectionProps {
  trainers: readonly TrainerProfile[];
  sessions: readonly TrainingSession[];
  members: readonly MemberRecord[];
  reducedMotion: boolean;
  onRequestWithTrainer: (trainerName: string) => void;
  onInspectMember: (memberId: string) => void;
}

export function AcademyTrainersSection({
  trainers,
  sessions,
  members,
  reducedMotion,
  onRequestWithTrainer,
  onInspectMember,
}: AcademyTrainersSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div data-testid="academy-trainers-section" className="space-y-6">
      <div className="space-y-1 px-1">
        <h2
          data-testid="academy-trainers-heading"
          className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
        >
          people who actually know what they&apos;re doing.
        </h2>
        <p className="text-[14px] text-[var(--z-text-muted)]">
          verified Zenyth trainers hosting workshops and 1-on-1 coaching.
        </p>
      </div>

      <div className="space-y-3.5">
        {trainers.map((tr) => {
          const identity = resolveTrainerIdentity(tr.name, trainers, members);
          const trainerSessions = sessions.filter(
            (s) => s.trainerName.toLowerCase() === tr.name.toLowerCase()
          );
          const isExpanded = expandedId === tr.id;
          const isAccepting = tr.availability === 'Accepting Requests';

          return (
            <article
              key={tr.id}
              data-testid={`academy-trainer-card-${tr.id}`}
              className={`rounded-[30px] overflow-hidden ${
                isExpanded ? 'z-overview-surface' : 'z-capsule z-capsule-interactive'
              }`}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setExpandedId(isExpanded ? null : tr.id)}
                className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {/* Prominent circular Discord-ready avatar */}
                  <div className="w-14 h-14 rounded-full z-capsule-well flex items-center justify-center overflow-hidden shrink-0">
                    {identity.avatarUrl ? (
                      <img
                        src={identity.avatarUrl}
                        alt={identity.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[15px] font-semibold text-[var(--z-text-secondary)]">
                        {identity.initials}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
                        {tr.name}
                      </h3>
                      <CircularRankMark rank={tr.rank} size="xs" />
                      <span className="hidden sm:inline-flex items-center gap-1 h-6 px-2.5 rounded-full z-capsule-well text-[11.5px] font-medium text-[var(--z-text-secondary)]">
                        <ShieldCheck className="w-3 h-3 text-[var(--z-text-muted)]" strokeWidth={1.85} aria-hidden="true" />
                        <span>verified trainer</span>
                      </span>
                    </div>

                    <p className="text-[13.5px] text-[var(--z-text-secondary)] truncate max-w-xl">
                      {tr.specialty}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full z-capsule-well text-[12px] font-medium ${
                      isAccepting
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[var(--z-text-muted)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full ${
                        isAccepting ? 'bg-emerald-500' : 'bg-[var(--z-text-muted)]'
                      }`}
                    />
                    <span>{tr.availability.toLowerCase()}</span>
                  </span>

                  <span className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)]">
                    <ChevronDown
                      className={`w-4 h-4 ${
                        reducedMotion ? '' : 'transition-transform duration-200'
                      } ${isExpanded ? 'rotate-180 text-[var(--z-text)]' : ''}`}
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>

              {/* Contextual expanded trainer detail surface */}
              <div
                className={`grid ${
                  reducedMotion
                    ? ''
                    : 'transition-[grid-template-rows,opacity] duration-240 [transition-timing-function:var(--ease-out-expo)]'
                } ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
              >
                <div className="overflow-hidden">
                  <div
                    data-testid={`academy-trainer-details-${tr.id}`}
                    className="px-4 pb-5 sm:px-5 sm:pb-6 pt-1 space-y-4"
                  >
                    <div className="rounded-[22px] z-capsule-well p-4 sm:p-5 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                        <span className="text-[var(--z-text-secondary)]">
                          <strong className="font-semibold text-[var(--z-text)]">
                            {tr.sessionsHosted}
                          </strong>{' '}
                          sessions hosted · {tr.availability.toLowerCase()}
                        </span>
                        <span className="text-[12px] text-[var(--z-text-muted)]">
                          {identity.verifiedRole}
                        </span>
                      </div>

                      {trainerSessions.length > 0 && (
                        <div className="space-y-2 pt-1">
                          <p className="text-[12px] font-medium text-[var(--z-text-muted)]">
                            upcoming sessions
                          </p>
                          {trainerSessions.map((ses) => (
                            <div
                              key={ses.id}
                              className="rounded-[18px] z-capsule px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px]"
                            >
                              <span className="font-medium text-[var(--z-text)]">
                                {ses.title}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--z-text-muted)]">
                                <Calendar className="w-3 h-3" strokeWidth={1.8} aria-hidden="true" />
                                <span>{ses.scheduledAt}</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5">
                      {identity.memberId && (
                        <button
                          type="button"
                          data-testid={`academy-trainer-profile-${tr.id}`}
                          onClick={() => onInspectMember(identity.memberId!)}
                          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
                        >
                          <span>view profile</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        data-testid={`academy-trainer-request-${tr.id}`}
                        onClick={() => onRequestWithTrainer(tr.name)}
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-semibold cursor-pointer select-none transition-transform active:scale-[0.97]"
                        style={{
                          backgroundColor: 'var(--z-dock-active-bg)',
                          color: 'var(--z-dock-active-fg)',
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                        <span>request training</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
