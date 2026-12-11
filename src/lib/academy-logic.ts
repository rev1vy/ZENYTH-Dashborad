import type {
  CombatRank,
  MemberRecord,
  TrainerProfile,
  TrainingSession,
} from '../types/zenyth';
import { RANK_ORDER } from './zenyth-logic';

export type AcademyTab =
  | 'sessions'
  | 'trainers'
  | 'requests'
  | 'resources'
  | 'trainer-desk';

export interface AcademyTabOption {
  key: AcademyTab;
  label: string;
}

export const BASE_ACADEMY_TABS: readonly AcademyTabOption[] = [
  { key: 'sessions', label: 'sessions' },
  { key: 'trainers', label: 'trainers' },
  { key: 'requests', label: 'requests' },
  { key: 'resources', label: 'resources' },
] as const;

export interface SessionEligibilityResult {
  eligible: boolean;
  state: 'reserved' | 'available' | 'full' | 'ineligible';
  buttonLabel: string;
  helperCopy: string | null;
}

/**
 * Parses a rank range label like "B – S", "D – B", or "A – SSS" against RANK_ORDER.
 * Returns null if unrestricted / unrecognized so we never block valid sessions erroneously.
 */
export function parseRankRange(
  rangeLabel: string
): { minIdx: number; maxIdx: number } | null {
  const cleaned = rangeLabel.trim().toUpperCase();
  if (!cleaned || cleaned === 'ALL' || cleaned.includes('ALL RANKS')) return null;

  const parts = cleaned.split(/[–—-]/).map((p) => p.trim());
  if (parts.length === 1) {
    const idx = RANK_ORDER.indexOf(parts[0] as CombatRank);
    return idx >= 0 ? { minIdx: idx, maxIdx: idx } : null;
  }
  if (parts.length === 2) {
    const startIdx = RANK_ORDER.indexOf(parts[0] as CombatRank);
    const endIdx = RANK_ORDER.indexOf(parts[1] as CombatRank);
    if (startIdx >= 0 && endIdx >= 0) {
      return {
        minIdx: Math.min(startIdx, endIdx),
        maxIdx: Math.max(startIdx, endIdx),
      };
    }
  }
  return null;
}

export function isRankEligibleForSession(
  recommendedRanks: string,
  memberRank: CombatRank
): boolean {
  const range = parseRankRange(recommendedRanks);
  if (!range) return true;
  const memberIdx = RANK_ORDER.indexOf(memberRank);
  if (memberIdx < 0) return true;
  return memberIdx >= range.minIdx && memberIdx <= range.maxIdx;
}

export function evaluateSessionEligibility(
  session: TrainingSession,
  memberRank: CombatRank
): SessionEligibilityResult {
  if (session.enrolled) {
    return {
      eligible: true,
      state: 'reserved',
      buttonLabel: 'reserved',
      helperCopy: null,
    };
  }

  if (session.seatsTaken >= session.seatLimit) {
    return {
      eligible: false,
      state: 'full',
      buttonLabel: 'full',
      helperCopy: 'apparently everyone has a skill issue.',
    };
  }

  const rankOk = isRankEligibleForSession(session.recommendedRanks, memberRank);
  if (!rankOk) {
    return {
      eligible: false,
      state: 'ineligible',
      buttonLabel: `ranks ${session.recommendedRanks}`,
      helperCopy: `open to ranks ${session.recommendedRanks}`,
    };
  }

  return {
    eligible: true,
    state: 'available',
    buttonLabel: 'reserve',
    helperCopy: null,
  };
}

export function partitionAcademySessions(sessions: readonly TrainingSession[]): {
  bookedFeatured: TrainingSession | null;
  moreSessions: TrainingSession[];
} {
  const booked = sessions.filter((s) => s.enrolled);
  const unbooked = sessions.filter((s) => !s.enrolled);
  const bookedFeatured = booked[0] ?? null;
  const remainingBooked = booked.slice(1);

  return {
    bookedFeatured,
    moreSessions: [...remainingBooked, ...unbooked],
  };
}

export interface ResolvedTrainerIdentity {
  name: string;
  rank?: CombatRank;
  avatarUrl?: string;
  initials: string;
  memberId?: string;
  verifiedRole: string;
  availability?: TrainerProfile['availability'];
  specialty?: string;
  sessionsHosted?: number;
}

/**
 * Resolves trainer identity from existing trainer fixtures & member records
 * (ready for linked Discord profile pictures without fabricating URLs or presence).
 */
export function resolveTrainerIdentity(
  trainerName: string,
  trainers: readonly TrainerProfile[],
  members: readonly MemberRecord[]
): ResolvedTrainerIdentity {
  const clean = trainerName.trim();
  const normalized = clean.toLowerCase();

  const trainer = trainers.find((t) => t.name.toLowerCase() === normalized);
  const member = members.find(
    (m) =>
      m.displayName.toLowerCase() === normalized ||
      m.discordHandle.toLowerCase() === normalized
  );

  const words = clean.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : clean.slice(0, 2).toUpperCase() || 'ZN';

  return {
    name: trainer?.name ?? member?.displayName ?? clean,
    rank: trainer?.rank ?? member?.combatRank,
    avatarUrl: trainer?.avatarUrl ?? member?.avatarUrl,
    initials,
    memberId: member?.id,
    verifiedRole: member?.orgRole ?? 'Verified Trainer',
    availability: trainer?.availability,
    specialty: trainer?.specialty,
    sessionsHosted: trainer?.sessionsHosted,
  };
}

export interface AcademyResourceItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  kind: 'checklist' | 'guide';
}

/**
 * Preserves the exact existing Academy learning resources without fabricating additional content.
 */
export const EXISTING_ACADEMY_RESOURCES: readonly AcademyResourceItem[] = [
  {
    id: 'res-eval-readiness',
    title: 'Evaluation Readiness Checklist (Provisional)',
    category: 'Fundamentals',
    summary:
      'How to prepare replay packets, confirm linked identities, and coordinate with assigned Rank Testers.',
    kind: 'checklist',
  },
  {
    id: 'res-sparring-etiquette',
    title: 'Academy Sparring Etiquette & Review Protocol',
    category: 'Culture',
    summary:
      'Structured feedback norms for constructive peer sparring across all Zenyth brackets.',
    kind: 'guide',
  },
] as const;

export const EXISTING_TRAINER_FEEDBACK = {
  trainerName: 'soren',
  trainerRank: 'SS' as CombatRank,
  date: '2026-11-26',
  note: 'Strong discipline in opening neutral exchanges. Prioritize resetting tempo immediately after defensive recoveries before committing to counter-pressure.',
} as const;

const SHORT_MONTHS = [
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
] as const;

export function formatAcademyDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate.toLowerCase();
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = SHORT_MONTHS[monthIdx];
  if (!month || !Number.isFinite(day)) return isoDate.toLowerCase();
  return `${month} ${day}`;
}
