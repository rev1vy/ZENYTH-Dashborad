import { createHttpClient, type HttpClient } from '../core/http';
import type { RyujinEndpointConfig, ServiceMode } from '../core/config';
import type {
  RyujinAnalyticsOverviewResponse,
  RyujinApplicationReviewResponse,
  RyujinArrivalRequest,
  RyujinCheckInResponse,
  RyujinCreateEventRequest,
  RyujinCreateLeaveRequest,
  RyujinCreateQuestRequest,
  RyujinEventDto,
  RyujinEventSignupResponse,
  RyujinHealthResponse,
  RyujinJoinRoleRequest,
  RyujinLeaveResponse,
  RyujinLinkWebsiteRequest,
  RyujinLinkWebsiteResponse,
  RyujinMemberCardResponse,
  RyujinMemberMeritSummary,
  RyujinMeritLeaderboardEntry,
  RyujinPaginatedMembersResponse,
  RyujinPublicApplicationRequest,
  RyujinQuestDto,
  RyujinRankCardResponse,
  RyujinRecruitmentApplicationDto,
  RyujinReviewApplicationRequest,
  RyujinReviewClaimRequest,
  RyujinStaffDirectoryResponse,
  RyujinSubmitClaimRequest,
  RyujinSubmitClaimResponse,
  RyujinWebsiteAccessResponse,
} from './types';

/**
 * Ryujin Service Contract (Mayank's Integration Surface).
 *
 * Wraps the existing Ryujin REST API (`/api/v1/*`) from
 * https://github.com/ImpactG1/Ryujin without recreating its backend logic.
 */
export interface RyujinService {
  readonly mode: ServiceMode;
  readonly guildId: string | null;

  // Health
  getHealth(signal?: AbortSignal): Promise<RyujinHealthResponse>;

  // Registry, Digital Member Cards, Guest/Member Access & Linking
  getMemberCard(userId: string, signal?: AbortSignal): Promise<RyujinMemberCardResponse>;
  getWebsiteAccess(userId: string, signal?: AbortSignal): Promise<RyujinWebsiteAccessResponse>;
  linkWebsiteAccount(payload: RyujinLinkWebsiteRequest): Promise<RyujinLinkWebsiteResponse>;
  reissueLinkToken(userId: string): Promise<{ uid: string; token?: string; reissued: boolean }>;
  joinMemberRole(userId: string, payload: RyujinJoinRoleRequest): Promise<Record<string, unknown>>;
  registerServerArrival(userId: string, payload: RyujinArrivalRequest): Promise<Record<string, unknown>>;
  leaveWithProtection(userId: string): Promise<{
    uid: string;
    numeric_id: string;
    status: string;
    is_active: boolean;
    protected_until: string;
  }>;
  getStaffDirectory(signal?: AbortSignal): Promise<RyujinStaffDirectoryResponse>;
  listMembers(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    activeOnly?: boolean;
    signal?: AbortSignal;
  }): Promise<RyujinPaginatedMembersResponse>;

  // Merit Points, Quests & Leaderboards
  listQuests(signal?: AbortSignal): Promise<RyujinQuestDto[]>;
  createQuest(payload: RyujinCreateQuestRequest): Promise<{ id: number; title: string; reward_merit: number }>;
  submitMeritClaim(payload: RyujinSubmitClaimRequest): Promise<RyujinSubmitClaimResponse>;
  reviewMeritClaim(claimId: number, payload: RyujinReviewClaimRequest): Promise<{ id: number; status: string }>;
  getMemberMerit(userId: string, signal?: AbortSignal): Promise<RyujinMemberMeritSummary>;
  getMeritLeaderboard(limit?: number, signal?: AbortSignal): Promise<RyujinMeritLeaderboardEntry[]>;

  // Events, Attendance & Hosting
  listEvents(params?: { status?: string; limit?: number; signal?: AbortSignal }): Promise<RyujinEventDto[]>;
  createEvent(payload: RyujinCreateEventRequest): Promise<RyujinEventDto>;
  registerForEvent(eventId: number): Promise<RyujinEventSignupResponse>;
  withdrawFromEvent(eventId: number): Promise<RyujinEventSignupResponse>;
  attendEvent(eventId: number): Promise<Record<string, unknown>>;
  dailyCheckIn(): Promise<RyujinCheckInResponse>;

  // Recruitment & Leave Requests
  submitPublicApplication(payload: RyujinPublicApplicationRequest): Promise<RyujinRecruitmentApplicationDto>;
  listRecruitmentApplications(status?: string, signal?: AbortSignal): Promise<RyujinRecruitmentApplicationDto[]>;
  reviewRecruitmentApplication(
    applicationId: number,
    payload: RyujinReviewApplicationRequest
  ): Promise<RyujinApplicationReviewResponse>;
  submitLeaveRequest(payload: RyujinCreateLeaveRequest): Promise<RyujinLeaveResponse>;
  listLeaveRequests(signal?: AbortSignal): Promise<RyujinLeaveResponse[]>;

  // Rank Card & Analytics
  getMemberRankCard(userId: string, signal?: AbortSignal): Promise<RyujinRankCardResponse>;
  getAnalyticsOverview(signal?: AbortSignal): Promise<RyujinAnalyticsOverviewResponse>;
}

function encodeSegment(value: string | number): string {
  return encodeURIComponent(String(value).trim());
}

/**
 * Live HTTP adapter targeting Mayank's Ryujin FastAPI server (`/api/v1`).
 */
export class HttpRyujinAdapter implements RyujinService {
  readonly mode: ServiceMode = 'live';
  readonly guildId: string;
  private readonly http: HttpClient;

  constructor(config: { baseUrl: string; guildId: string; httpClient?: HttpClient }) {
    this.guildId = config.guildId;
    this.http = config.httpClient ?? createHttpClient(config.baseUrl);
  }

  private g(suffix: string): string {
    return `/guilds/${encodeSegment(this.guildId)}${suffix}`;
  }

  getHealth(signal?: AbortSignal) {
    return this.http.request<RyujinHealthResponse>('/health', { skipAuth: true, signal });
  }

  getMemberCard(userId: string, signal?: AbortSignal) {
    return this.http.request<RyujinMemberCardResponse>(
      this.g(`/registry/me/${encodeSegment(userId)}`),
      { signal }
    );
  }

  getWebsiteAccess(userId: string, signal?: AbortSignal) {
    return this.http.request<RyujinWebsiteAccessResponse>(
      this.g(`/registry/access/${encodeSegment(userId)}`),
      { signal }
    );
  }

  linkWebsiteAccount(payload: RyujinLinkWebsiteRequest) {
    return this.http.request<RyujinLinkWebsiteResponse>('/registry/link', {
      method: 'POST',
      body: payload,
    });
  }

  reissueLinkToken(userId: string) {
    return this.http.request<{ uid: string; token?: string; reissued: boolean }>(
      this.g(`/registry/members/${encodeSegment(userId)}/token/reissue`),
      { method: 'POST' }
    );
  }

  joinMemberRole(userId: string, payload: RyujinJoinRoleRequest) {
    return this.http.request<Record<string, unknown>>(
      this.g(`/registry/members/${encodeSegment(userId)}/roles/join`),
      { method: 'POST', body: payload }
    );
  }

  registerServerArrival(userId: string, payload: RyujinArrivalRequest) {
    return this.http.request<Record<string, unknown>>(
      this.g(`/registry/members/${encodeSegment(userId)}/arrival`),
      { method: 'POST', body: payload }
    );
  }

  leaveWithProtection(userId: string) {
    return this.http.request<{
      uid: string;
      numeric_id: string;
      status: string;
      is_active: boolean;
      protected_until: string;
    }>(this.g(`/registry/members/${encodeSegment(userId)}/leave`), {
      method: 'POST',
    });
  }

  getStaffDirectory(signal?: AbortSignal) {
    return this.http.request<RyujinStaffDirectoryResponse>(this.g('/registry/members'), { signal });
  }

  listMembers(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    activeOnly?: boolean;
    signal?: AbortSignal;
  }) {
    return this.http.request<RyujinPaginatedMembersResponse>(this.g('/members'), {
      query: {
        page: params?.page ?? 1,
        page_size: params?.pageSize ?? 50,
        search: params?.search,
        active_only: params?.activeOnly,
      },
      signal: params?.signal,
    });
  }

  listQuests(signal?: AbortSignal) {
    return this.http.request<RyujinQuestDto[]>(this.g('/quests'), { signal });
  }

  createQuest(payload: RyujinCreateQuestRequest) {
    return this.http.request<{ id: number; title: string; reward_merit: number }>(
      this.g('/quests'),
      { method: 'POST', body: payload }
    );
  }

  submitMeritClaim(payload: RyujinSubmitClaimRequest) {
    return this.http.request<RyujinSubmitClaimResponse>(this.g('/merit/claims'), {
      method: 'POST',
      body: payload,
    });
  }

  reviewMeritClaim(claimId: number, payload: RyujinReviewClaimRequest) {
    return this.http.request<{ id: number; status: string }>(
      this.g(`/merit/claims/${encodeSegment(claimId)}/review`),
      { method: 'POST', body: payload }
    );
  }

  getMemberMerit(userId: string, signal?: AbortSignal) {
    return this.http.request<RyujinMemberMeritSummary>(
      this.g(`/merit/members/${encodeSegment(userId)}`),
      { signal }
    );
  }

  getMeritLeaderboard(limit = 10, signal?: AbortSignal) {
    return this.http.request<RyujinMeritLeaderboardEntry[]>(this.g('/merit/leaderboard'), {
      query: { limit },
      signal,
    });
  }

  listEvents(params?: { status?: string; limit?: number; signal?: AbortSignal }) {
    return this.http.request<RyujinEventDto[]>(this.g('/events'), {
      query: { status: params?.status ?? 'scheduled', limit: params?.limit ?? 50 },
      signal: params?.signal,
    });
  }

  createEvent(payload: RyujinCreateEventRequest) {
    return this.http.request<RyujinEventDto>(this.g('/events'), {
      method: 'POST',
      body: payload,
    });
  }

  registerForEvent(eventId: number) {
    return this.http.request<RyujinEventSignupResponse>(
      `/events/${encodeSegment(eventId)}/register`,
      { method: 'POST' }
    );
  }

  withdrawFromEvent(eventId: number) {
    return this.http.request<RyujinEventSignupResponse>(
      `/events/${encodeSegment(eventId)}/withdraw`,
      { method: 'POST' }
    );
  }

  attendEvent(eventId: number) {
    return this.http.request<Record<string, unknown>>(
      this.g(`/events/${encodeSegment(eventId)}/attend`),
      { method: 'POST' }
    );
  }

  dailyCheckIn() {
    return this.http.request<RyujinCheckInResponse>(this.g('/checkin'), {
      method: 'POST',
    });
  }

  submitPublicApplication(payload: RyujinPublicApplicationRequest) {
    return this.http.request<RyujinRecruitmentApplicationDto>(this.g('/recruitment/apply'), {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  }

  listRecruitmentApplications(status?: string, signal?: AbortSignal) {
    return this.http.request<RyujinRecruitmentApplicationDto[]>(
      this.g('/recruitment/applications'),
      { query: { status }, signal }
    );
  }

  reviewRecruitmentApplication(applicationId: number, payload: RyujinReviewApplicationRequest) {
    return this.http.request<RyujinApplicationReviewResponse>(
      this.g(`/recruitment/applications/${encodeSegment(applicationId)}/review`),
      { method: 'POST', body: payload }
    );
  }

  submitLeaveRequest(payload: RyujinCreateLeaveRequest) {
    return this.http.request<RyujinLeaveResponse>(this.g('/leave-requests'), {
      method: 'POST',
      body: payload,
    });
  }

  listLeaveRequests(signal?: AbortSignal) {
    return this.http.request<RyujinLeaveResponse[]>(this.g('/leave-requests'), { signal });
  }

  getMemberRankCard(userId: string, signal?: AbortSignal) {
    return this.http.request<RyujinRankCardResponse>(
      this.g(`/members/${encodeSegment(userId)}/rank`),
      { signal }
    );
  }

  getAnalyticsOverview(signal?: AbortSignal) {
    return this.http.request<RyujinAnalyticsOverviewResponse>(this.g('/analytics/overview'), {
      signal,
    });
  }
}

/**
 * Local demo fallback adapter used when `VITE_RYUJIN_API_URL` is not configured.
 * Ensures the frontend builds, runs, and deploys cleanly without requiring a live backend.
 */
export class DemoRyujinAdapter implements RyujinService {
  readonly mode: ServiceMode = 'demo';
  readonly guildId: string | null = null;

  async getHealth(): Promise<RyujinHealthResponse> {
    return { status: 'demo', app: 'Ryujin (Demo Fallback)', version: '1.0.0' };
  }

  async getMemberCard(userId: string): Promise<RyujinMemberCardResponse> {
    return {
      uid: 'ZYN-0001',
      numeric_id: '0001',
      role: 'owner',
      joined_roles: ['founder'],
      discord_user_id: userId,
      username: 'rev.zn',
      display_name: 'rev',
      status: 'active',
      is_active: true,
      website_linked: true,
      referred_by_user_id: null,
      current_streak: 6,
      longest_streak: 14,
      joined_at: '2024-06-15T00:00:00Z',
      protected_until: null,
      website_features: {
        directory: true,
        events: true,
        merit: true,
        recruitment_review: true,
      },
    };
  }

  async getWebsiteAccess(): Promise<RyujinWebsiteAccessResponse> {
    return {
      role: 'member',
      is_guest: false,
      features: { directory: true, events: true, merit: true, ladder: true },
    };
  }

  async linkWebsiteAccount(payload: RyujinLinkWebsiteRequest): Promise<RyujinLinkWebsiteResponse> {
    return {
      uid: payload.uid,
      numeric_id: payload.uid.replace(/[^0-9]/g, '') || '0001',
      discord_user_id: 'demo-user',
      website_account_id: payload.website_account_id,
      linked: true,
    };
  }

  async reissueLinkToken() {
    return { uid: 'ZYN-0001', reissued: true };
  }

  async joinMemberRole(_userId: string, payload: RyujinJoinRoleRequest) {
    return { joined: true, role_name: payload.role_name };
  }

  async registerServerArrival(_userId: string, payload: RyujinArrivalRequest) {
    return { provisioned: true, username: payload.username, role: 'guest' };
  }

  async leaveWithProtection() {
    return {
      uid: 'ZYN-0001',
      numeric_id: '0001',
      status: 'protected',
      is_active: false,
      protected_until: new Date(Date.now() + 7 * 86_400_000).toISOString(),
    };
  }

  async getStaffDirectory(): Promise<RyujinStaffDirectoryResponse> {
    return {
      active_count: 0,
      inactive_count: 0,
      protected_count: 0,
      pending_applications_count: 0,
      members: [],
    };
  }

  async listMembers(): Promise<RyujinPaginatedMembersResponse> {
    return { items: [], total: 0, page: 1, page_size: 20, total_pages: 1 };
  }

  async listQuests(): Promise<RyujinQuestDto[]> {
    return [];
  }

  async createQuest(payload: RyujinCreateQuestRequest) {
    return { id: Date.now(), title: payload.title, reward_merit: payload.reward_merit };
  }

  async submitMeritClaim(payload: RyujinSubmitClaimRequest): Promise<RyujinSubmitClaimResponse> {
    return { id: Date.now(), status: 'pending', requested_merit: payload.requested_merit ?? 0 };
  }

  async reviewMeritClaim(claimId: number, payload: RyujinReviewClaimRequest) {
    return { id: claimId, status: payload.decision };
  }

  async getMemberMerit(userId: string): Promise<RyujinMemberMeritSummary> {
    return {
      discord_user_id: userId,
      weekly_merit: 0,
      lifetime_merit: 0,
      recent_transactions: [],
    };
  }

  async getMeritLeaderboard(): Promise<RyujinMeritLeaderboardEntry[]> {
    return [];
  }

  async listEvents(): Promise<RyujinEventDto[]> {
    return [];
  }

  async createEvent(payload: RyujinCreateEventRequest): Promise<RyujinEventDto> {
    return {
      id: Date.now(),
      title: payload.title,
      description: payload.description,
      start_time: payload.start_time,
      end_time: payload.end_time,
      status: 'scheduled',
    };
  }

  async registerForEvent(eventId: number): Promise<RyujinEventSignupResponse> {
    return { event_id: eventId, status: 'registered' };
  }

  async withdrawFromEvent(eventId: number): Promise<RyujinEventSignupResponse> {
    return { event_id: eventId, status: 'withdrawn' };
  }

  async attendEvent(eventId: number) {
    return { event_id: eventId, attended: true };
  }

  async dailyCheckIn(): Promise<RyujinCheckInResponse> {
    return {
      success: true,
      already_checked_in: false,
      streak_count: 7,
      longest_streak: 14,
      checkin_date: new Date().toISOString().slice(0, 10),
      message: 'Demo check-in recorded.',
    };
  }

  async submitPublicApplication(
    payload: RyujinPublicApplicationRequest
  ): Promise<RyujinRecruitmentApplicationDto> {
    return {
      id: Date.now(),
      discord_tag: payload.discord_tag,
      email: '***@***',
      full_name: '***',
      experience: payload.experience,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
  }

  async listRecruitmentApplications(): Promise<RyujinRecruitmentApplicationDto[]> {
    return [];
  }

  async reviewRecruitmentApplication(
    applicationId: number,
    payload: RyujinReviewApplicationRequest
  ): Promise<RyujinApplicationReviewResponse> {
    return {
      id: applicationId,
      status: payload.decision,
      reviewer_id: 'demo-officer',
      reviewed_at: new Date().toISOString(),
      auto_provisioned_member_id: payload.decision === 'approved' ? `demo-${applicationId}` : null,
    };
  }

  async submitLeaveRequest(payload: RyujinCreateLeaveRequest): Promise<RyujinLeaveResponse> {
    return {
      id: Date.now(),
      start_date: payload.start_date,
      end_date: payload.end_date,
      reason: payload.reason,
      status: 'pending',
    };
  }

  async listLeaveRequests(): Promise<RyujinLeaveResponse[]> {
    return [];
  }

  async getMemberRankCard(userId: string): Promise<RyujinRankCardResponse> {
    return {
      guild_id: 0,
      discord_user_id: userId,
      rank: 1,
      rank_tier: 'X',
      previous_rank_tier: null,
      rank_updated_at: null,
      shy_quote: '',
      level: 14,
      total_xp: 740,
      current_level_xp: 740,
      xp_needed_for_next: 260,
      progress_percent: 74,
      messages_count: 0,
      last_message_at: null,
    };
  }

  async getAnalyticsOverview(): Promise<RyujinAnalyticsOverviewResponse> {
    return {
      guild_id: 0,
      members: { total: 0, active: 0 },
      attendance: { active_streaks: 0, average_streak: 0 },
      events: { upcoming_count: 0, next_events: [] },
      open_requests: { recruitment_applications: 0, leave_requests: 0, total_open: 0 },
      moderation: { active_sanctions_count: 0, breakdown: {} },
      tournaments: { active_tournaments: 0 },
    };
  }
}

export function createRyujinService(config: RyujinEndpointConfig): RyujinService {
  if (config.mode === 'live' && config.baseUrl && config.guildId) {
    return new HttpRyujinAdapter({ baseUrl: config.baseUrl, guildId: config.guildId });
  }
  return new DemoRyujinAdapter();
}
