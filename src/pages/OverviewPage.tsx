import { useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { useSharedTransition } from '../context/SharedTransitionContext';
import { useCoordinatedCounters } from '../hooks/useCoordinatedClaimMotion';
import {
  buildUpNextItems,
  resolveSessionGreeting,
  selectRecentUpdates,
  type RecentUpdateItem,
  type UpNextItem,
} from '../lib/overview-logic';
import type { RouteId } from '../types/zenyth';
import type { SharedAnchorKey } from '../lib/shared-transition';
import { GreetingHeader } from '../components/overview/GreetingHeader';
import { StandingCapsules } from '../components/overview/StandingCapsules';
import { DailyRewardsSurface } from '../components/overview/DailyRewardsSurface';
import { UpNextSection } from '../components/overview/UpNextSection';
import { WhatsNewSection } from '../components/overview/WhatsNewSection';

export function OverviewPage() {
  const {
    currentMember,
    members,
    equippedFrame,
    challenges,
    ladderDuels,
    evaluations,
    events,
    trainingSessions,
    announcements,
    meritSubmissions,
    checkedInToday,
    dailyStreak,
    dailyBestStreak,
    dailyClaimPhase,
    memberXp,
    memberXpTarget,
    reducedMotion,
    performDailyCheckIn,
    navigate,
  } = usePlatform();

  const { startSharedTransition } = useSharedTransition();
  const [justClaimedDay, setJustClaimedDay] = useState<number | null>(null);

  // Single coordinated motion timeline driving DailyRewardsSurface (ZT, XP) and StandingCapsules (Streak, Level XP) together
  const counters = useCoordinatedCounters(
    {
      tokens: currentMember.tokenBalance ?? 0,
      xp: memberXp,
      streak: dailyStreak,
    },
    reducedMotion
  );

  const nextEvaluation = useMemo(
    () =>
      evaluations.find(
        (ev) => ev.memberId === currentMember.id && ev.status === 'Scheduled'
      ),
    [evaluations, currentMember.id]
  );

  const hasActiveCompetitiveItem = useMemo(() => {
    const hasActiveDuel = ladderDuels.some(
      (d) =>
        (d.status === 'Pending' || d.status === 'Scheduled') &&
        (d.defenderName.toLowerCase() === currentMember.displayName.toLowerCase() ||
          d.challengerName.toLowerCase() === currentMember.displayName.toLowerCase())
    );
    const hasIncomingChallenge = challenges.some(
      (c) =>
        c.status === 'Open' &&
        c.targetName.toLowerCase() === currentMember.displayName.toLowerCase()
    );
    return hasActiveDuel || hasIncomingChallenge || Boolean(nextEvaluation);
  }, [ladderDuels, challenges, currentMember.displayName, nextEvaluation]);

  // Resolved once on session entry and kept stable across re-renders & navigation
  const [greeting] = useState(() => resolveSessionGreeting(hasActiveCompetitiveItem));

  const upNextItems = useMemo(
    () =>
      buildUpNextItems({
        memberId: currentMember.id,
        memberName: currentMember.displayName,
        challenges,
        ladderDuels,
        evaluations,
        events,
        trainingSessions,
        members,
        limit: 6,
      }),
    [
      currentMember.id,
      currentMember.displayName,
      challenges,
      ladderDuels,
      evaluations,
      events,
      trainingSessions,
      members,
    ]
  );

  const recentUpdates = useMemo(
    () =>
      selectRecentUpdates({
        announcements,
        meritSubmissions,
        currentMemberId: currentMember.id,
        members,
        limit: 4,
      }),
    [announcements, meritSubmissions, currentMember.id, members]
  );

  const handleDailyClaim = (claimingDay: number) => {
    setJustClaimedDay(claimingDay);
    performDailyCheckIn();
  };

  const handleNavigateShared = (route: RouteId, keys: SharedAnchorKey[]) => {
    startSharedTransition({ toRoute: route, keys });
  };

  const handleOpenUpNextItem = (item: UpNextItem) => {
    if (item.kind === 'event' && item.eventId) {
      startSharedTransition({
        toRoute: 'events',
        keys: ['event-surface'],
        payload: { eventId: item.eventId },
      });
      return;
    }
    navigate(item.route);
  };

  const handleOpenUpdate = (item: RecentUpdateItem) => {
    if (item.kind === 'announcement' && item.announcementId) {
      startSharedTransition({
        toRoute: 'announcements',
        keys: ['announcement-item'],
        payload: { announcementId: item.announcementId },
      });
      return;
    }
    navigate(item.route);
  };

  return (
    <div
      data-testid="overview-home"
      className="z-overview-apple-type max-w-[1120px] mx-auto space-y-9 sm:space-y-11 pb-8"
    >
      {/* Layer 1: Unboxed Contextual Greeting with Integrated Personal Portrait */}
      <GreetingHeader
        greeting={greeting}
        member={currentMember}
        equippedFrame={equippedFrame}
        reducedMotion={reducedMotion}
        onOpenProfile={() =>
          startSharedTransition({ toRoute: 'profile', keys: ['profile-avatar'] })
        }
      />

      {/* Layer 2: Asymmetric Composition — Daily Rewards (8) + Connected Standing Accordion (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        <div className="lg:col-span-8">
          <DailyRewardsSurface
            streakDays={dailyStreak}
            bestStreak={dailyBestStreak}
            claimedToday={checkedInToday}
            claimPhase={dailyClaimPhase}
            animatedTokens={counters.tokens}
            animatedXp={counters.xp}
            justClaimedDay={justClaimedDay}
            reducedMotion={reducedMotion}
            onClaim={handleDailyClaim}
            onOpenFullPage={() =>
              startSharedTransition({
                toRoute: 'daily-rewards',
                keys: ['daily-surface', 'daily-balance-zt', 'daily-balance-xp'],
              })
            }
          />
        </div>
        <div className="lg:col-span-4">
          <StandingCapsules
            member={currentMember}
            dailyStreak={dailyStreak}
            animatedStreak={counters.streak}
            checkedInToday={checkedInToday}
            animatedXp={counters.xp}
            memberXpTarget={memberXpTarget}
            claimAnimating={counters.isAnimating}
            nextEvaluation={nextEvaluation}
            reducedMotion={reducedMotion}
            onNavigateShared={handleNavigateShared}
          />
        </div>
      </div>

      {/* Layer 3: Asymmetric Personal Feed — Filterable Up Next Capsules (7) + Unboxed What'd I Miss (5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7">
          <UpNextSection
            items={upNextItems}
            reducedMotion={reducedMotion}
            onOpenItem={handleOpenUpNextItem}
            onNavigate={navigate}
          />
        </div>
        <div className="lg:col-span-5">
          <WhatsNewSection
            updates={recentUpdates}
            onOpenUpdate={handleOpenUpdate}
            onViewAll={navigate}
          />
        </div>
      </div>
    </div>
  );
}
