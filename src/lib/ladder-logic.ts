import type { CombatRank, MemberRecord } from '../types/zenyth';
import { GENERATED_ASSETS } from '../data/demo-fixtures';

export type LadderAvailabilityStatus = 'active' | 'on-leave' | 'inactive' | 'cooldown';

export interface LadderEntry {
  id: string;
  memberId?: string;
  displayName: string;
  discordHandle: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  rank: CombatRank;
  position: number;
  /** Positive = climbed spots, negative = dropped spots, 0 = steady */
  movementDelta: number;
  availability: LadderAvailabilityStatus;
  /** Optional ISO timestamp or human window for configurable cooldowns */
  cooldownLabel?: string;
  /** Optional approved leave note */
  absenceNote?: string;
  winStreak?: number;
}

export type LadderDuelFormat = 'Best of 3' | 'Best of 5';

export type LadderDuelStatus =
  | 'Pending'
  | 'Scheduled'
  | 'Disputed'
  | 'Completed'
  | 'Declined'
  | 'Cancelled';

export interface LadderDuelRecord {
  id: string;
  rank: CombatRank;
  challengerId: string;
  challengerName: string;
  challengerPosition: number;
  defenderId: string;
  defenderName: string;
  defenderPosition: number;
  format: LadderDuelFormat;
  createdAt: string;
  scheduledWindow?: string;
  note?: string;
  status: LadderDuelStatus;
  winnerId?: string;
  score?: string;
  disputeReason?: string;
}

/**
 * Configurable competitive policy knobs — intentionally decoupled from UI
 * so future cooldown, scheduling, absence, inactivity, and dispute rules
 * can be updated centrally without rewriting ladder screens.
 */
export interface LadderPolicyConfig {
  /** Number of positions above a member they may challenge (default: 1 = immediately above) */
  maxChallengeReach: number;
  /** Whether approved absences temporarily shield a spot from new challenges */
  respectApprovedAbsence: boolean;
  /** Whether active cooldowns block initiating or receiving a new duel */
  enforceCooldowns: boolean;
  /** Cooldown window label shown when configured (null = not enforced yet) */
  cooldownWindowLabel: string | null;
  /** Whether members can attach a preferred scheduling window */
  allowSchedulingNotes: boolean;
  /** Inactivity review threshold in days (null = policy pending) */
  inactivityGraceDays: number | null;
  /** Whether disputed outcomes freeze position swaps for review */
  allowResultDisputes: boolean;
  /** Rank promotions always remain governed by official evaluations */
  promotionsRequireEvaluation: true;
}

export const DEFAULT_LADDER_POLICY: LadderPolicyConfig = {
  maxChallengeReach: 1,
  respectApprovedAbsence: true,
  enforceCooldowns: true,
  cooldownWindowLabel: null,
  allowSchedulingNotes: true,
  inactivityGraceDays: null,
  allowResultDisputes: true,
  promotionsRequireEvaluation: true,
};

export type LadderHeaderState = 'default' | 'first-place' | 'unplaced';

export interface LadderHeaderCopy {
  state: LadderHeaderState;
  heading: string;
  subtitle: string;
}

/**
 * Resolves the Ladder page header copy strictly from the member's real ladder standing.
 */
export function getLadderHeaderCopy(
  position: number | null,
  rank: CombatRank
): LadderHeaderCopy {
  if (position === null || position < 1) {
    return {
      state: 'unplaced',
      heading: 'somewhere to start.',
      subtitle: `complete a verified placement bout or rank ${rank} evaluation to claim your starting position on the rank ${rank} ladder.`,
    };
  }

  if (position === 1) {
    return {
      state: 'first-place',
      heading: 'well, now what?',
      subtitle: "everyone's looking at u now.",
    };
  }

  return {
    state: 'default',
    heading: "someone's in ur way.",
    subtitle: 'might wanna do something about that.',
  };
}

export interface DuelEligibilityResult {
  eligible: boolean;
  reason?: string;
  code:
    | 'eligible'
    | 'unplaced'
    | 'self'
    | 'wrong-rank'
    | 'rank-classified'
    | 'not-above'
    | 'out-of-reach'
    | 'challenger-unavailable'
    | 'target-on-leave'
    | 'target-cooldown'
    | 'target-inactive'
    | 'active-duel-exists';
}

export function evaluateDuelEligibility(params: {
  entries: readonly LadderEntry[];
  challengerId: string;
  targetId: string;
  activeDuels: readonly LadderDuelRecord[];
  policy?: LadderPolicyConfig;
}): DuelEligibilityResult {
  const {
    entries,
    challengerId,
    targetId,
    activeDuels,
    policy = DEFAULT_LADDER_POLICY,
  } = params;

  const challenger = entries.find((e) => e.id === challengerId);
  const target = entries.find((e) => e.id === targetId);

  if (!challenger) {
    return {
      eligible: false,
      code: 'unplaced',
      reason: 'you need an assigned ladder position before initiating a duel.',
    };
  }

  if (!target) {
    return {
      eligible: false,
      code: 'wrong-rank',
      reason: 'opponent is not placed on this rank ladder.',
    };
  }

  if (challenger.id === target.id) {
    return {
      eligible: false,
      code: 'self',
      reason: 'you cannot duel yourself.',
    };
  }

  if (challenger.rank === 'X' || target.rank === 'X') {
    return {
      eligible: false,
      code: 'rank-classified',
      reason: 'rank X standings are restricted.',
    };
  }

  if (challenger.rank !== target.rank) {
    return {
      eligible: false,
      code: 'wrong-rank',
      reason: `ladder duels stay within your assigned rank (${challenger.rank}).`,
    };
  }

  if (target.position >= challenger.position) {
    return {
      eligible: false,
      code: 'not-above',
      reason: 'you can only challenge competitors positioned above you.',
    };
  }

  const distance = challenger.position - target.position;
  if (distance > policy.maxChallengeReach) {
    return {
      eligible: false,
      code: 'out-of-reach',
      reason:
        policy.maxChallengeReach === 1
          ? `claim #${challenger.position - 1} first before challenging #${target.position}.`
          : `you can only challenge up to ${policy.maxChallengeReach} spots ahead.`,
    };
  }

  if (policy.enforceCooldowns && challenger.availability === 'cooldown') {
    return {
      eligible: false,
      code: 'challenger-unavailable',
      reason: challenger.cooldownLabel
        ? `duel cooldown active (${challenger.cooldownLabel}).`
        : 'your duel cooldown is currently active.',
    };
  }

  if (policy.respectApprovedAbsence && target.availability === 'on-leave') {
    return {
      eligible: false,
      code: 'target-on-leave',
      reason: `${target.displayName} is on approved absence.`,
    };
  }

  if (policy.enforceCooldowns && target.availability === 'cooldown') {
    return {
      eligible: false,
      code: 'target-cooldown',
      reason: target.cooldownLabel
        ? `${target.displayName} is on cooldown (${target.cooldownLabel}).`
        : `${target.displayName} is currently on post-duel cooldown.`,
    };
  }

  if (target.availability === 'inactive') {
    return {
      eligible: false,
      code: 'target-inactive',
      reason: `${target.displayName} is flagged inactive pending review.`,
    };
  }

  const hasExistingActive = activeDuels.some(
    (d) =>
      (d.status === 'Pending' || d.status === 'Scheduled' || d.status === 'Disputed') &&
      d.rank === challenger.rank &&
      (d.challengerId === challenger.id ||
        d.challengerId === target.id ||
        d.defenderId === target.id)
  );

  if (hasExistingActive) {
    return {
      eligible: false,
      code: 'active-duel-exists',
      reason: 'an active ladder duel is already underway for this matchup.',
    };
  }

  return { eligible: true, code: 'eligible' };
}

/**
 * Finds the member's immediate next opponent above them in their rank ladder.
 * If the direct spot above has an approved absence and `respectApprovedAbsence` is enabled,
 * it still surfaces the immediate spot while reporting eligibility transparently, or
 * selects the next eligible spot within `maxChallengeReach`.
 */
export function findNextOpponent(
  rankEntries: readonly LadderEntry[],
  currentEntryId: string
): LadderEntry | null {
  const sorted = [...rankEntries].sort((a, b) => a.position - b.position);
  const current = sorted.find((e) => e.id === currentEntryId);
  if (!current || current.position <= 1) return null;
  return sorted.find((e) => e.position === current.position - 1) ?? null;
}

/**
 * Resolves a verified ladder duel result:
 * - Challenger victory: exchanges challenger and defender ladder positions (e.g. #4 <-> #3).
 *   Combat rank is NEVER mutated (rank promotions remain governed by official evaluations).
 * - Defender victory (challenger defeat): positions remain unchanged.
 */
export function applyVerifiedDuelOutcome(params: {
  standings: Record<CombatRank, LadderEntry[]>;
  duel: LadderDuelRecord;
  winnerId: string;
}): Record<CombatRank, LadderEntry[]> {
  const { standings, duel, winnerId } = params;
  const rankList = standings[duel.rank];
  if (!rankList) return standings;

  // Defeat (defender wins) leaves ladder positions unchanged
  if (winnerId !== duel.challengerId) {
    return standings;
  }

  const challenger = rankList.find((e) => e.id === duel.challengerId);
  const defender = rankList.find((e) => e.id === duel.defenderId);
  if (!challenger || !defender) return standings;

  // Only swap if challenger is actually below defender
  if (challenger.position <= defender.position) {
    return standings;
  }

  const oldChallengerPos = challenger.position;
  const oldDefenderPos = defender.position;
  const delta = oldChallengerPos - oldDefenderPos;

  const updatedRankList = rankList
    .map((entry) => {
      if (entry.id === challenger.id) {
        return {
          ...entry,
          position: oldDefenderPos,
          movementDelta: delta,
          winStreak: (entry.winStreak ?? 0) + 1,
        };
      }
      if (entry.id === defender.id) {
        return {
          ...entry,
          position: oldChallengerPos,
          movementDelta: -delta,
          winStreak: 0,
        };
      }
      return entry;
    })
    .sort((a, b) => a.position - b.position);

  return {
    ...standings,
    [duel.rank]: updatedRankList,
  };
}

export interface NearbyLadderSlice {
  entries: LadderEntry[];
  leaderEntry: LadderEntry | null;
  showLeaderGap: boolean;
  spotsFromFirst: number | null;
  totalInRank: number;
  hasHiddenEntries: boolean;
}

/**
 * Builds the focused personal ladder view prioritizing immediate surroundings
 * (above, current, below) without overwhelming the member with the entire roster.
 */
export function buildNearbyLadderSlice(params: {
  rankEntries: readonly LadderEntry[];
  currentEntryId: string | null;
  expanded: boolean;
  radiusAbove?: number;
  radiusBelow?: number;
}): NearbyLadderSlice {
  const {
    rankEntries,
    currentEntryId,
    expanded,
    radiusAbove = 2,
    radiusBelow = 2,
  } = params;

  const sorted = [...rankEntries].sort((a, b) => a.position - b.position);
  const totalInRank = sorted.length;
  const currentIdx = currentEntryId
    ? sorted.findIndex((e) => e.id === currentEntryId)
    : -1;
  const current = currentIdx >= 0 ? sorted[currentIdx] : null;
  const spotsFromFirst = current ? Math.max(0, current.position - 1) : null;

  if (expanded || currentIdx === -1) {
    const entries = expanded ? sorted : sorted.slice(0, 5);
    return {
      entries,
      leaderEntry: null,
      showLeaderGap: false,
      spotsFromFirst,
      totalInRank,
      hasHiddenEntries: entries.length < totalInRank,
    };
  }

  let start = Math.max(0, currentIdx - radiusAbove);
  let end = Math.min(totalInRank, currentIdx + radiusBelow + 1);

  // Keep a balanced window of up to 5 nearby competitors when near top or bottom
  const targetWindow = Math.min(totalInRank, radiusAbove + radiusBelow + 1);
  if (end - start < targetWindow) {
    if (start === 0) {
      end = Math.min(totalInRank, targetWindow);
    } else if (end === totalInRank) {
      start = Math.max(0, totalInRank - targetWindow);
    }
  }

  const windowEntries = sorted.slice(start, end);
  const leaderEntry = start > 0 ? sorted[0] ?? null : null;
  const showLeaderGap = start > 1;

  return {
    entries: windowEntries,
    leaderEntry,
    showLeaderGap,
    spotsFromFirst,
    totalInRank,
    hasHiddenEntries: windowEntries.length + (leaderEntry ? 1 : 0) < totalInRank,
  };
}

export function getLadderEntryInitials(displayName: string): string {
  const clean = displayName.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase() || 'ZN';
}

/**
 * Seeds independent rank-specific ladders across D · C · B · A · S · SS · SSS · X.
 * Links real member records from DEMO_MEMBERS while giving each combat rank
 * a realistic, focused competitive ladder.
 */
export function buildInitialRankLadders(
  members: readonly MemberRecord[]
): Record<CombatRank, LadderEntry[]> {
  const byId = new Map(members.map((m) => [m.id, m]));
  const fromMember = (
    memberId: string,
    rank: CombatRank,
    position: number,
    movementDelta = 0,
    availability: LadderAvailabilityStatus = 'active',
    winStreak = 0
  ): LadderEntry => {
    const m = byId.get(memberId);
    return {
      id: `lad-${memberId}`,
      memberId,
      displayName: m?.displayName ?? memberId.replace(/^mem-/, ''),
      discordHandle: m?.discordHandle ?? memberId.replace(/^mem-/, ''),
      avatarUrl: m?.avatarUrl,
      avatarZoom: m?.avatarZoom,
      rank,
      position,
      movementDelta,
      availability,
      winStreak,
    };
  };

  return {
    D: [
      {
        id: 'lad-d-1',
        displayName: 'talo',
        discordHandle: 'talo.zn',
        rank: 'D',
        position: 1,
        movementDelta: 1,
        availability: 'active',
        winStreak: 2,
      },
      fromMember('mem-orion', 'D', 2, 0, 'active', 1),
      {
        id: 'lad-d-3',
        displayName: 'juno',
        discordHandle: 'juno.d',
        rank: 'D',
        position: 3,
        movementDelta: -1,
        availability: 'active',
      },
      {
        id: 'lad-d-4',
        displayName: 'cove',
        discordHandle: 'cove',
        rank: 'D',
        position: 4,
        movementDelta: 0,
        availability: 'active',
      },
    ],
    C: [
      {
        id: 'lad-c-1',
        displayName: 'arden',
        discordHandle: 'arden.zn',
        rank: 'C',
        position: 1,
        movementDelta: 0,
        availability: 'active',
        winStreak: 3,
      },
      fromMember('mem-lyra', 'C', 2, 1, 'active', 2),
      {
        id: 'lad-c-3',
        displayName: 'milo',
        discordHandle: 'milo.c',
        rank: 'C',
        position: 3,
        movementDelta: -1,
        availability: 'active',
      },
      {
        id: 'lad-c-4',
        displayName: 'senna',
        discordHandle: 'senna',
        rank: 'C',
        position: 4,
        movementDelta: 0,
        availability: 'on-leave',
        absenceNote: 'approved leave',
      },
    ],
    B: [
      fromMember('mem-kael', 'B', 1, 1, 'active', 3),
      {
        id: 'lad-b-2',
        displayName: 'dax',
        discordHandle: 'dax.zn',
        rank: 'B',
        position: 2,
        movementDelta: -1,
        availability: 'active',
      },
      {
        id: 'lad-b-3',
        displayName: 'elara',
        discordHandle: 'elara.gg',
        rank: 'B',
        position: 3,
        movementDelta: 1,
        availability: 'active',
        winStreak: 1,
      },
      {
        id: 'lad-b-4',
        displayName: 'rowan',
        discordHandle: 'rowan',
        rank: 'B',
        position: 4,
        movementDelta: 0,
        availability: 'active',
      },
      {
        id: 'lad-b-5',
        displayName: 'zayn',
        discordHandle: 'zayn.b',
        rank: 'B',
        position: 5,
        movementDelta: -1,
        availability: 'active',
      },
    ],
    A: [
      fromMember('mem-mira', 'A', 1, 0, 'active', 4),
      fromMember('mem-vale', 'A', 2, 1, 'active', 2),
      {
        id: 'lad-a-3',
        displayName: 'corin',
        discordHandle: 'corin.zn',
        rank: 'A',
        position: 3,
        movementDelta: -1,
        availability: 'active',
      },
      {
        id: 'lad-a-4',
        displayName: 'tessa',
        discordHandle: 'tessa',
        rank: 'A',
        position: 4,
        movementDelta: 1,
        availability: 'active',
      },
      {
        id: 'lad-a-5',
        displayName: 'nolan',
        discordHandle: 'nolan.a',
        rank: 'A',
        position: 5,
        movementDelta: 0,
        availability: 'on-leave',
        absenceNote: 'approved leave',
      },
    ],
    S: [
      {
        id: 'lad-s-1',
        displayName: 'kaede',
        discordHandle: 'kaede.zn',
        avatarUrl: GENERATED_ASSETS.avatarKestrel,
        rank: 'S',
        position: 1,
        movementDelta: 0,
        availability: 'active',
        winStreak: 5,
      },
      {
        id: 'lad-s-2',
        displayName: 'ren',
        discordHandle: 'ren.s',
        rank: 'S',
        position: 2,
        movementDelta: 1,
        availability: 'active',
        winStreak: 2,
      },
      {
        id: 'lad-s-3',
        displayName: 'nyx',
        discordHandle: 'nyx.zn',
        avatarUrl: GENERATED_ASSETS.avatarSoren,
        rank: 'S',
        position: 3,
        movementDelta: -1,
        availability: 'active',
        winStreak: 1,
      },
      fromMember('mem-rev', 'S', 4, 1, 'active', 2),
      {
        id: 'lad-s-5',
        displayName: 'torin',
        discordHandle: 'torin.gg',
        rank: 'S',
        position: 5,
        movementDelta: 1,
        availability: 'active',
      },
      {
        id: 'lad-s-6',
        displayName: 'ashen',
        discordHandle: 'ashen.s',
        rank: 'S',
        position: 6,
        movementDelta: -1,
        availability: 'active',
      },
      {
        id: 'lad-s-7',
        displayName: 'veyra',
        discordHandle: 'veyra',
        rank: 'S',
        position: 7,
        movementDelta: 0,
        availability: 'on-leave',
        absenceNote: 'approved absence',
      },
      {
        id: 'lad-s-8',
        displayName: 'hale',
        discordHandle: 'hale.zn',
        rank: 'S',
        position: 8,
        movementDelta: 0,
        availability: 'active',
      },
    ],
    SS: [
      fromMember('mem-soren', 'SS', 1, 0, 'active', 6),
      {
        id: 'lad-ss-2',
        displayName: 'cassian',
        discordHandle: 'cassian.zn',
        rank: 'SS',
        position: 2,
        movementDelta: 1,
        availability: 'active',
        winStreak: 2,
      },
      {
        id: 'lad-ss-3',
        displayName: 'noct',
        discordHandle: 'noct.ss',
        rank: 'SS',
        position: 3,
        movementDelta: -1,
        availability: 'active',
      },
      {
        id: 'lad-ss-4',
        displayName: 'ilias',
        discordHandle: 'ilias',
        rank: 'SS',
        position: 4,
        movementDelta: 0,
        availability: 'active',
      },
    ],
    SSS: [
      fromMember('mem-kestrel', 'SSS', 1, 0, 'active', 7),
      {
        id: 'lad-sss-2',
        displayName: 'solis',
        discordHandle: 'solis.zn',
        rank: 'SSS',
        position: 2,
        movementDelta: 0,
        availability: 'active',
        winStreak: 3,
      },
      {
        id: 'lad-sss-3',
        displayName: 'vesper',
        discordHandle: 'vesper',
        rank: 'SSS',
        position: 3,
        movementDelta: 0,
        availability: 'active',
      },
    ],
    X: [fromMember('mem-vexis', 'X', 1, 0, 'active')],
  };
}

export const INITIAL_LADDER_DUELS: LadderDuelRecord[] = [
  {
    id: 'ld-1',
    rank: 'S',
    challengerId: 'lad-s-5',
    challengerName: 'torin',
    challengerPosition: 5,
    defenderId: 'lad-mem-rev',
    defenderName: 'rev',
    defenderPosition: 4,
    format: 'Best of 3',
    createdAt: '2026-12-09',
    scheduledWindow: 'thu · 20:30 utc',
    note: 'defending position #4 on the rank S ladder.',
    status: 'Pending',
  },
];
