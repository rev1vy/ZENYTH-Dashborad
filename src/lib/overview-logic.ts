import type {
  AnnouncementItem,
  CombatChallenge,
  EvaluationRecord,
  MemberRecord,
  MeritSubmission,
  RouteId,
  TrainingSession,
  ZenythEvent,
} from '../types/zenyth';
import type { LadderDuelRecord } from './ladder-logic';
import { resolveAnnouncementAuthor } from './announcements-logic';
import { DAILY_REWARD_SCHEDULE } from './daily-rewards-service';

export { DAILY_REWARD_SCHEDULE };

// ============================================================================
// 1. CONTEXTUAL GREETING SYSTEM (Session-stable, dry Zenyth personality)
// ============================================================================

export type GreetingContextKey =
  | 'default'
  | 'inactivity'
  | 'frequent'
  | 'late-night'
  | 'competitive';

export interface ContextualGreeting {
  key: GreetingContextKey;
  headline: string;
  subtext: string;
}

export interface GreetingSignals {
  /** Local hour 0..23 */
  hour: number;
  /** Whole days since last recorded visit, or null if unknown / first visit */
  daysSinceLastVisit: number | null;
  /** Whole minutes since last recorded visit, or null if unknown / first visit */
  minutesSinceLastVisit: number | null;
  /** Whether the member has a pending incoming ladder duel or scheduled evaluation */
  hasActiveCompetitiveItem: boolean;
}

export const GREETING_PRESETS: Record<GreetingContextKey, ContextualGreeting> = {
  default: {
    key: 'default',
    headline: "look who's back.",
    subtext: 'alr what are we doing today?',
  },
  inactivity: {
    key: 'inactivity',
    headline: "you're alive?",
    subtext: 'we were beginning to wonder.',
  },
  frequent: {
    key: 'frequent',
    headline: 'not you again.',
    subtext: "weren't you here like 5 minutes ago?",
  },
  'late-night': {
    key: 'late-night',
    headline: 'still awake?',
    subtext: 'the sleep schedule is beyond saving.',
  },
  competitive: {
    key: 'competitive',
    headline: 'another day, another duel.',
    subtext: 'surely we win this time.',
  },
};

/**
 * Deterministically picks the most contextually accurate greeting from real
 * visit & activity signals. Falls back to default when signals are absent.
 */
export function selectContextualGreeting(signals: GreetingSignals): ContextualGreeting {
  if (signals.daysSinceLastVisit !== null && signals.daysSinceLastVisit >= 7) {
    return GREETING_PRESETS.inactivity;
  }

  if (signals.minutesSinceLastVisit !== null && signals.minutesSinceLastVisit <= 15) {
    return GREETING_PRESETS.frequent;
  }

  if (signals.hour >= 0 && signals.hour < 5) {
    return GREETING_PRESETS['late-night'];
  }

  if (signals.hasActiveCompetitiveItem) {
    return GREETING_PRESETS.competitive;
  }

  return GREETING_PRESETS.default;
}

const SESSION_GREETING_KEY = 'zenyth_overview_session_greeting_v1';
const LAST_VISIT_TS_KEY = 'zenyth_overview_last_visit_ts_v1';

/**
 * Resolves a session-stable greeting once per browser session so navigating
 * between pages or re-rendering never randomly swaps the greeting text.
 */
export function resolveSessionGreeting(hasActiveCompetitiveItem: boolean): ContextualGreeting {
  if (typeof window === 'undefined') {
    return selectContextualGreeting({
      hour: 14,
      daysSinceLastVisit: null,
      minutesSinceLastVisit: null,
      hasActiveCompetitiveItem,
    });
  }

  try {
    const cachedKey = window.sessionStorage.getItem(SESSION_GREETING_KEY) as GreetingContextKey | null;
    if (cachedKey && cachedKey in GREETING_PRESETS) {
      return GREETING_PRESETS[cachedKey];
    }
  } catch {
    // Ignore restricted sessionStorage contexts
  }

  const now = Date.now();
  let daysSinceLastVisit: number | null = null;
  let minutesSinceLastVisit: number | null = null;

  try {
    const rawLast = window.localStorage.getItem(LAST_VISIT_TS_KEY);
    if (rawLast) {
      const parsed = Number(rawLast);
      if (Number.isFinite(parsed) && parsed > 0 && now >= parsed) {
        const diffMs = now - parsed;
        minutesSinceLastVisit = Math.floor(diffMs / 60_000);
        daysSinceLastVisit = Math.floor(diffMs / 86_400_000);
      }
    }
    window.localStorage.setItem(LAST_VISIT_TS_KEY, String(now));
  } catch {
    // Ignore storage quota / privacy restrictions
  }

  const greeting = selectContextualGreeting({
    hour: new Date(now).getHours(),
    daysSinceLastVisit,
    minutesSinceLastVisit,
    hasActiveCompetitiveItem,
  });

  try {
    window.sessionStorage.setItem(SESSION_GREETING_KEY, greeting.key);
  } catch {
    // Ignore
  }

  return greeting;
}

// ============================================================================
// 2. DAILY REWARDS 7-DAY TRACK (Honest, distinct ZT + XP reward values)
// ============================================================================

export interface DailyRewardSlot {
  day: number;
  tokens: number;
  xp: number;
  status: 'claimed' | 'today' | 'upcoming';
  isMilestone: boolean;
}

export interface DailyRewardTrack {
  slots: DailyRewardSlot[];
  currentDay: number;
  todayReward: DailyRewardSlot;
  streakDays: number;
  claimedToday: boolean;
  milestoneNote: string | null;
}

/**
 * Builds the 7-day daily reward cycle state strictly from confirmed streak and
 * claimedToday values. Never fabricates unconfirmed grants.
 */
export function buildDailyRewardTrack(
  streakDays: number,
  claimedToday: boolean
): DailyRewardTrack {
  const safeStreak = Math.max(0, Math.floor(streakDays));
  // Completed days within the current 7-day cycle
  const completedInCycle = claimedToday
    ? safeStreak === 0
      ? 1
      : ((safeStreak - 1) % 7) + 1
    : safeStreak % 7;

  const currentDay = claimedToday ? completedInCycle : (completedInCycle % 7) + 1;

  const slots: DailyRewardSlot[] = DAILY_REWARD_SCHEDULE.map((cfg) => {
    let status: DailyRewardSlot['status'];
    if (claimedToday) {
      status = cfg.day <= completedInCycle ? 'claimed' : 'upcoming';
    } else if (cfg.day <= completedInCycle) {
      status = 'claimed';
    } else if (cfg.day === currentDay) {
      status = 'today';
    } else {
      status = 'upcoming';
    }

    return {
      day: cfg.day,
      tokens: cfg.tokens,
      xp: cfg.xp,
      status,
      isMilestone: cfg.day === 7,
    };
  });

  const todayReward = slots.find((s) => s.day === currentDay) ?? slots[0];

  let milestoneNote: string | null = null;
  if (safeStreak >= 7) {
    milestoneNote = 'full week locked in. genuinely impressive.';
  } else if (safeStreak >= 5) {
    milestoneNote = 'a surprisingly consistent individual.';
  } else if (safeStreak >= 3) {
    milestoneNote = 'keeping the streak alive.';
  }

  return {
    slots,
    currentDay,
    todayReward,
    streakDays: safeStreak,
    claimedToday,
    milestoneNote,
  };
}

/**
 * Computes the confirmed horizontal connector progress ratio (0..1) across
 * the 7 circular day nodes so the connecting line advances strictly on confirmed claims.
 */
export function computeTrackProgressPercent(slots: readonly DailyRewardSlot[]): number {
  if (slots.length <= 1) return 0;
  let highestClaimedIdx = -1;
  for (let i = 0; i < slots.length; i += 1) {
    if (slots[i].status === 'claimed') {
      highestClaimedIdx = i;
    }
  }
  if (highestClaimedIdx <= 0) return 0;
  return Math.min(1, highestClaimedIdx / (slots.length - 1));
}

// ============================================================================
// 3. UP NEXT — PERSONALIZED PRIORITY ACTIVITIES WITH SMOOTH FILTERING
// ============================================================================

export type UpNextKind = 'challenge' | 'evaluation' | 'event' | 'academy';
export type UpNextFilterKey = 'all' | 'ladder' | 'events' | 'academy';

export const UP_NEXT_FILTER_TABS: readonly { key: UpNextFilterKey; label: string }[] = [
  { key: 'all', label: 'all' },
  { key: 'ladder', label: 'ladder' },
  { key: 'events', label: 'events' },
  { key: 'academy', label: 'academy' },
] as const;

export interface UpNextItem {
  id: string;
  kind: UpNextKind;
  filterGroup: Exclude<UpNextFilterKey, 'all'>;
  title: string;
  subtitle: string;
  meta: string;
  route: RouteId;
  actionLabel: string;
  personName?: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  eventId?: string;
}

export interface UpNextInput {
  memberId: string;
  memberName: string;
  challenges: CombatChallenge[];
  ladderDuels?: LadderDuelRecord[];
  evaluations: EvaluationRecord[];
  events: ZenythEvent[];
  trainingSessions: TrainingSession[];
  members?: readonly MemberRecord[];
  limit?: number;
}

function cleanDemoSuffix(text: string): string {
  return text
    .replace(/\s*\(demo fixture\)/gi, '')
    .replace(/\s*\(demo\)/gi, '')
    .replace(/^zenyth\s+/i, '')
    .trim();
}

function findMemberByName(
  name: string | undefined,
  members?: readonly MemberRecord[]
): MemberRecord | undefined {
  if (!name || !members || members.length === 0) return undefined;
  const lower = name.trim().toLowerCase();
  return members.find(
    (m) =>
      m.displayName.toLowerCase() === lower ||
      m.discordHandle.toLowerCase() === lower ||
      m.robloxHandle.toLowerCase() === lower
  );
}

/**
 * Selects the highest-priority upcoming personal items without flooding the
 * Overview page with administrative queues. Prefers Ladder duel framing and
 * resolves real member Discord avatars wherever an activity involves a person.
 */
export function buildUpNextItems(input: UpNextInput): UpNextItem[] {
  const {
    memberId,
    memberName,
    challenges,
    ladderDuels,
    evaluations,
    events,
    trainingSessions,
    members,
    limit = 4,
  } = input;
  const items: UpNextItem[] = [];

  // 1. Incoming / scheduled Ladder duel targeting or involving the current member
  const activeLadderDuel = ladderDuels?.find(
    (d) =>
      (d.status === 'Pending' || d.status === 'Scheduled') &&
      (d.defenderName.toLowerCase() === memberName.toLowerCase() ||
        d.challengerName.toLowerCase() === memberName.toLowerCase())
  );

  if (activeLadderDuel) {
    const isIncoming =
      activeLadderDuel.defenderName.toLowerCase() === memberName.toLowerCase();
    const opponentName = isIncoming
      ? activeLadderDuel.challengerName
      : activeLadderDuel.defenderName;
    const opponent = findMemberByName(opponentName, members);

    items.push({
      id: `up-ladder-${activeLadderDuel.id}`,
      kind: 'challenge',
      filterGroup: 'ladder',
      title: isIncoming
        ? `${opponentName.toLowerCase()} wants your ladder spot.`
        : `ladder duel with ${opponentName.toLowerCase()}`,
      subtitle: isIncoming
        ? 'apparently someone woke up feeling confident.'
        : 'rank points on the line. no pressure.',
      meta: `rank ${activeLadderDuel.rank} · ${activeLadderDuel.format.toLowerCase()}`,
      route: 'ladder',
      actionLabel: 'open ladder',
      personName: opponent?.displayName ?? opponentName,
      avatarUrl: opponent?.avatarUrl,
      avatarZoom: opponent?.avatarZoom,
    });
  } else {
    // Fallback to open challenge fixture when ladder duels aren't provided
    const incomingChallenge = challenges.find(
      (c) =>
        c.status === 'Open' &&
        c.targetName.toLowerCase() === memberName.toLowerCase()
    );
    if (incomingChallenge) {
      const challenger = findMemberByName(incomingChallenge.challengerName, members);
      items.push({
        id: `up-chl-${incomingChallenge.id}`,
        kind: 'challenge',
        filterGroup: 'ladder',
        title: `${incomingChallenge.challengerName.toLowerCase()} wants a ladder duel.`,
        subtitle: 'apparently someone woke up feeling confident.',
        meta: incomingChallenge.format.toLowerCase(),
        route: 'ladder',
        actionLabel: 'open ladder',
        personName: challenger?.displayName ?? incomingChallenge.challengerName,
        avatarUrl: challenger?.avatarUrl,
        avatarZoom: challenger?.avatarZoom,
      });
    }
  }

  // 2. Scheduled rank evaluation for the current member
  const scheduledEval = evaluations.find(
    (ev) => ev.memberId === memberId && ev.status === 'Scheduled'
  );
  if (scheduledEval) {
    const formattedSchedule = scheduledEval.scheduledAt.replace(
      /\b(\d{4}-\d{2}-\d{2})\b/,
      (_, iso: string) => formatShortDate(iso)
    );
    const tester = findMemberByName(scheduledEval.testerName, members);
    items.push({
      id: `up-eval-${scheduledEval.id}`,
      kind: 'evaluation',
      filterGroup: 'ladder',
      title: 'your next evaluation',
      subtitle: "alr let's see what you've got.",
      meta: `${scheduledEval.currentRank} → ${scheduledEval.targetRank} · ${formattedSchedule.toLowerCase()}`,
      route: 'combat',
      actionLabel: 'view evaluation',
      personName: tester?.displayName ?? scheduledEval.testerName,
      avatarUrl: tester?.avatarUrl,
      avatarZoom: tester?.avatarZoom,
    });
  }

  // 3. Highest-priority upcoming / registered event
  const activeEvents = events.filter((e) => e.status !== 'Completed');
  const topEvent = activeEvents.find((e) => e.registered) ?? activeEvents[0];
  if (topEvent) {
    const cleanTitle = cleanDemoSuffix(topEvent.title).toLowerCase();
    items.push({
      id: `up-evt-${topEvent.id}`,
      kind: 'event',
      filterGroup: 'events',
      title: cleanTitle,
      subtitle: 'there goes your weekend.',
      meta: topEvent.registered ? 'registered' : topEvent.status.toLowerCase(),
      route: 'events',
      actionLabel: 'view event',
      eventId: topEvent.id,
    });
  }

  // 4. Enrolled upcoming Academy training session
  const enrolledSession = trainingSessions.find((s) => s.enrolled) ?? trainingSessions[0];
  if (enrolledSession) {
    const trainer = findMemberByName(enrolledSession.trainerName, members);
    items.push({
      id: `up-aca-${enrolledSession.id}`,
      kind: 'academy',
      filterGroup: 'academy',
      title: 'training session coming up',
      subtitle: 'surely we learn something today.',
      meta: `${enrolledSession.scheduledAt.toLowerCase()} · with ${enrolledSession.trainerName.toLowerCase()}`,
      route: 'academy',
      actionLabel: 'open academy',
      personName: trainer?.displayName ?? enrolledSession.trainerName,
      avatarUrl: trainer?.avatarUrl,
      avatarZoom: trainer?.avatarZoom,
    });
  }

  return items.slice(0, limit);
}

/**
 * Filters Up Next activity capsules by category without mutating item ordering
 * so FLIP layout transitions glide existing rows cleanly into their new slots.
 */
export function filterUpNextItems(
  items: readonly UpNextItem[],
  filter: UpNextFilterKey,
  allLimit = 3
): UpNextItem[] {
  if (filter === 'all') {
    return items.slice(0, allLimit);
  }
  return items.filter((item) => item.filterGroup === filter);
}

// ============================================================================
// 4. WHAT'D I MISS? — LIGHTWEIGHT CLAN UPDATES (OFFICIAL COPY UNMODIFIED)
// ============================================================================

export interface RecentUpdateItem {
  id: string;
  kind: 'announcement' | 'activity';
  title: string;
  meta: string;
  timestamp: string;
  unread: boolean;
  route: RouteId;
  announcementId?: string;
  authorName?: string;
  authorAvatarUrl?: string;
  authorAvatarZoom?: boolean;
  authorInitials?: string;
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (monthIdx < 0 || monthIdx > 11 || !Number.isFinite(day)) return isoDate;
  return `${monthNames[monthIdx]} ${day}`;
}

/**
 * Selects the latest meaningful announcements (preserving official titles and
 * content verbatim) with real Discord author avatars, and optionally appends a
 * relevant member activity update.
 */
export function selectRecentUpdates(params: {
  announcements: AnnouncementItem[];
  meritSubmissions: MeritSubmission[];
  currentMemberId: string;
  members?: readonly MemberRecord[];
  limit?: number;
}): RecentUpdateItem[] {
  const { announcements, meritSubmissions, currentMemberId, members = [], limit = 4 } = params;

  const announcementUpdates: RecentUpdateItem[] = announcements
    .slice(0, Math.min(3, limit))
    .map((ann) => {
      const resolvedAuthor = resolveAnnouncementAuthor(ann, members);
      const matchedMember = findMemberByName(resolvedAuthor.displayName, members);
      return {
        id: `upd-ann-${ann.id}`,
        kind: 'announcement',
        title: ann.title,
        meta: ann.discordChannelRef,
        timestamp: formatShortDate(ann.publishedAt),
        unread: !ann.read,
        route: 'announcements',
        announcementId: ann.id,
        authorName: resolvedAuthor.displayName,
        authorAvatarUrl: resolvedAuthor.avatarUrl,
        authorAvatarZoom: matchedMember?.avatarZoom,
        authorInitials: resolvedAuthor.initials,
      };
    });

  const remaining = limit - announcementUpdates.length;
  if (remaining <= 0) {
    return announcementUpdates;
  }

  const memberMerit = meritSubmissions
    .filter((m) => m.memberId === currentMemberId)
    .slice(0, remaining)
    .map<RecentUpdateItem>((m) => {
      const reviewer = findMemberByName(m.reviewedBy, members);
      return {
        id: `upd-merit-${m.id}`,
        kind: 'activity',
        title: `${m.questTitle} — ${m.status.toLowerCase()}`,
        meta: m.reviewedBy ? `verified by ${m.reviewedBy}` : 'merit log',
        timestamp: formatShortDate(m.submittedAt),
        unread: m.status === 'Returned',
        route: 'merit',
        authorName: reviewer?.displayName ?? m.reviewedBy,
        authorAvatarUrl: reviewer?.avatarUrl,
        authorAvatarZoom: reviewer?.avatarZoom,
      };
    });

  return [...announcementUpdates, ...memberMerit].slice(0, limit);
}
