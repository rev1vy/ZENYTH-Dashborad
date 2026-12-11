import { useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { buildDailyRewardTrack } from '../lib/overview-logic';
import { evaluateStreakMilestones } from '../lib/daily-rewards-service';
import { useCoordinatedCounters } from '../hooks/useCoordinatedClaimMotion';
import { DailyRewardsHeader } from '../components/daily/DailyRewardsHeader';
import { StreakCapsulesRow } from '../components/daily/StreakCapsulesRow';
import { DailyCycleCard } from '../components/daily/DailyCycleCard';
import { StreakMilestonesSection } from '../components/daily/StreakMilestonesSection';
import { ClaimHistorySection } from '../components/daily/ClaimHistorySection';

export function DailyRewardsPage() {
  const {
    currentMember,
    checkedInToday,
    dailyStreak,
    dailyBestStreak,
    dailyClaimPhase,
    dailyClaimHistory,
    claimedMilestoneDays,
    memberXp,
    memberXpTarget,
    reducedMotion,
    performDailyCheckIn,
    claimStreakMilestone,
    navigate,
  } = usePlatform();

  const tokenBalance = currentMember.tokenBalance ?? 0;

  // One shared rAF timeline drives ZT, XP, and Streak together as one continuous event
  const counters = useCoordinatedCounters(
    { tokens: tokenBalance, xp: memberXp, streak: dailyStreak },
    reducedMotion
  );

  const track = useMemo(
    () => buildDailyRewardTrack(dailyStreak, checkedInToday),
    [dailyStreak, checkedInToday]
  );

  const milestones = useMemo(
    () =>
      evaluateStreakMilestones({
        currentStreak: dailyStreak,
        bestStreak: dailyBestStreak,
        claimedMilestoneDays,
      }),
    [dailyStreak, dailyBestStreak, claimedMilestoneDays]
  );

  const [justClaimedDay, setJustClaimedDay] = useState<number | null>(null);
  const [recentDelta, setRecentDelta] = useState<{ tokens: number; xp: number } | null>(null);

  const handleDailyClaim = () => {
    if (checkedInToday || dailyClaimPhase === 'pending') return;
    const claimingDay = track.currentDay;
    const reward = track.todayReward;
    setJustClaimedDay(claimingDay);
    setRecentDelta({ tokens: reward.tokens, xp: reward.xp });
    performDailyCheckIn();
  };

  const handleMilestoneClaim = (requiredDays: number) => {
    const target = milestones.find((m) => m.requiredDays === requiredDays);
    if (target && target.state === 'claimable') {
      setRecentDelta({ tokens: target.tokens, xp: target.xp });
    }
    claimStreakMilestone(requiredDays);
  };

  return (
    <div
      data-testid="daily-rewards-page"
      className="z-overview-apple-type max-w-[1120px] mx-auto space-y-8 sm:space-y-10 pb-10"
    >
      {/* Layer 1: Header + Two Floating Streak Capsules */}
      <div className="space-y-6">
        <DailyRewardsHeader
          animatedTokens={counters.tokens}
          animatedXp={counters.xp}
          xpTarget={memberXpTarget}
          memberLevel={currentMember.memberLevel}
          recentTokenDelta={recentDelta ? recentDelta.tokens : null}
          reducedMotion={reducedMotion}
          onNavigate={navigate}
        />

        <StreakCapsulesRow
          animatedCurrentStreak={counters.streak}
          bestStreak={dailyBestStreak}
          claimedToday={checkedInToday}
        />
      </div>

      {/* Layer 2: Central 7-Day Daily Reward Cycle Surface */}
      <DailyCycleCard
        streakDays={dailyStreak}
        bestStreak={dailyBestStreak}
        claimedToday={checkedInToday}
        claimPhase={dailyClaimPhase}
        animatedXp={counters.xp}
        recentXpDelta={recentDelta ? recentDelta.xp : null}
        justClaimedDay={justClaimedDay}
        reducedMotion={reducedMotion}
        onClaim={handleDailyClaim}
      />

      {/* Layer 3: Asymmetric Bottom Composition — Streak Milestones (7) + Expandable History (5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7">
          <StreakMilestonesSection
            milestones={milestones}
            reducedMotion={reducedMotion}
            onClaimMilestone={handleMilestoneClaim}
          />
        </div>
        <div className="lg:col-span-5">
          <ClaimHistorySection
            records={dailyClaimHistory}
            reducedMotion={reducedMotion}
          />
        </div>
      </div>
    </div>
  );
}
