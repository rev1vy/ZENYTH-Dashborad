import type { CombatChallenge, CombatRank, MemberRecord } from '../types/zenyth';
import { compareRanks } from './zenyth-logic';

export type CombatTab = 'overview' | 'matches' | 'evaluations';

export interface CombatTabOption {
  key: CombatTab;
  label: string;
}

export const COMBAT_TAB_OPTIONS: readonly CombatTabOption[] = [
  { key: 'overview', label: 'history' },
  { key: 'matches', label: 'matches' },
  { key: 'evaluations', label: 'evaluations' },
] as const;

export interface RankHistoryEntry {
  id: string;
  rank: CombatRank;
  date: string;
  title: string;
  detail: string;
  verifiedBy?: string;
}

/**
 * Preserves the exact official promotion records established in the demo member fixture.
 */
export const DEMO_RANK_HISTORY: readonly RankHistoryEntry[] = [
  {
    id: 'rh-s',
    rank: 'S',
    date: '2026-09-18',
    title: 'Attained Rank S',
    detail: 'Verified promotion bout under Rank Tester mira (Demo Fixture)',
    verifiedBy: 'mira',
  },
  {
    id: 'rh-a',
    rank: 'A',
    date: '2026-04-22',
    title: 'Attained Rank A',
    detail: 'Promoted following Spring Cycle evaluation series',
  },
  {
    id: 'rh-b',
    rank: 'B',
    date: '2025-11-10',
    title: 'Attained Rank B',
    detail: 'Completed initial bracket placement trials',
  },
] as const;

export function getCompetitiveIdentityCopy(rank: CombatRank): string {
  switch (rank) {
    case 'D':
      return 'everybody starts somewhere.';
    case 'C':
      return 'getting warmed up.';
    case 'B':
      return 'starting to look serious.';
    case 'A':
      return 'right at the door.';
    case 'S':
      return 'not bad actually.';
    case 'SS':
      return 'okay, relax.';
    case 'SSS':
      return 'genuinely unfair.';
    case 'X':
      return 'redacted.';
  }
}

export type ExploredRankRelation = 'current' | 'attained' | 'above' | 'classified';

export function getExploredRankRelationship(
  exploredRank: CombatRank,
  currentRank: CombatRank
): { relation: ExploredRankRelation; label: string } {
  if (exploredRank === currentRank) {
    return { relation: 'current', label: 'your rank' };
  }
  if (exploredRank === 'X') {
    return { relation: 'classified', label: 'classified' };
  }
  const diff = compareRanks(exploredRank, currentRank);
  if (diff < 0) {
    return { relation: 'attained', label: 'passed' };
  }
  return { relation: 'above', label: 'ahead' };
}

const X_RANK_WHISPERS = [
  'what are u looking for?',
  'still classified.',
  'nice try though.',
  'nothing else to see here.',
] as const;

export function getXRankWhisper(interactionCount: number): string {
  const safeIndex = Math.abs(Math.floor(interactionCount)) % X_RANK_WHISPERS.length;
  return X_RANK_WHISPERS[safeIndex];
}

export interface ClassifiedChallenges {
  incomingOpen: CombatChallenge[];
  outgoingOpen: CombatChallenge[];
  scheduled: CombatChallenge[];
  completed: CombatChallenge[];
}

export function classifyChallenges(
  challenges: readonly CombatChallenge[],
  currentMemberName: string
): ClassifiedChallenges {
  const normalizedMe = currentMemberName.trim().toLowerCase();
  const incomingOpen: CombatChallenge[] = [];
  const outgoingOpen: CombatChallenge[] = [];
  const scheduled: CombatChallenge[] = [];
  const completed: CombatChallenge[] = [];

  for (const ch of challenges) {
    const isTarget = ch.targetName.trim().toLowerCase() === normalizedMe;
    if (ch.status === 'Open') {
      if (isTarget) {
        incomingOpen.push(ch);
      } else {
        outgoingOpen.push(ch);
      }
    } else if (ch.status === 'Accepted') {
      scheduled.push(ch);
    } else {
      completed.push(ch);
    }
  }

  return { incomingOpen, outgoingOpen, scheduled, completed };
}

export interface ResolvedCombatPerson {
  name: string;
  avatarUrl?: string;
  initials: string;
  rank?: CombatRank;
}

/**
 * Resolves avatar and rank from existing member records (and prepares cleanly
 * for linked Discord avatars without fabricating nonexistent URLs).
 */
export function resolveCombatPerson(
  name: string,
  members: readonly MemberRecord[]
): ResolvedCombatPerson {
  const cleanName = name.trim();
  const normalized = cleanName.toLowerCase();
  const matched = members.find(
    (m) =>
      m.displayName.toLowerCase() === normalized ||
      m.discordHandle.toLowerCase() === normalized
  );

  const words = cleanName.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : cleanName.slice(0, 2).toUpperCase() || 'ZN';

  return {
    name: matched?.displayName ?? cleanName,
    avatarUrl: matched?.avatarUrl,
    initials,
    rank: matched?.combatRank,
  };
}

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

export function formatCombatDate(isoDate: string, includeYear = false): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate.toLowerCase();
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = SHORT_MONTHS[monthIdx];
  if (!month || !Number.isFinite(day)) return isoDate.toLowerCase();
  return includeYear ? `${month} ${day}, ${year}` : `${month} ${day}`;
}
