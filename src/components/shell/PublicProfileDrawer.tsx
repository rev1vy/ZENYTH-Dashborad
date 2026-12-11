import { useState } from 'react';
import { Swords, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { sanitizePublicMember } from '../../lib/zenyth-logic';
import { DigitalMemberCard } from '../ui/DigitalMemberCard';
import { OriginModalSurface } from '../ui/OriginModalSurface';
import { Button, Select } from '../ui/Primitives';
import type { CombatChallenge } from '../../types/zenyth';

export function PublicProfileDrawer() {
  const {
    inspectedMemberId,
    inspectMember,
    members,
    currentMember,
    reducedMotion,
    issueChallenge,
  } = usePlatform();
  const [format, setFormat] = useState<CombatChallenge['format']>('Best of 3');

  const rawMember = inspectedMemberId
    ? members.find((m) => m.id === inspectedMemberId) ?? null
    : null;

  // Strictly sanitize before rendering public profile
  const member = rawMember ? sanitizePublicMember(rawMember) : null;
  const isSelf = member ? member.id === currentMember.id : false;

  return (
    <OriginModalSurface
      open={Boolean(member)}
      onClose={() => inspectMember(null)}
      reducedMotion={reducedMotion}
      variant="drawer-right"
      zIndexClass="z-[75]"
      containerClassName="fixed inset-0 z-[75] flex justify-end p-2.5 sm:p-3.5"
      backdropClassName="bg-black/58 backdrop-blur-[6px]"
      surfaceClassName="w-full max-w-md h-full rounded-[24px] z-material-floating flex flex-col overflow-hidden"
      testId="public-profile-drawer"
      ariaLabel={member ? `Public profile for ${member.displayName}` : 'Public member profile'}
    >
      {member && (
        <>
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--z-border)]">
            <div>
              <h2 className="text-sm font-semibold text-[var(--z-text)]">Member Profile</h2>
              <p className="text-xs text-[var(--z-text-muted)]">
                Public competitive record · Demo Fixture
              </p>
            </div>
            <button
              type="button"
              data-testid="public-profile-drawer-close"
              onClick={() => inspectMember(null)}
              aria-label="Close member profile"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] hover:bg-[var(--z-surface-elevated)] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <DigitalMemberCard member={member} compact />

            {/* Competitive Snapshot */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="rounded-[14px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-3.5">
                <p className="text-[11px] text-[var(--z-text-muted)]">Leaderboard</p>
                <p className="font-mono-tabular text-lg font-semibold text-[var(--z-text)] mt-1">
                  #{member.leaderboardPosition}
                </p>
              </div>
              <div className="rounded-[14px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-3.5">
                <p className="text-[11px] text-[var(--z-text-muted)]">Matches</p>
                <p className="font-mono-tabular text-lg font-semibold text-[var(--z-text)] mt-1">
                  {member.matchesPlayed}
                </p>
              </div>
              <div className="rounded-[14px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-3.5">
                <p className="text-[11px] text-[var(--z-text-muted)]">Win Rate</p>
                <p className="font-mono-tabular text-lg font-semibold text-[var(--z-text)] mt-1">
                  {member.combatRank === 'X' ? '—' : `${member.winRate.toFixed(1)}%`}
                </p>
              </div>
            </div>

            {member.combatRank === 'X' && (
              <div className="rounded-[14px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] p-4">
                <p className="text-xs font-semibold text-[var(--z-text)]">
                  Rank X Visibility Notice
                </p>
                <p className="text-xs text-[var(--z-text-muted)] mt-1 leading-relaxed">
                  Detailed rank evaluation metrics and historical bout parameters for Rank X holders are not publicly disclosed.
                </p>
              </div>
            )}

            {/* Achievements */}
            <div>
              <h3 className="text-xs font-semibold text-[var(--z-text)] mb-2.5">
                Public Distinctions
              </h3>
              {member.achievements.length === 0 ? (
                <p className="text-xs text-[var(--z-text-muted)] rounded-[14px] border border-dashed border-[var(--z-border)] p-4">
                  No public distinctions displayed for this member record.
                </p>
              ) : (
                <div className="divide-y divide-[var(--z-border)] rounded-[14px] border border-[var(--z-border)] bg-[var(--z-surface-elevated)]/40">
                  {member.achievements.map((ach) => (
                    <div key={ach.id} className="p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--z-text)]">{ach.title}</p>
                        <span className="font-mono-tabular text-[11px] text-[var(--z-text-muted)]">
                          {ach.awardedAt}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--z-text-muted)] mt-1 leading-relaxed">
                        {ach.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Challenge Action */}
            {!isSelf && (
              <div className="pt-3 border-t border-[var(--z-border)] space-y-3">
                <h3 className="text-xs font-semibold text-[var(--z-text)]">
                  Initiate Competitive Challenge
                </h3>
                <div className="flex items-center gap-2">
                  <Select
                    aria-label="Challenge match format"
                    value={format}
                    onChange={(e) => setFormat(e.target.value as CombatChallenge['format'])}
                    className="flex-1"
                  >
                    <option value="Best of 3">Best of 3</option>
                    <option value="Best of 5">Best of 5</option>
                    <option value="Rank Verification">Rank Verification</option>
                  </Select>
                  <Button
                    variant="primary"
                    pill
                    onClick={() => {
                      issueChallenge(member.id, format);
                      inspectMember(null);
                    }}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Challenge
                  </Button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </OriginModalSurface>
  );
}
