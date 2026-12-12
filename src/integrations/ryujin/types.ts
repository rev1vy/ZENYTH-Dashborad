/**
 * TypeScript DTOs aligned directly with Mayank's Ryujin FastAPI backend
 * (`https://github.com/ImpactG1/Ryujin`, `/api/v1/*`, `openapi.json`).
 *
 * Owner: Mayank (Ryujin integration)
 */

export type RyujinRoleTier = 'guest' | 'member' | 'captain' | 'officer' | 'admin' | 'owner';

export const RYUJIN_ROLE_WEIGHTS: Record<RyujinRoleTier, number> = {
  guest: 10,
  member: 20,
  captain: 40,
  officer: 60,
  admin: 80,
  owner: 100,
};

export interface RyujinHealthResponse {
  status: string;
  app: string;
  version: string;
}

/** GET /guilds/{guild_id}/registry/me/{user_id} */
export interface RyujinMemberCardResponse {
  uid: string; // e.g. "ZYN-A1B2C3"
  numeric_id: string;
  role: RyujinRoleTier | string;
  joined_roles: string[];
  discord_user_id: string;
  username: string;
  display_name: string;
  status: 'active' | 'inactive' | 'protected' | string;
  is_active: boolean;
  website_linked: boolean;
  referred_by_user_id: string | null;
  current_streak: number;
  longest_streak: number;
  joined_at: string;
  protected_until: string | null;
  website_features: Record<string, boolean>;
}

/** GET /guilds/{guild_id}/registry/access/{user_id} */
export interface RyujinWebsiteAccessResponse {
  guild_id?: number;
  discord_user_id?: string;
  role: RyujinRoleTier | string;
  is_guest?: boolean;
  features: Record<string, boolean>;
}

/** POST /registry/link */
export interface RyujinLinkWebsiteRequest {
  uid: string;
  token: string;
  website_account_id: string;
}

export interface RyujinLinkWebsiteResponse {
  uid: string;
  numeric_id: string;
  discord_user_id: string;
  website_account_id: string;
  linked: boolean;
}

/** POST /guilds/{guild_id}/registry/members/{user_id}/roles/join */
export interface RyujinJoinRoleRequest {
  role_name: string;
  username?: string;
}

/** POST /guilds/{guild_id}/registry/members/{user_id}/arrival */
export interface RyujinArrivalRequest {
  username: string;
  display_name?: string;
  avatar_url?: string;
}

/** GET /guilds/{guild_id}/registry/members (Officer+) */
export interface RyujinStaffDirectoryMember {
  uid: string | null;
  numeric_id: string | null;
  role: RyujinRoleTier | string;
  discord_user_id: string;
  username: string;
  status: string;
  referred_by_user_id: string | null;
}

export interface RyujinStaffDirectoryResponse {
  active_count: number;
  inactive_count: number;
  protected_count: number;
  pending_applications_count: number;
  members: RyujinStaffDirectoryMember[];
}

/** GET /guilds/{guild_id}/members */
export interface RyujinPaginatedMemberItem {
  id?: number;
  uid?: string | null;
  numeric_id?: string | null;
  discord_user_id: string | number;
  username: string;
  display_name?: string | null;
  avatar_url?: string | null;
  role?: string;
  status?: string;
  is_active?: boolean;
  joined_at?: string;
  rank_tier?: string;
  level?: number;
  total_xp?: number;
  merit_points?: number;
}

export interface RyujinPaginatedMembersResponse {
  items: RyujinPaginatedMemberItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

/** GET /guilds/{guild_id}/quests */
export interface RyujinQuestDto {
  id: number;
  title: string;
  description: string;
  criteria: string;
  reward_merit: number;
  completion_limit: number | null;
  deadline?: string | null;
}

export interface RyujinCreateQuestRequest {
  title: string;
  description: string;
  criteria: string;
  reward_merit: number;
  deadline?: string | null;
  completion_limit?: number | null;
}

/** POST /guilds/{guild_id}/merit/claims */
export interface RyujinSubmitClaimRequest {
  title: string;
  proof: string;
  quest_id?: number | null;
  requested_merit?: number;
}

export interface RyujinSubmitClaimResponse {
  id: number;
  status: string;
  requested_merit: number;
}

/** POST /guilds/{guild_id}/merit/claims/{claim_id}/review */
export interface RyujinReviewClaimRequest {
  decision: 'approved' | 'rejected';
  awarded_merit?: number | null;
  note?: string | null;
}

export interface RyujinMeritTransactionDto {
  id: number;
  amount: number;
  reason: string;
  approver_id: string;
  is_reversed: boolean;
  created_at: string;
}

/** GET /guilds/{guild_id}/merit/members/{user_id} */
export interface RyujinMemberMeritSummary {
  discord_user_id: string;
  weekly_merit: number;
  lifetime_merit: number;
  recent_transactions: RyujinMeritTransactionDto[];
}

/** GET /guilds/{guild_id}/merit/leaderboard */
export interface RyujinMeritLeaderboardEntry {
  rank: number;
  discord_user_id: string;
  weekly_merit: number;
  lifetime_merit: number;
}

/** GET /guilds/{guild_id}/events */
export interface RyujinEventDto {
  id: number;
  guild_id?: number;
  title: string;
  description?: string | null;
  start_time: string;
  end_time?: string | null;
  status?: string;
  target_squad_id?: number | null;
  signups_locked?: boolean;
  bracket_link?: string | null;
  results_summary?: string | null;
  participant_count?: number;
  max_participants?: number | null;
  is_registered?: boolean;
}

export interface RyujinCreateEventRequest {
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  target_squad_id?: number | null;
}

export interface RyujinEventSignupResponse {
  event_id: number;
  status: string;
  discord_user_id?: string;
}

/** POST /guilds/{guild_id}/checkin */
export interface RyujinCheckInResponse {
  success: boolean;
  already_checked_in: boolean;
  streak_count: number;
  longest_streak: number;
  checkin_date: string;
  message: string;
}

/** POST /guilds/{guild_id}/recruitment/apply (PUBLIC - NO AUTH) */
export interface RyujinPublicApplicationRequest {
  discord_tag: string;
  email: string;
  full_name: string;
  experience: string;
  answers?: Record<string, unknown>;
  discord_user_id?: number | null;
}

export interface RyujinRecruitmentApplicationDto {
  id: number;
  guild_id?: number;
  discord_tag: string;
  email: string;
  full_name: string;
  experience: string;
  status: string;
  discord_user_id?: string | null;
  created_at: string;
}

export interface RyujinReviewApplicationRequest {
  decision: 'approved' | 'rejected';
}

export interface RyujinApplicationReviewResponse {
  id: number;
  status: string;
  reviewer_id: string;
  reviewed_at: string;
  auto_provisioned_member_id: string | null;
}

/** POST /guilds/{guild_id}/leave-requests */
export interface RyujinCreateLeaveRequest {
  start_date: string;
  end_date: string;
  reason: string;
}

export interface RyujinLeaveResponse {
  id: number;
  discord_user_id?: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: string;
  warnings?: Array<{ id?: number; title?: string; start_time?: string }>;
}

/** GET /guilds/{guild_id}/members/{user_id}/rank */
export interface RyujinRankCardResponse {
  guild_id: number;
  discord_user_id: string;
  rank: number;
  rank_tier: string;
  previous_rank_tier: string | null;
  rank_updated_at: string | null;
  shy_quote: string;
  level: number;
  total_xp: number;
  current_level_xp: number;
  xp_needed_for_next: number;
  progress_percent: number;
  messages_count: number;
  last_message_at: string | null;
}

/** GET /guilds/{guild_id}/analytics/overview */
export interface RyujinAnalyticsOverviewResponse {
  guild_id: number;
  members: { total: number; active: number };
  attendance: { active_streaks: number; average_streak: number };
  events: { upcoming_count: number; next_events: Array<{ id: number; title: string; start_time: string }> };
  open_requests: { recruitment_applications: number; leave_requests: number; total_open: number };
  moderation: { active_sanctions_count: number; breakdown: Record<string, number> };
  tournaments: { active_tournaments: number };
}
