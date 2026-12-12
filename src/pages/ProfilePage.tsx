import { Award, CheckCircle2, Link2, ShieldCheck, Swords } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DigitalMemberCard } from '../components/ui/DigitalMemberCard';
import { Button, PageHeader, StatusText, Surface } from '../components/ui/Primitives';
import { RankEmblem } from '../components/ui/RankEmblem';
import { MemberPresenceSummary } from '../components/identity';

export function ProfilePage() {
  const { currentMember, matches, navigate, openAuth, getMemberIdentity } = usePlatform();
  const externalIdentity = getMemberIdentity(currentMember.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="Your digital Zenyth credential, verified account links, earned distinctions, and recent competitive standing."
        action={
          <Button variant="secondary" size="sm" pill onClick={() => openAuth('onboarding')}>
            <Link2 className="w-3.5 h-3.5" />
            Manage Linked Accounts
          </Button>
        }
      />

      {/* Digital Member Card Hero + Linked Identities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6">
          <DigitalMemberCard member={currentMember} />
        </div>

        <Surface padding="lg" className="lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[var(--z-text)]">
                Connected Identities & Standing
              </h2>
              <p className="text-xs text-[var(--z-text-muted)] mt-0.5">
                Only authorized public identity metadata appears on your member credential.
              </p>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#C1121F] shrink-0" aria-hidden="true" />
          </div>

          <div className="divide-y divide-[var(--z-border)] text-xs">
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[var(--z-text)]">Discord Identity</p>
                <p className="font-mono-tabular text-[var(--z-text-muted)] mt-0.5">
                  {currentMember.discordHandle}
                </p>
              </div>
              <StatusText tone="positive">Linked (Demo)</StatusText>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[var(--z-text)]">Roblox Identity</p>
                <p className="font-mono-tabular text-[var(--z-text-muted)] mt-0.5">
                  @{currentMember.robloxHandle}
                </p>
              </div>
              <StatusText tone="positive">Linked (Demo)</StatusText>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[var(--z-text)]">Region & Organization Role</p>
                <p className="text-[var(--z-text-muted)] mt-0.5">
                  {currentMember.region} · {currentMember.orgRole}
                </p>
              </div>
              <span className="font-mono-tabular text-[var(--z-text)]">
                {currentMember.uid}
              </span>
            </div>
          </div>

          <MemberPresenceSummary identity={externalIdentity} variant="detailed" />

          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[var(--z-border)]">
            <div>
              <p className="text-[11px] text-[var(--z-text-muted)]">Matches Logged</p>
              <p className="font-mono-tabular text-lg font-semibold text-[var(--z-text)] mt-0.5">
                {currentMember.matchesPlayed}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--z-text-muted)]">Win Rate</p>
              <p className="font-mono-tabular text-lg font-semibold text-[var(--z-text)] mt-0.5">
                {currentMember.winRate.toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[var(--z-text-muted)]">Combat Rating</p>
              <p className="font-mono-tabular text-lg font-semibold text-[var(--z-text)] mt-0.5">
                {currentMember.combatRating}
              </p>
            </div>
          </div>
        </Surface>
      </div>

      {/* Achievements & Recent Competitive History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Surface padding="md" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#C1121F]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--z-text)]">
                Earned Distinctions
              </h2>
            </div>
            <span className="font-mono-tabular text-xs text-[var(--z-text-muted)]">
              {currentMember.achievements.length} total
            </span>
          </div>

          <div className="divide-y divide-[var(--z-border)]">
            {currentMember.achievements.map((ach) => (
              <div key={ach.id} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-semibold text-[var(--z-text)]">
                    {ach.title}
                  </p>
                  <span className="font-mono-tabular text-[11px] text-[var(--z-text-muted)]">
                    {ach.awardedAt}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--z-text-muted)] mt-0.5">
                  {ach.category} · {ach.tier}
                </p>
                <p className="text-xs text-[var(--z-text-muted)] mt-1.5 leading-relaxed">
                  {ach.description}
                </p>
              </div>
            ))}
          </div>
        </Surface>

        <Surface padding="md" className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Swords className="w-4 h-4 text-[#C1121F]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--z-text)]">
                Recent Competitive History
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('combat')}
              className="text-xs font-medium text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
            >
              Full combat profile →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--z-border)] text-[11px] font-medium text-[var(--z-text-muted)]">
                  <th className="py-2.5 pr-4">Opponent</th>
                  <th className="py-2.5 pr-4">Mode</th>
                  <th className="py-2.5 pr-4">Result</th>
                  <th className="py-2.5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--z-border)] text-xs">
                {matches.map((m) => (
                  <tr key={m.id} className="hover:bg-[var(--z-surface-elevated)]/50">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[var(--z-text)]">{m.opponentName}</span>
                        <RankEmblem rank={m.opponentRank} size="sm" />
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-[var(--z-text-muted)]">{m.mode}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`font-medium font-mono-tabular ${
                          m.result === 'Win'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[var(--z-text-muted)]'
                        }`}
                      >
                        {m.result} ({m.score})
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono-tabular text-[var(--z-text-muted)]">
                      {m.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2 flex items-center gap-2 text-[11px] text-[var(--z-text-muted)]">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>Verified match records are signed by authorized Rank Testers or Event Marshals.</span>
          </div>
        </Surface>
      </div>
    </div>
  );
}
