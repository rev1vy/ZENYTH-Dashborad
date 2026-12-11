import { Activity, Award, Swords } from 'lucide-react';
import type { MemberRecord } from '../../types/zenyth';
import { RANK_METADATA } from '../../lib/zenyth-logic';
import { getCompetitiveIdentityCopy } from '../../lib/combat-logic';
import { CircularRankMark } from './CircularRankMark';

interface CompetitiveIdentityAndStatsProps {
  member: MemberRecord;
}

export function CompetitiveIdentityAndStats({
  member,
}: CompetitiveIdentityAndStatsProps) {
  const rankMeta = RANK_METADATA[member.combatRank];
  const supportingCopy = getCompetitiveIdentityCopy(member.combatRank);

  return (
    <section
      aria-label="Competitive identity and statistics"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
    >
      {/* Competitive Identity Surface */}
      <div
        data-testid="combat-identity-surface"
        className="lg:col-span-7 z-overview-surface rounded-[34px] p-6 sm:p-8 flex flex-col justify-between gap-6"
      >
        <div className="flex items-start sm:items-center gap-5 sm:gap-6">
          <div data-shared-id="combat-rank" className="rounded-full shrink-0">
            <CircularRankMark rank={member.combatRank} size="hero" emphasized />
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center h-6.5 px-2.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text-secondary)]">
                {rankMeta.tierName.toLowerCase()}
              </span>
              <span
                data-testid="combat-leaderboard-standing"
                className="inline-flex items-center h-6.5 px-2.5 rounded-full z-capsule-well font-mono-tabular text-[12px] font-medium text-[var(--z-text-secondary)]"
              >
                #{member.leaderboardPosition} overall
              </span>
            </div>

            <h2
              data-testid="combat-current-rank-title"
              className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.032em] leading-[1.08] text-[var(--z-text)]"
            >
              rank {member.combatRank}
            </h2>

            <p
              data-testid="combat-identity-whisper"
              className="text-[14.5px] text-[var(--z-text-secondary)]"
            >
              {supportingCopy}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--z-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--z-text-muted)]">
          <span>
            {member.displayName} · {member.uid}
          </span>
          <span>
            {member.verified ? 'verified standing' : 'provisional'} · {member.region}
          </span>
        </div>
      </div>

      {/* Personal Competitive Statistics Capsules (no repeated stats elsewhere on page) */}
      <div
        data-testid="combat-stats-grid"
        className="lg:col-span-5 grid grid-cols-3 lg:grid-cols-1 gap-2.5 sm:gap-3.5"
      >
        {/* Matches Played */}
        <div className="z-capsule rounded-[24px] sm:rounded-[26px] px-3.5 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-3 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
              <Swords className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="text-[12px] sm:text-[13px] text-[var(--z-text-muted)] whitespace-nowrap">
              matches
            </span>
          </div>
          <span
            data-testid="combat-stat-matches"
            className="font-mono-tabular text-[20px] sm:text-[24px] font-semibold tracking-[-0.025em] leading-none text-[var(--z-text)]"
          >
            {member.matchesPlayed}
          </span>
        </div>

        {/* Win Rate */}
        <div className="z-capsule rounded-[24px] sm:rounded-[26px] px-3.5 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-3 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
              <Activity className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="text-[12px] sm:text-[13px] text-[var(--z-text-muted)] whitespace-nowrap">
              win rate
            </span>
          </div>
          <span
            data-testid="combat-stat-winrate"
            className="font-mono-tabular text-[20px] sm:text-[24px] font-semibold tracking-[-0.025em] leading-none text-[var(--z-text)]"
          >
            {member.winRate.toFixed(1)}%
          </span>
        </div>

        {/* Competitive Rating */}
        <div className="z-capsule rounded-[24px] sm:rounded-[26px] px-3.5 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-3 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
              <Award className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="text-[12px] sm:text-[13px] text-[var(--z-text-muted)] whitespace-nowrap">
              rating
            </span>
          </div>
          <span
            data-testid="combat-stat-rating"
            className="font-mono-tabular text-[20px] sm:text-[24px] font-semibold tracking-[-0.025em] leading-none text-[var(--z-text)]"
          >
            {member.combatRating.toLocaleString()}
          </span>
        </div>
      </div>
    </section>
  );
}
