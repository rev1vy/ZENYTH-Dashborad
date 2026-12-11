import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, X } from 'lucide-react';
import type { CombatChallenge, MemberRecord, RouteId } from '../../types/zenyth';
import {
  classifyChallenges,
  formatCombatDate,
  resolveCombatPerson,
} from '../../lib/combat-logic';
import { CircularRankMark } from './CircularRankMark';

interface CombatChallengesSectionProps {
  challenges: readonly CombatChallenge[];
  currentMemberName: string;
  members: readonly MemberRecord[];
  reducedMotion: boolean;
  onRespond: (challengeId: string, accept: boolean) => void;
  onNavigate: (route: RouteId) => void;
}

type ChallengeGroup = {
  id: 'incoming' | 'outgoing' | 'scheduled' | 'completed';
  label: string;
  items: CombatChallenge[];
};

export function CombatChallengesSection({
  challenges,
  currentMemberName,
  members,
  reducedMotion,
  onRespond,
  onNavigate,
}: CombatChallengesSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const classified = classifyChallenges(challenges, currentMemberName);

  const allGroups: ChallengeGroup[] = [
    { id: 'incoming', label: 'incoming', items: classified.incomingOpen },
    { id: 'outgoing', label: 'outgoing', items: classified.outgoingOpen },
    { id: 'scheduled', label: 'scheduled', items: classified.scheduled },
    { id: 'completed', label: 'completed', items: classified.completed },
  ];
  const groups = allGroups.filter((g) => g.items.length > 0);

  return (
    <div data-testid="combat-challenges-section" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2
            data-testid="combat-challenges-heading"
            className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
          >
            settle it in a duel.
          </h2>
          <p className="text-[14px] text-[var(--z-text-muted)]">
            direct matches issued across the competitive ladder.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('rankings')}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
        >
          <span>challenge from rankings</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>

      {challenges.length === 0 ? (
        <div
          data-testid="combat-challenges-empty"
          className="z-capsule rounded-[28px] px-6 py-12 text-center space-y-4"
        >
          <p className="text-[15.5px] font-medium text-[var(--z-text-secondary)]">
            apparently nobody wants the smoke.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('rankings')}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule-active text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
          >
            <span>browse rankings</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <div key={group.id} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <span className="text-[12.5px] font-medium text-[var(--z-text-muted)]">
                  {group.label}
                </span>
                <span className="font-mono-tabular text-[11.5px] text-[var(--z-text-muted)] opacity-75">
                  {group.items.length}
                </span>
              </div>

              <div className="space-y-3">
                {group.items.map((ch) => {
                  const isIncomingOpen = group.id === 'incoming';
                  const opponentName =
                    ch.challengerName.toLowerCase() === currentMemberName.toLowerCase()
                      ? ch.targetName
                      : ch.challengerName;
                  const opponent = resolveCombatPerson(opponentName, members);
                  const isExpanded = expandedId === ch.id;

                  return (
                    <div
                      key={ch.id}
                      data-testid={`combat-challenge-card-${ch.id}`}
                      className={`rounded-[28px] overflow-hidden ${
                        isExpanded ? 'z-capsule-active' : 'z-capsule'
                      }`}
                    >
                      <div className="px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedId(isExpanded ? null : ch.id)}
                          className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer select-none"
                        >
                          <div className="w-10 h-10 rounded-full z-capsule-well flex items-center justify-center shrink-0 overflow-hidden">
                            {opponent.avatarUrl ? (
                              <img
                                src={opponent.avatarUrl}
                                alt={opponent.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-[12px] font-semibold text-[var(--z-text-secondary)]">
                                {opponent.initials}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--z-text)] truncate">
                                {ch.challengerName} vs {ch.targetName}
                              </p>
                              <CircularRankMark rank={ch.targetRank} size="xs" />
                            </div>
                            <p className="text-[12.5px] text-[var(--z-text-muted)] mt-0.5">
                              {ch.format} · issued {formatCombatDate(ch.createdAt)}
                            </p>
                          </div>
                        </button>

                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          {isIncomingOpen ? (
                            <>
                              <button
                                type="button"
                                data-testid={`combat-challenge-accept-${ch.id}`}
                                onClick={() => onRespond(ch.id, true)}
                                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[13px] font-semibold cursor-pointer select-none transition-transform active:scale-[0.97]"
                                style={{
                                  backgroundColor: 'var(--z-dock-active-bg)',
                                  color: 'var(--z-dock-active-fg)',
                                }}
                              >
                                <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                                <span>accept</span>
                              </button>
                              <button
                                type="button"
                                data-testid={`combat-challenge-decline-${ch.id}`}
                                onClick={() => onRespond(ch.id, false)}
                                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none"
                              >
                                <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                                <span>decline</span>
                              </button>
                            </>
                          ) : (
                            <span
                              className={`inline-flex items-center h-8 px-3 rounded-full z-capsule-well text-[12px] font-medium ${
                                ch.status === 'Accepted'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-[var(--z-text-muted)]'
                              }`}
                            >
                              {ch.status === 'Accepted' ? 'scheduled' : ch.status.toLowerCase()}
                            </span>
                          )}

                          <button
                            type="button"
                            aria-label="Toggle challenge details"
                            aria-expanded={isExpanded}
                            onClick={() => setExpandedId(isExpanded ? null : ch.id)}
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

                      <div
                        className={`grid ${
                          reducedMotion
                            ? ''
                            : 'transition-[grid-template-rows,opacity] duration-220 [transition-timing-function:var(--ease-out-expo)]'
                        } ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                      >
                        <div className="overflow-hidden">
                          <div className="px-4 pb-4 sm:px-5 sm:pb-4.5 pt-0.5">
                            <div className="rounded-[20px] z-capsule-well px-4 py-3 text-[12.5px] text-[var(--z-text-secondary)] flex flex-wrap items-center justify-between gap-2">
                              <span>
                                Format: <strong className="font-medium text-[var(--z-text)]">{ch.format}</strong> · Target Rank{' '}
                                <strong className="font-medium text-[var(--z-text)]">{ch.targetRank}</strong>
                              </span>
                              <span className="text-[var(--z-text-muted)]">
                                Match coordination syncs with Discord once connected.
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
