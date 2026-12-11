import type {
  CombatMatch,
  CombatRank,
  MemberRecord,
  MeritSubmission,
  ZenythEvent,
} from '../types/zenyth';
import { RANK_ORDER } from './zenyth-logic';
import type { LadderEntry } from './ladder-logic';
import { computeSeasonProgress } from './battle-pass-logic';

export type AchievementCategoryKey = 'all' | 'combat' | 'activity' | 'community' | 'seasonal';

export type AchievementIconKey =
  | 'swords'
  | 'trending'
  | 'crown'
  | 'flame'
  | 'graduation'
  | 'calendar'
  | 'shield'
  | 'layers'
  | 'award'
  | 'lock';

export interface PublicAchievementItem {
  id: string;
  category: Exclude<AchievementCategoryKey, 'all'>;
  hidden: boolean;
  unlocked: boolean;
  title: string;
  requirement: string;
  iconKey: AchievementIconKey;
  unlockedAt?: string;
  progress?: number;
  target?: number;
  progressLabel?: string;
  rewardTitle?: string;
  tierLabel?: string;
}

export interface AchievementCollectionSummary {
  unlockedCount: number;
  totalCount: number;
  hiddenCount: number;
  completionPercent: number;
  mostRecent: PublicAchievementItem | null;
}

export const ACHIEVEMENT_TABS: Array<{ key: AchievementCategoryKey; label: string }> = [
  { key: 'all', label: 'all' },
  { key: 'combat', label: 'combat' },
  { key: 'activity', label: 'activity' },
  { key: 'community', label: 'community' },
  { key: 'seasonal', label: 'seasonal' },
];

export function formatAchievementDate(isoDate?: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate.toLowerCase();
  const months = [
    'jan',
    'feb',
    'mar',
    'apr',
    'may',
    'jun',
    'jul',
    'aug',
    'sep',
    'oct',
    'nov',
    'dec',
  ];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const year = parts[0];
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return isoDate.toLowerCase();
  return `${months[monthIdx]} ${day}, ${year}`;
}

export function buildAchievementCatalog(params: {
  currentMember: MemberRecord;
  matches: CombatMatch[];
  ladderStandings: Record<CombatRank, LadderEntry[]>;
  dailyStreak: number;
  dailyBestStreak: number;
  events: ZenythEvent[];
  meritSubmissions: MeritSubmission[];
  seasonXp: number;
}): PublicAchievementItem[] {
  const {
    currentMember,
    matches,
    ladderStandings,
    dailyStreak,
    dailyBestStreak,
    events,
    meritSubmissions,
    seasonXp,
  } = params;

  const existingById = new Map(currentMember.achievements.map((a) => [a.id, a]));
  const wins = matches.filter((m) => m.result === 'Win');
  const firstWinDate = wins.length > 0 ? wins[wins.length - 1].date : undefined;

  const rankIndex = RANK_ORDER.indexOf(currentMember.combatRank);
  const rankSIndex = RANK_ORDER.indexOf('S');
  const reachedRankS = rankIndex >= rankSIndex;
  const apexAch = existingById.get('ach-1');
  const academyAch = existingById.get('ach-2');
  const consistentAch = existingById.get('ach-3');

  const rankLadder = ladderStandings[currentMember.combatRank] ?? [];
  const selfLadderEntry = rankLadder.find(
    (e) =>
      e.memberId === currentMember.id ||
      e.displayName.toLowerCase() === currentMember.displayName.toLowerCase()
  );
  const holdsFirstOnLadder = selfLadderEntry?.position === 1;

  const bestStreakReached = Math.max(dailyStreak, dailyBestStreak);
  const reachedSevenStreak = bestStreakReached >= 7;

  const registeredEventsCount = events.filter((e) => e.registered).length;
  const approvedMemberSubs = meritSubmissions.filter(
    (s) => s.memberId === currentMember.id && s.status === 'Approved'
  ).length;

  const seasonProgress = computeSeasonProgress(seasonXp);

  const catalog: PublicAchievementItem[] = [
    {
      id: 'ach-first-blood',
      category: 'combat',
      hidden: false,
      unlocked: wins.length > 0,
      title: 'First Blood',
      requirement: 'Win your first verified competitive match.',
      iconKey: 'swords',
      unlockedAt: wins.length > 0 ? firstWinDate ?? '2026-10-12' : undefined,
      progress: Math.min(1, wins.length),
      target: 1,
      progressLabel: wins.length > 0 ? 'verified win recorded' : '0 / 1 verified win',
      rewardTitle: 'first blood',
      tierLabel: 'standard',
    },
    {
      id: 'ach-the-climb',
      category: 'combat',
      hidden: false,
      unlocked: reachedRankS,
      title: 'The Climb',
      requirement: 'Attain verified Rank S standing or higher under an authorized evaluator.',
      iconKey: 'trending',
      unlockedAt: reachedRankS ? apexAch?.awardedAt ?? '2026-09-18' : undefined,
      progress: Math.min(rankIndex + 1, rankSIndex + 1),
      target: rankSIndex + 1,
      progressLabel: reachedRankS
        ? `rank ${currentMember.combatRank} verified`
        : `currently rank ${currentMember.combatRank}`,
      rewardTitle: 'the climb',
      tierLabel: 'distinguished',
    },
    {
      id: 'ach-the-throne',
      category: 'combat',
      hidden: false,
      unlocked: holdsFirstOnLadder,
      title: 'The Throne',
      requirement: 'Claim position #1 on your rank-specific Ladder.',
      iconKey: 'crown',
      unlockedAt: holdsFirstOnLadder ? new Date().toISOString().slice(0, 10) : undefined,
      progress: holdsFirstOnLadder ? 1 : 0,
      target: 1,
      progressLabel: holdsFirstOnLadder
        ? `#1 on rank ${currentMember.combatRank}`
        : selfLadderEntry
          ? `currently #${selfLadderEntry.position} on rank ${currentMember.combatRank}`
          : 'unplaced on ladder',
      rewardTitle: 'throne holder',
      tierLabel: 'rare',
    },
    {
      id: 'ach-consistent-ig',
      category: 'activity',
      hidden: false,
      unlocked: reachedSevenStreak,
      title: 'Consistent Ig',
      requirement: 'Reach a 7-day verified daily check-in streak.',
      iconKey: 'flame',
      unlockedAt: reachedSevenStreak ? consistentAch?.awardedAt ?? '2026-11-01' : undefined,
      progress: Math.min(7, bestStreakReached),
      target: 7,
      progressLabel: `${Math.min(7, bestStreakReached)} / 7 days (best: ${bestStreakReached}d)`,
      rewardTitle: 'consistent ig',
      tierLabel: 'standard',
    },
    {
      id: 'ach-academy-cohort',
      category: 'activity',
      hidden: false,
      unlocked: Boolean(academyAch),
      title: academyAch?.title ?? 'Academy Cohort Finisher',
      requirement:
        academyAch?.description ??
        'Complete five structured Academy drill sessions with documented trainer notes.',
      iconKey: 'graduation',
      unlockedAt: academyAch?.awardedAt,
      progress: academyAch ? 5 : 2,
      target: 5,
      progressLabel: academyAch ? '5 / 5 sessions completed' : '2 / 5 sessions',
      tierLabel: 'standard',
    },
    {
      id: 'ach-showed-up',
      category: 'community',
      hidden: false,
      unlocked: registeredEventsCount > 0,
      title: 'Actually Showed Up',
      requirement: 'Register for an official Zenyth tournament, trial, or clan war.',
      iconKey: 'calendar',
      unlockedAt: registeredEventsCount > 0 ? '2026-12-02' : undefined,
      progress: Math.min(1, registeredEventsCount),
      target: 1,
      progressLabel:
        registeredEventsCount > 0
          ? `${registeredEventsCount} active registration${registeredEventsCount === 1 ? '' : 's'}`
          : '0 / 1 registration',
      tierLabel: 'standard',
    },
    {
      id: 'ach-pulling-weight',
      category: 'community',
      hidden: false,
      unlocked: approvedMemberSubs > 0,
      title: 'Pulling Weight',
      requirement: 'Have a community contribution verified by a Zenyth officer.',
      iconKey: 'shield',
      unlockedAt: approvedMemberSubs > 0 ? '2026-11-24' : undefined,
      progress: Math.min(1, approvedMemberSubs),
      target: 1,
      progressLabel:
        approvedMemberSubs > 0
          ? `${approvedMemberSubs} verified contribution${approvedMemberSubs === 1 ? '' : 's'}`
          : '0 / 1 officer verification',
      rewardTitle: 'reliable enough',
      tierLabel: 'standard',
    },
    {
      id: 'ach-built-different',
      category: 'seasonal',
      hidden: false,
      unlocked: seasonProgress.currentTier >= 15,
      title: 'Built Different',
      requirement: 'Reach Tier 15 in the Season 01 Battle Pass.',
      iconKey: 'layers',
      unlockedAt:
        seasonProgress.currentTier >= 15 ? new Date().toISOString().slice(0, 10) : undefined,
      progress: Math.min(15, seasonProgress.currentTier),
      target: 15,
      progressLabel: `tier ${Math.min(15, seasonProgress.currentTier)} / 15`,
      rewardTitle: 'built different',
      tierLabel: 'distinguished',
    },
    {
      id: 'ach-cycle-complete',
      category: 'seasonal',
      hidden: false,
      unlocked: seasonProgress.isMaxTier,
      title: 'No Days Off',
      requirement: 'Complete all 30 tiers of the Season 01 Battle Pass.',
      iconKey: 'award',
      unlockedAt: seasonProgress.isMaxTier ? new Date().toISOString().slice(0, 10) : undefined,
      progress: seasonProgress.currentTier,
      target: seasonProgress.totalTiers,
      progressLabel: `tier ${seasonProgress.currentTier} / ${seasonProgress.totalTiers}`,
      tierLabel: 'rare',
    },
    // Sanitized Hidden Achievements — confidential unlock rules are never exposed to the client payload
    {
      id: 'ach-hidden-01',
      category: 'combat',
      hidden: true,
      unlocked: false,
      title: '???',
      requirement: "wouldn't u like to know.",
      iconKey: 'lock',
    },
    {
      id: 'ach-hidden-02',
      category: 'community',
      hidden: true,
      unlocked: false,
      title: '???',
      requirement: "wouldn't u like to know.",
      iconKey: 'lock',
    },
  ];

  return catalog;
}

export function filterAchievementsByCategory(
  catalog: PublicAchievementItem[],
  category: AchievementCategoryKey
): PublicAchievementItem[] {
  const filtered =
    category === 'all' ? catalog : catalog.filter((item) => item.category === category);

  // Order: unlocked first (newest date first), then locked public, then hidden
  return [...filtered].sort((a, b) => {
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (a.unlocked && b.unlocked) {
      return (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? '');
    }
    if (a.hidden !== b.hidden) return a.hidden ? 1 : -1;
    return 0;
  });
}

export function computeCollectionSummary(
  catalog: PublicAchievementItem[]
): AchievementCollectionSummary {
  const unlockedItems = catalog.filter((a) => a.unlocked);
  const hiddenCount = catalog.filter((a) => a.hidden && !a.unlocked).length;
  const totalCount = catalog.length;
  const completionPercent =
    totalCount === 0 ? 0 : Math.round((unlockedItems.length / totalCount) * 100);

  const sortedUnlocked = [...unlockedItems].sort((a, b) =>
    (b.unlockedAt ?? '').localeCompare(a.unlockedAt ?? '')
  );

  return {
    unlockedCount: unlockedItems.length,
    totalCount,
    hiddenCount,
    completionPercent,
    mostRecent: sortedUnlocked[0] ?? null,
  };
}
