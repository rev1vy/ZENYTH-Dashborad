import { useState } from 'react';
import { Check, ChevronDown, Swords, X } from 'lucide-react';
import type { CombatChallenge, MemberRecord } from '../../types/zenyth';
import { formatCombatDate, resolveCombatPerson } from '../../lib/combat-logic';

interface ActiveChallengeBannerProps {
  challenge: CombatChallenge;
  members: readonly MemberRecord[];
  reducedMotion: boolean;
  onRespond: (challengeId: string, accept: boolean) => void;
}

export function ActiveChallengeBanner({
  challenge,
  members,
  reducedMotion,
  onRespond,
}: ActiveChallengeBannerProps) {
  const [expanded, setExpanded] = useState(false);
  const challenger = resolveCombatPerson(challenge.challengerName, members);

  return (
    <section
      aria-label="Active incoming challenge"
      data-testid="combat-active-challenge-banner"
      className="z-capsule rounded-[30px] overflow-hidden"
    >
      <button
        type="button"
        data-testid="combat-active-challenge-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full text-left px-5 py-4 sm:px-6 sm:py-4.5 flex items-center justify-between gap-4 cursor-pointer select-none hover:opacity-95 transition-opacity"
      >
        <div className="flex items-center gap-4 min-w-0">
          {/* Circular leading icon or challenger avatar */}
          <div className="relative w-11 h-11 rounded-full z-capsule-well flex items-center justify-center shrink-0 overflow-hidden text-[var(--z-text)]">
            {challenger.avatarUrl ? (
              <img
                src={challenger.avatarUrl}
                alt={challenger.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <Swords className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span
              aria-hidden="true"
              className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--z-accent)] ring-2 ring-[var(--z-surface)]"
            />
          </div>

          <div className="min-w-0">
            <p
              data-testid="combat-active-challenge-title"
              className="text-[16px] font-semibold tracking-[-0.016em] text-[var(--z-text)] truncate"
            >
              {challenge.challengerName} challenged u.
            </p>
            <p className="text-[13.5px] text-[var(--z-text-secondary)] truncate mt-0.5">
              apparently someone&apos;s feeling confident.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline-flex items-center h-8 px-3 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text-secondary)]">
            {challenge.format} · rank {challenge.targetRank}
          </span>
          <span className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule-well text-[13px] font-medium text-[var(--z-text)]">
            <span>{expanded ? 'close' : 'review'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[var(--z-text-muted)] ${
                reducedMotion ? '' : 'transition-transform duration-200'
              } ${expanded ? 'rotate-180' : ''}`}
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </span>
        </div>
      </button>

      {/* Coordinated inline expansion for challenge inspection & explicit response */}
      <div
        className={`grid ${
          reducedMotion ? '' : 'transition-[grid-template-rows,opacity] duration-250 [transition-timing-function:var(--ease-out-expo)]'
        } ${expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div
            data-testid="combat-active-challenge-details"
            className="px-5 pb-5 sm:px-6 sm:pb-5 pt-1"
          >
            <div className="rounded-[22px] z-capsule-well p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 text-[13px]">
                <p className="font-medium text-[var(--z-text)]">
                  {challenge.challengerName} vs {challenge.targetName} · {challenge.format}
                </p>
                <p className="text-[var(--z-text-muted)]">
                  Target standing: Rank {challenge.targetRank} · Issued{' '}
                  {formatCombatDate(challenge.createdAt, true)}
                </p>
                <p className="text-[12px] text-[var(--z-text-muted)] pt-0.5">
                  Match scheduling and verification sync through Discord once accepted.
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  data-testid="combat-banner-accept-btn"
                  onClick={() => onRespond(challenge.id, true)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-semibold cursor-pointer select-none transition-transform active:scale-[0.97]"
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
                  data-testid="combat-banner-decline-btn"
                  onClick={() => onRespond(challenge.id, false)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                  <span>decline</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
