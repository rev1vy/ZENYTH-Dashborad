import type {
  CombatMatch,
  MeritSubmission,
  TrainingSession,
  ZenythEvent,
} from '../types/zenyth';

export type MissionCategory = 'daily' | 'weekly' | 'seasonal';
export type MissionsMainTab = MissionCategory | 'contributions';

export type MissionState =
  | 'Available'
  | 'In progress'
  | 'Completed'
  | 'Ready to claim'
  | 'Awaiting verification'
  | 'Claimed'
  | 'Expired';

export type MissionRewardCurrency = 'ZT' | 'Season XP' | 'Permanent XP';

export type MissionIconKey =
  | 'sun'
  | 'swords'
  | 'target'
  | 'flame'
  | 'shield'
  | 'trophy'
  | 'users'
  | 'sparkles';

export interface MissionDefinition {
  id: string;
  category: MissionCategory;
  title: string;
  objective: string;
  icon: MissionIconKey;
  target: number;
  rewardAmount: number;
  rewardCurrency: MissionRewardCurrency;
  /** Optional secondary Season XP bonus for seasonal/weekly quests */
  secondarySeasonXp?: number;
  requiresVerification?: boolean;
  expired?: boolean;
}

export interface EvaluatedMission extends MissionDefinition {
  progress: number;
  state: MissionState;
}

export const MISSIONS_TABS: readonly { key: MissionsMainTab; label: string }[] = [
  { key: 'daily', label: 'daily' },
  { key: 'weekly', label: 'weekly' },
  { key: 'seasonal', label: 'seasonal' },
  { key: 'contributions', label: 'contributions' },
];

/**
 * Configurable mission definitions (demo adapter).
 * Strictly separates ZT, Season XP, Permanent XP, and officer-verified Merit.
 */
export const MISSION_DEFINITIONS: readonly MissionDefinition[] = [
  // Daily
  {
    id: 'mis-d-checkin',
    category: 'daily',
    title: 'show up.',
    objective: 'record your daily activity check-in for the current cycle.',
    icon: 'sun',
    target: 1,
    rewardAmount: 60,
    rewardCurrency: 'ZT',
    secondarySeasonXp: 150,
  },
  {
    id: 'mis-d-spar',
    category: 'daily',
    title: 'win something.',
    objective: 'log a verified competitive match victory.',
    icon: 'swords',
    target: 1,
    rewardAmount: 200,
    rewardCurrency: 'Season XP',
  },
  {
    id: 'mis-d-drill',
    category: 'daily',
    title: 'put in the work.',
    objective: 'reserve or attend an official academy training session.',
    icon: 'target',
    target: 1,
    rewardAmount: 90,
    rewardCurrency: 'Permanent XP',
  },

  // Weekly
  {
    id: 'mis-w-wins',
    category: 'weekly',
    title: 'prove it.',
    objective: 'secure 3 verified competitive wins this cycle.',
    icon: 'trophy',
    target: 3,
    rewardAmount: 350,
    rewardCurrency: 'Season XP',
  },
  {
    id: 'mis-w-streak',
    category: 'weekly',
    title: 'consistent ig.',
    objective: 'maintain a 5-day check-in streak.',
    icon: 'flame',
    target: 5,
    rewardAmount: 150,
    rewardCurrency: 'ZT',
  },
  {
    id: 'mis-w-event',
    category: 'weekly',
    title: 'enter the bracket.',
    objective: 'register for an upcoming trial or championship fixture.',
    icon: 'shield',
    target: 1,
    rewardAmount: 250,
    rewardCurrency: 'Season XP',
  },

  // Seasonal
  {
    id: 'mis-s-veteran',
    category: 'seasonal',
    title: 'help someone out.',
    objective: 'submit a verified mentorship or community contribution.',
    icon: 'users',
    target: 1,
    rewardAmount: 500,
    rewardCurrency: 'Season XP',
    requiresVerification: true,
  },
  {
    id: 'mis-s-matches',
    category: 'seasonal',
    title: 'stay in the arena.',
    objective: 'complete 50 verified career competitive matches.',
    icon: 'sparkles',
    target: 50,
    rewardAmount: 400,
    rewardCurrency: 'ZT',
    secondarySeasonXp: 600,
  },
];

export function evaluateMissions(params: {
  definitions?: readonly MissionDefinition[];
  claimedMissionIds: readonly string[];
  checkedInToday: boolean;
  dailyStreak: number;
  matches: readonly CombatMatch[];
  matchesPlayedTotal: number;
  trainingSessions: readonly TrainingSession[];
  events: readonly ZenythEvent[];
  memberSubmissions: readonly MeritSubmission[];
}): EvaluatedMission[] {
  const {
    definitions = MISSION_DEFINITIONS,
    claimedMissionIds,
    checkedInToday,
    dailyStreak,
    matches,
    matchesPlayedTotal,
    trainingSessions,
    events,
    memberSubmissions,
  } = params;

  const winCount = matches.filter((m) => m.result === 'Win').length;
  const enrolledTrainingCount = trainingSessions.filter((s) => s.enrolled).length;
  const registeredEventCount = events.filter((e) => e.registered && e.status !== 'Completed').length;
  const approvedSubmissions = memberSubmissions.filter((s) => s.status === 'Approved').length;
  const pendingSubmissions = memberSubmissions.filter((s) => s.status === 'Pending Review').length;

  return definitions.map((def) => {
    let rawProgress = 0;
    switch (def.id) {
      case 'mis-d-checkin':
        rawProgress = checkedInToday ? 1 : 0;
        break;
      case 'mis-d-spar':
        rawProgress = Math.min(def.target, winCount);
        break;
      case 'mis-d-drill':
        rawProgress = Math.min(def.target, enrolledTrainingCount);
        break;
      case 'mis-w-wins':
        rawProgress = Math.min(def.target, winCount);
        break;
      case 'mis-w-streak':
        rawProgress = Math.min(def.target, dailyStreak);
        break;
      case 'mis-w-event':
        rawProgress = Math.min(def.target, registeredEventCount);
        break;
      case 'mis-s-veteran':
        rawProgress = Math.min(def.target, approvedSubmissions);
        break;
      case 'mis-s-matches':
        rawProgress = Math.min(def.target, matchesPlayedTotal);
        break;
      default:
        rawProgress = 0;
    }

    const isClaimed = claimedMissionIds.includes(def.id);
    let state: MissionState;

    if (def.expired && !isClaimed) {
      state = 'Expired';
    } else if (isClaimed) {
      state = 'Claimed';
    } else if (def.requiresVerification && approvedSubmissions === 0 && pendingSubmissions > 0) {
      state = 'Awaiting verification';
    } else if (rawProgress >= def.target) {
      state = 'Ready to claim';
    } else if (rawProgress > 0) {
      state = 'In progress';
    } else {
      state = 'Available';
    }

    return {
      ...def,
      progress: rawProgress,
      state,
    };
  });
}

export function formatMissionReward(mission: Pick<MissionDefinition, 'rewardAmount' | 'rewardCurrency' | 'secondarySeasonXp'>): string {
  const base =
    mission.rewardCurrency === 'ZT'
      ? `+${mission.rewardAmount.toLocaleString()} zt`
      : mission.rewardCurrency === 'Season XP'
        ? `+${mission.rewardAmount.toLocaleString()} season xp`
        : `+${mission.rewardAmount.toLocaleString()} xp`;
  if (mission.secondarySeasonXp && mission.rewardCurrency !== 'Season XP') {
    return `${base} · +${mission.secondarySeasonXp.toLocaleString()} season xp`;
  }
  return base;
}

export function getMissionCategoryCopy(missions: readonly EvaluatedMission[]): {
  allCompleted: boolean;
  isEmpty: boolean;
  bannerCopy: string | null;
} {
  if (missions.length === 0) {
    return {
      allCompleted: false,
      isEmpty: true,
      bannerCopy: 'surprisingly, nothing to do.',
    };
  }
  const allDone = missions.every((m) => m.state === 'Claimed' || m.state === 'Completed');
  return {
    allCompleted: allDone,
    isEmpty: false,
    bannerCopy: allDone ? 'alr go outside now.' : null,
  };
}
