import type { CombatRank, MemberRecord } from '../types/zenyth';
import type { LadderEntry } from './ladder-logic';
import { compareRanks } from './zenyth-logic';

export type RankingsRankFilter = 'ALL' | CombatRank;

export const RANKINGS_FILTER_ORDER: readonly RankingsRankFilter[] = [
  'ALL',
  'X',
  'SSS',
  'SS',
  'S',
  'A',
  'B',
  'C',
  'D',
];

export interface ClanRankingRow {
  memberId: string;
  displayName: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  combatRank: CombatRank;
  /** Authoritative clan-wide position (1-indexed), preserved across filters and search */
  overallPosition: number;
  /** Verified position inside the member's own rank ladder (null for classified Rank X or unplaced) */
  rankLadderPosition: number | null;
  /** Verified movement delta from competitive standings (0 = steady, >0 = climbed, <0 = slipped) */
  movementDelta: number;
  /** Redacted for Rank X */
  isClassified: boolean;
  isCurrentMember: boolean;
  /** Optional safe public title (never confidential clearance) */
  publicTitle?: string;
  winRate?: number;
  matchesPlayed?: number;
}

/**
 * Builds the authoritative clan-wide Rankings table.
 * Default ordering: competitive rank descending (X -> SSS -> SS -> S -> A -> B -> C -> D),
 * followed by verified placement within that rank's ladder, then leaderboard position / rating.
 * Strictly strips confidential fields and respects Rank X classification/redaction.
 */
export function buildClanRankings(params: {
  members: readonly MemberRecord[];
  ladderStandings: Record<CombatRank, LadderEntry[]>;
  currentMemberId: string;
}): ClanRankingRow[] {
  const { members, ladderStandings, currentMemberId } = params;

  const lookupLadder = (member: MemberRecord): LadderEntry | undefined => {
    const entries = ladderStandings[member.combatRank] ?? [];
    return entries.find(
      (e) =>
        e.memberId === member.id ||
        e.displayName.toLowerCase() === member.displayName.toLowerCase()
    );
  };

  const decorated = members
    .filter((m) => m.membershipStatus !== 'Suspended')
    .map((member) => {
      const ladderEntry = member.combatRank === 'X' ? undefined : lookupLadder(member);
      return {
        member,
        rankLadderPosition: ladderEntry?.position ?? null,
        movementDelta: ladderEntry?.movementDelta ?? 0,
      };
    });

  decorated.sort((a, b) => {
    const rankDiff = compareRanks(b.member.combatRank, a.member.combatRank);
    if (rankDiff !== 0) return rankDiff;

    if (a.rankLadderPosition !== null && b.rankLadderPosition !== null) {
      const posDiff = a.rankLadderPosition - b.rankLadderPosition;
      if (posDiff !== 0) return posDiff;
    } else if (a.rankLadderPosition !== null) {
      return -1;
    } else if (b.rankLadderPosition !== null) {
      return 1;
    }

    if (a.member.leaderboardPosition !== b.member.leaderboardPosition) {
      return a.member.leaderboardPosition - b.member.leaderboardPosition;
    }
    return b.member.combatRating - a.member.combatRating;
  });

  return decorated.map((item, idx) => {
    const isClassified = item.member.combatRank === 'X';
    return {
      memberId: item.member.id,
      displayName: item.member.displayName,
      avatarUrl: item.member.avatarUrl,
      avatarZoom: item.member.avatarZoom,
      combatRank: item.member.combatRank,
      overallPosition: idx + 1,
      rankLadderPosition: isClassified ? null : item.rankLadderPosition,
      movementDelta: isClassified ? 0 : item.movementDelta,
      isClassified,
      isCurrentMember: item.member.id === currentMemberId,
      publicTitle: isClassified ? undefined : item.member.selectedTitle,
      winRate: isClassified ? undefined : item.member.winRate,
      matchesPlayed: isClassified ? undefined : item.member.matchesPlayed,
    };
  });
}

/**
 * Filters authoritative clan rankings by rank and search query while preserving each
 * member's authoritative overallPosition. Blocks confidential Provost keyword queries.
 */
export function filterClanRankings(
  rows: readonly ClanRankingRow[],
  rankFilter: RankingsRankFilter,
  query: string
): ClanRankingRow[] {
  const q = query.trim().toLowerCase();
  if (q === 'provost' || q.includes('provost')) {
    return [];
  }

  return rows.filter((row) => {
    if (rankFilter !== 'ALL' && row.combatRank !== rankFilter) {
      return false;
    }
    if (!q) return true;
    return (
      row.displayName.toLowerCase().includes(q) ||
      row.combatRank.toLowerCase() === q ||
      `#${row.overallPosition}` === q
    );
  });
}

/**
 * Extracts Top Three entries for the minimal podium (ordered visually as #2, #1, #3 on desktop,
 * or #1, #2, #3 sequentially).
 */
export function extractTopThree(rows: readonly ClanRankingRow[]): ClanRankingRow[] {
  return rows.slice(0, 3);
}
