import { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import type { CombatMatch, MemberRecord } from '../../types/zenyth';
import { formatCombatDate, resolveCombatPerson } from '../../lib/combat-logic';
import { CircularRankMark } from './CircularRankMark';

interface CombatMatchesSectionProps {
  matches: readonly CombatMatch[];
  members: readonly MemberRecord[];
  reducedMotion: boolean;
}

export function CombatMatchesSection({
  matches,
  members,
  reducedMotion,
}: CombatMatchesSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div data-testid="combat-matches-section" className="space-y-6">
      <div className="space-y-1">
        <h2
          data-testid="combat-matches-heading"
          className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
        >
          the evidence.
        </h2>
        <p className="text-[14px] text-[var(--z-text-muted)]">
          verified official bouts on record.
        </p>
      </div>

      {matches.length === 0 ? (
        <div
          data-testid="combat-matches-empty"
          className="z-capsule rounded-[28px] px-6 py-12 text-center"
        >
          <p className="text-[15.5px] font-medium text-[var(--z-text-secondary)]">
            alr we gotta start somewhere.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => {
            const opponent = resolveCombatPerson(match.opponentName, members);
            const isWin = match.result === 'Win';
            const isExpanded = expandedId === match.id;

            return (
              <div
                key={match.id}
                data-testid={`combat-match-row-${match.id}`}
                className={`rounded-[26px] overflow-hidden ${
                  isExpanded ? 'z-capsule-active' : 'z-capsule z-capsule-interactive'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : match.id)}
                  className="w-full text-left px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Opponent Discord-ready circular avatar */}
                    <div className="w-10 h-10 rounded-full z-capsule-well flex items-center justify-center shrink-0 overflow-hidden">
                      {opponent.avatarUrl ? (
                        <img
                          src={opponent.avatarUrl}
                          alt={opponent.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[12px] font-semibold tracking-[0.02em] text-[var(--z-text-secondary)]">
                          {opponent.initials}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-semibold tracking-[-0.014em] text-[var(--z-text)] truncate">
                          vs {match.opponentName}
                        </span>
                        <CircularRankMark rank={match.opponentRank} size="xs" />
                      </div>
                      <p className="text-[12.5px] text-[var(--z-text-muted)] mt-0.5 truncate">
                        {match.mode} · {formatCombatDate(match.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`inline-flex items-center gap-2 h-8 px-3 rounded-full z-capsule-well font-mono-tabular text-[13px] font-semibold ${
                        isWin
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-[var(--z-text-muted)]'
                      }`}
                    >
                      <span className="lowercase font-sans text-[12px] font-medium">
                        {match.result.toLowerCase()}
                      </span>
                      <span aria-hidden="true" className="opacity-40">
                        ·
                      </span>
                      <span>{match.score}</span>
                    </span>

                    <ChevronDown
                      className={`w-4 h-4 text-[var(--z-text-muted)] ${
                        reducedMotion ? '' : 'transition-transform duration-200'
                      } ${isExpanded ? 'rotate-180 text-[var(--z-text)]' : ''}`}
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {/* Expandable verified match details */}
                <div
                  className={`grid ${
                    reducedMotion
                      ? ''
                      : 'transition-[grid-template-rows,opacity] duration-220 [transition-timing-function:var(--ease-out-expo)]'
                  } ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <div
                      data-testid={`combat-match-details-${match.id}`}
                      className="px-4 pb-4 sm:px-5 sm:pb-4.5 pt-0.5"
                    >
                      <div className="rounded-[20px] z-capsule-well px-4 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12.5px]">
                        <div>
                          <p className="text-[var(--z-text-muted)]">format</p>
                          <p className="font-medium text-[var(--z-text)] mt-0.5">
                            {match.mode}
                          </p>
                        </div>
                        <div>
                          <p className="text-[var(--z-text-muted)]">recorded date</p>
                          <p className="font-mono-tabular font-medium text-[var(--z-text)] mt-0.5">
                            {formatCombatDate(match.date, true)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[var(--z-text-muted)]">verified by</p>
                          <p className="inline-flex items-center gap-1.5 font-medium text-[var(--z-text)] mt-0.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.85} aria-hidden="true" />
                            <span>{match.verifiedBy}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
