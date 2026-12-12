import type {
  CombatRank,
  DemoRole,
  LeaveRequest,
  MemberRecord,
  MeritQuest,
  RecruitmentApplication,
  ZenythEvent,
} from '../../types/zenyth';
import { sanitizeExternalUrl } from '../core/config';
import {
  RYUJIN_ROLE_WEIGHTS,
  type RyujinEventDto,
  type RyujinLeaveResponse,
  type RyujinMemberCardResponse,
  type RyujinPaginatedMemberItem,
  type RyujinQuestDto,
  type RyujinRecruitmentApplicationDto,
  type RyujinRoleTier,
} from './types';

const VALID_COMBAT_RANKS = new Set<CombatRank>(['D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'X']);

export function mapRyujinTierToCombatRank(tier: string | null | undefined): CombatRank {
  const normalized = (tier ?? '').trim().toUpperCase() as CombatRank;
  return VALID_COMBAT_RANKS.has(normalized) ? normalized : 'D';
}

export function mapRyujinRoleToOrgRole(role: string | null | undefined): string {
  switch ((role ?? '').trim().toLowerCase()) {
    case 'owner':
      return 'Founder';
    case 'admin':
      return 'Command Admin';
    case 'officer':
      return 'Command Officer';
    case 'captain':
      return 'Squad Captain';
    case 'member':
      return 'Active Member';
    default:
      return 'Guest';
  }
}

export function mapRyujinRoleToDemoRole(role: string | null | undefined): DemoRole {
  switch ((role ?? '').trim().toLowerCase()) {
    case 'owner':
    case 'admin':
      return 'founder';
    case 'officer':
      return 'officer';
    case 'captain':
      return 'trainer';
    default:
      return 'member';
  }
}

export function hasRyujinRoleAtLeast(
  role: string | null | undefined,
  required: RyujinRoleTier
): boolean {
  const normalized = (role ?? 'guest').trim().toLowerCase() as RyujinRoleTier;
  const actualWeight = RYUJIN_ROLE_WEIGHTS[normalized] ?? RYUJIN_ROLE_WEIGHTS.guest;
  return actualWeight >= RYUJIN_ROLE_WEIGHTS[required];
}

export function mapRyujinStatusToMembershipStatus(
  status: string | null | undefined,
  isActive?: boolean
): MemberRecord['membershipStatus'] {
  const normalized = (status ?? '').trim().toLowerCase();
  if (normalized === 'protected' || normalized === 'leave') return 'On Leave';
  if (normalized === 'pending' || normalized === 'guest' || normalized === 'inactive' || isActive === false) {
    return 'Probationary';
  }
  if (normalized === 'suspended' || normalized === 'banned') return 'Suspended';
  return 'Active';
}

/**
 * Merges a Ryujin digital member card response onto an existing MemberRecord
 * (or synthesizes a clean MemberRecord) while preserving Rank X classification
 * and never setting confidential Provost clearance from public payloads.
 */
export function mapRyujinMemberCardToRecord(
  card: RyujinMemberCardResponse,
  existing?: MemberRecord
): MemberRecord {
  const joinedDate = card.joined_at ? card.joined_at.slice(0, 10) : existing?.joinedDate ?? '2026-01-01';
  const membershipStatus = mapRyujinStatusToMembershipStatus(card.status, card.is_active);
  return {
    id: existing?.id ?? `ryujin-${card.discord_user_id}`,
    uid: card.uid || existing?.uid || `ZYN-${card.numeric_id}`,
    displayName: card.display_name || card.username || existing?.displayName || 'Zenyth Member',
    discordHandle: card.username || existing?.discordHandle || card.discord_user_id,
    robloxHandle: existing?.robloxHandle ?? '',
    avatarUrl: existing?.avatarUrl,
    avatarZoom: existing?.avatarZoom,
    combatRank: existing?.combatRank ?? 'D',
    orgRole: mapRyujinRoleToOrgRole(card.role),
    membershipStatus,
    verified: card.website_linked || existing?.verified || false,
    joinedDate,
    meritBalance: existing?.meritBalance ?? 0,
    memberLevel: existing?.memberLevel ?? 1,
    tokenBalance: existing?.tokenBalance ?? 0,
    combatRating: existing?.combatRating ?? 1000,
    matchesPlayed: existing?.matchesPlayed ?? 0,
    winRate: existing?.winRate ?? 0,
    leaderboardPosition: existing?.leaderboardPosition ?? 0,
    region: existing?.region ?? 'Global',
    selectedTitle: existing?.selectedTitle,
    achievements: existing?.achievements ?? [],
    internalProvostClearance: false,
  };
}

/**
 * Normalizes a Ryujin paginated member row into a safe Zenyth MemberRecord.
 * Strips invalid avatar URLs and enforces zero Provost exposure.
 */
export function mapRyujinPaginatedMember(
  item: RyujinPaginatedMemberItem,
  index: number
): MemberRecord {
  const safeAvatar = sanitizeExternalUrl(item.avatar_url);
  const combatRank = mapRyujinTierToCombatRank(item.rank_tier);
  const discordId = String(item.discord_user_id);

  return {
    id: `ryujin-${discordId}`,
    uid: item.uid || (item.numeric_id ? `ZYN-${item.numeric_id}` : `ZYN-${discordId.slice(-4)}`),
    displayName: item.display_name || item.username,
    discordHandle: item.username,
    robloxHandle: '',
    avatarUrl: safeAvatar,
    combatRank,
    orgRole: mapRyujinRoleToOrgRole(item.role),
    membershipStatus: mapRyujinStatusToMembershipStatus(item.status, item.is_active),
    verified: Boolean(item.uid),
    joinedDate: item.joined_at ? item.joined_at.slice(0, 10) : '2026-01-01',
    meritBalance: typeof item.merit_points === 'number' ? item.merit_points : 0,
    memberLevel: typeof item.level === 'number' ? item.level : 1,
    tokenBalance: 0,
    combatRating: combatRank === 'X' ? 0 : 1200,
    matchesPlayed: 0,
    winRate: 0,
    leaderboardPosition: index + 1,
    region: 'Global',
    achievements: [],
    internalProvostClearance: false,
  };
}

export function mapRyujinQuestToMeritQuest(quest: RyujinQuestDto): MeritQuest {
  const rewardAmount = Math.max(0, Math.round(quest.reward_merit));
  return {
    id: `ryujin-quest-${quest.id}`,
    title: quest.title,
    category: 'Community',
    summary: quest.description || quest.criteria,
    cadence: quest.completion_limit === 1 ? 'Seasonal' : 'Weekly',
    configuredValueLabel: `+${rewardAmount} Merit`,
    proofRequirement: quest.criteria || 'Submit verification proof for officer review.',
  };
}

export function mapRyujinEventToZenythEvent(ev: RyujinEventDto): ZenythEvent {
  const startIso = ev.start_time || new Date().toISOString();
  const datePart = startIso.slice(0, 10);
  const timePart = startIso.includes('T') ? `${startIso.slice(11, 16)} UTC` : 'TBD UTC';
  const normalizedStatus = (ev.status ?? 'scheduled').toLowerCase();
  const status: ZenythEvent['status'] =
    normalizedStatus === 'completed' || normalizedStatus === 'closed'
      ? 'Completed'
      : normalizedStatus === 'live' || normalizedStatus === 'active'
        ? 'Ongoing'
        : ev.signups_locked
          ? 'Upcoming'
          : 'Registration Open';

  return {
    id: `ryujin-evt-${ev.id}`,
    title: ev.title,
    type: ev.bracket_link ? 'Monthly Championship' : 'Weekly Trial',
    status,
    dateLabel: `${datePart} · ${timePart}`,
    format: ev.bracket_link ? 'Bracketed Event' : 'Scheduled Clan Event',
    summary: ev.description || 'Scheduled Zenyth community event managed via Ryujin.',
    participantsCount: ev.participant_count ?? 0,
    maxParticipants: ev.max_participants ?? 32,
    registered: Boolean(ev.is_registered),
    participants: [],
    confirmedPrizeLabel: ev.results_summary || undefined,
  };
}

export function mapRyujinApplication(app: RyujinRecruitmentApplicationDto): RecruitmentApplication {
  const normalized = (app.status ?? 'pending').toLowerCase();
  const status: RecruitmentApplication['status'] =
    normalized === 'approved'
      ? 'Approved'
      : normalized === 'rejected'
        ? 'Declined'
        : 'Pending';

  return {
    id: `ryujin-app-${app.id}`,
    applicantName: app.full_name || app.discord_tag,
    robloxHandle: 'Pending Link',
    discordHandle: app.discord_tag,
    submittedAt: app.created_at ? app.created_at.slice(0, 10) : 'Today',
    region: 'Global',
    referral: 'Ryujin Intake',
    status,
    notes: app.experience || 'Submitted via Ryujin recruitment portal.',
  };
}

export function mapRyujinLeave(leave: RyujinLeaveResponse): LeaveRequest {
  const normalized = (leave.status ?? 'pending').toLowerCase();
  const status: LeaveRequest['status'] =
    normalized === 'approved' || normalized === 'acknowledged' ? 'Acknowledged' : 'Pending';

  return {
    id: `ryujin-leave-${leave.id}`,
    startDate: leave.start_date,
    endDate: leave.end_date,
    reason: leave.reason,
    status,
    submittedAt: leave.start_date || new Date().toISOString().slice(0, 10),
  };
}
