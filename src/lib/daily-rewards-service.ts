/**
 * Shared Daily Rewards domain logic & authoritative service abstraction.
 * Consumed by both Overview (DailyRewardsSurface) and the dedicated Daily
 * Rewards page so schedules, streaks, milestones, and claim history never diverge.
 *
 * Backend & Discord Bot Sync Contract:
 * - Eligibility, streak resets, milestone unlocks, and token/XP credits are
 *   authoritative server-side once connected.
 * - Claims carry a per-UTC-day idempotency key so claiming via Discord bot or
 *   web platform locks the cycle across both channels (zero duplicate payouts).
 */

export type DailyClaimSource = 'web' | 'discord';
export type DailyClaimStatus = 'confirmed' | 'failed';
export type DailyClaimPhase = 'idle' | 'pending' | 'confirmed' | 'error';

export interface DailyRewardConfig {
  day: number;
  tokens: number;
  xp: number;
}

export interface DailyClaimRecord {
  id: string;
  /** UTC cycle key in YYYY-MM-DD format */
  cycleKey: string;
  dateLabel: string;
  dayInCycle: number;
  tokens: number;
  xp: number;
  status: DailyClaimStatus;
  source: DailyClaimSource;
}

export interface StreakMilestoneConfig {
  id: string;
  requiredDays: number;
  label: string;
  tokens: number;
  xp: number;
  note: string;
}

export interface StreakMilestoneItem extends StreakMilestoneConfig {
  progressDays: number;
  progressPct: number;
  state: 'locked' | 'claimable' | 'completed';
}

/**
 * Canonical 7-day daily reward schedule shared by Overview and Daily Rewards.
 */
export const DAILY_REWARD_SCHEDULE: ReadonlyArray<DailyRewardConfig> = [
  { day: 1, tokens: 60, xp: 40 },
  { day: 2, tokens: 75, xp: 45 },
  { day: 3, tokens: 90, xp: 50 },
  { day: 4, tokens: 105, xp: 55 },
  { day: 5, tokens: 120, xp: 60 },
  { day: 6, tokens: 140, xp: 70 },
  { day: 7, tokens: 220, xp: 110 },
];

/**
 * Canonical streak milestone progression configuration.
 */
export const STREAK_MILESTONE_CONFIGS: ReadonlyArray<StreakMilestoneConfig> = [
  {
    id: 'ms-7',
    requiredDays: 7,
    label: '7 day streak',
    tokens: 250,
    xp: 150,
    note: 'an entire week. impressive actually.',
  },
  {
    id: 'ms-14',
    requiredDays: 14,
    label: '14 day streak',
    tokens: 450,
    xp: 260,
    note: 'ur getting a little too consistent.',
  },
  {
    id: 'ms-30',
    requiredDays: 30,
    label: '30 day streak',
    tokens: 900,
    xp: 500,
    note: 'bro made this a part of his routine.',
  },
  {
    id: 'ms-60',
    requiredDays: 60,
    label: '60 day streak',
    tokens: 1600,
    xp: 850,
    note: 'do u even remember why u started?',
  },
  {
    id: 'ms-100',
    requiredDays: 100,
    label: '100 day streak',
    tokens: 3000,
    xp: 1500,
    note: 'at this point u deserve the clan.',
  },
];

/**
 * Initial demo claim history for rev (4 consecutive prior days leading up to Day 5).
 * Includes a Discord bot claim to illustrate unified cross-channel synchronization.
 */
export const INITIAL_DEMO_CLAIM_HISTORY: DailyClaimRecord[] = [
  {
    id: 'clm-demo-4',
    cycleKey: '2026-12-09',
    dateLabel: 'dec 9',
    dayInCycle: 4,
    tokens: 105,
    xp: 55,
    status: 'confirmed',
    source: 'web',
  },
  {
    id: 'clm-demo-3',
    cycleKey: '2026-12-08',
    dateLabel: 'dec 8',
    dayInCycle: 3,
    tokens: 90,
    xp: 50,
    status: 'confirmed',
    source: 'discord',
  },
  {
    id: 'clm-demo-2',
    cycleKey: '2026-12-07',
    dateLabel: 'dec 7',
    dayInCycle: 2,
    tokens: 75,
    xp: 45,
    status: 'confirmed',
    source: 'web',
  },
  {
    id: 'clm-demo-1',
    cycleKey: '2026-12-06',
    dateLabel: 'dec 6',
    dayInCycle: 1,
    tokens: 60,
    xp: 40,
    status: 'confirmed',
    source: 'discord',
  },
];

export function getUtcCycleKey(date: Date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatUtcShortDate(date: Date = new Date()): string {
  const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  return `${months[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/**
 * Guard preventing duplicate rewards across both Discord bot and web platform
 * for the same UTC daily reset window.
 */
export function canClaimDailyCycle(params: {
  cycleKey: string;
  checkedInToday: boolean;
  claimHistory: DailyClaimRecord[];
}): { eligible: boolean; claimedVia: DailyClaimSource | null } {
  const existing = params.claimHistory.find(
    (entry) => entry.cycleKey === params.cycleKey && entry.status === 'confirmed'
  );
  if (existing) {
    return { eligible: false, claimedVia: existing.source };
  }
  if (params.checkedInToday) {
    return { eligible: false, claimedVia: 'web' };
  }
  return { eligible: true, claimedVia: null };
}

/**
 * Evaluates configured streak milestones strictly from confirmed streak state
 * and claimed milestone records.
 */
export function evaluateStreakMilestones(params: {
  currentStreak: number;
  bestStreak: number;
  claimedMilestoneDays: number[];
}): StreakMilestoneItem[] {
  const effectiveBest = Math.max(0, Math.floor(params.currentStreak), Math.floor(params.bestStreak));
  const safeCurrent = Math.max(0, Math.floor(params.currentStreak));
  const claimedSet = new Set(params.claimedMilestoneDays);

  return STREAK_MILESTONE_CONFIGS.map((cfg) => {
    const isCompleted = claimedSet.has(cfg.requiredDays);
    const isUnlocked = effectiveBest >= cfg.requiredDays;
    const progressDays = isCompleted || isUnlocked
      ? cfg.requiredDays
      : Math.min(cfg.requiredDays, safeCurrent);
    const progressPct = Math.min(100, Math.round((progressDays / cfg.requiredDays) * 100));

    let state: StreakMilestoneItem['state'] = 'locked';
    if (isCompleted) {
      state = 'completed';
    } else if (isUnlocked) {
      state = 'claimable';
    }

    return {
      ...cfg,
      progressDays,
      progressPct,
      state,
    };
  });
}

/**
 * Returns understated, contextual Zenyth copy matching the member's actual
 * streak, claim status, and error state.
 */
export function getDailySupportingMessage(params: {
  streakDays: number;
  bestStreak: number;
  claimedToday: boolean;
  claimPhase: DailyClaimPhase;
  justClaimed?: boolean;
}): string {
  const { streakDays, bestStreak, claimedToday, claimPhase, justClaimed = false } = params;

  if (claimPhase === 'error') {
    return "alr that's on us.";
  }

  if (claimPhase === 'pending') {
    return 'hold on.';
  }

  if (claimedToday) {
    if (justClaimed) {
      if (streakDays >= 100) return 'at this point u deserve the clan.';
      if (streakDays >= 60) return 'do u even remember why u started?';
      if (streakDays >= 30) return 'bro made this a part of his routine.';
      if (streakDays >= 14) return 'ur getting a little too consistent.';
      if (streakDays >= 7) return 'an entire week. impressive actually.';
      if (streakDays === 1) return "well that's a start.";
    }
    return 'alr see u tomorrow.';
  }

  if (streakDays === 0 && bestStreak > 0) {
    return "we don't talk about that.";
  }

  if (streakDays >= 100) return 'at this point u deserve the clan.';
  if (streakDays >= 60) return 'do u even remember why u started?';
  if (streakDays >= 30) return 'bro made this a part of his routine.';
  if (streakDays >= 14) return 'ur getting a little too consistent.';
  if (streakDays >= 7) return 'an entire week. impressive actually.';

  return "today's drop is waiting.";
}

/**
 * Computes remaining time until the next 00:00 UTC daily reward reset.
 */
export function formatTimeUntilUtcReset(now: Date = new Date()): string {
  const nextResetUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  const diffMs = Math.max(0, nextResetUtc - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}
