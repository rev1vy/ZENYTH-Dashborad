import type { MemberRecord } from '../../types/zenyth';
import type { PresenceEndpointConfig, ServiceMode } from '../core/config';
import { createHttpClient, type HttpClient } from '../core/http';
import { sanitizeExternalIdentity } from './privacy';
import {
  DEFAULT_PRESENCE_PRIVACY,
  type LinkRobloxAccountRequest,
  type LinkRobloxAccountResponse,
  type MemberExternalIdentity,
  type MemberPresencePrivacy,
} from './types';

/**
 * Discord & Roblox Presence / External Identity Service Contract.
 *
 * Owner: Beastspace
 *
 * Implementers can plug in a REST + WebSocket/SSE gateway behind `VITE_PRESENCE_API_URL`
 * or swap this adapter directly without modifying any Zenyth page components.
 */
export interface PresenceService {
  readonly mode: ServiceMode;

  /** Fetch Discord + Roblox identity & live presence for a single member */
  getMemberIdentity(memberId: string, signal?: AbortSignal): Promise<MemberExternalIdentity | null>;

  /** Batch fetch identities for Directory / Rankings / Ladder surfaces */
  getBatchIdentities(
    memberIds: string[],
    signal?: AbortSignal
  ): Promise<Record<string, MemberExternalIdentity>>;

  /**
   * Subscribe to periodic or real-time presence updates.
   * Returns an unsubscribe function cleanly invoked on unmount.
   */
  subscribeToPresence(
    memberIds: string[],
    onUpdate: (identities: Record<string, MemberExternalIdentity>) => void
  ): () => void;

  /** Initiate or confirm Roblox account link */
  linkRobloxAccount(payload: LinkRobloxAccountRequest): Promise<LinkRobloxAccountResponse>;

  /** Unlink a member's Roblox account */
  unlinkRobloxAccount(memberId: string): Promise<{ ok: boolean }>;

  /** Update member presence privacy controls */
  updatePrivacyPreferences(
    memberId: string,
    privacy: Partial<MemberPresencePrivacy>
  ): Promise<MemberPresencePrivacy>;
}

/**
 * Live HTTP adapter for Beastspace's Discord + Roblox presence backend.
 */
export class HttpPresenceAdapter implements PresenceService {
  readonly mode: ServiceMode = 'live';
  private readonly http: HttpClient;
  private readonly pollIntervalMs: number;

  constructor(config: { baseUrl: string; pollIntervalMs?: number; httpClient?: HttpClient }) {
    this.http = config.httpClient ?? createHttpClient(config.baseUrl);
    this.pollIntervalMs = config.pollIntervalMs ?? 30_000;
  }

  async getMemberIdentity(memberId: string, signal?: AbortSignal) {
    const raw = await this.http.request<MemberExternalIdentity>(
      `/members/${encodeURIComponent(memberId)}/identity`,
      { signal }
    );
    return sanitizeExternalIdentity(raw);
  }

  async getBatchIdentities(memberIds: string[], signal?: AbortSignal) {
    if (memberIds.length === 0) return {};
    const raw = await this.http.request<
      MemberExternalIdentity[] | Record<string, MemberExternalIdentity>
    >('/members/identities', {
      query: { ids: memberIds.join(',') },
      signal,
    });

    const result: Record<string, MemberExternalIdentity> = {};
    if (Array.isArray(raw)) {
      for (const item of raw) {
        result[item.memberId] = sanitizeExternalIdentity(item);
      }
    } else if (raw && typeof raw === 'object') {
      for (const [key, item] of Object.entries(raw)) {
        result[key] = sanitizeExternalIdentity(item);
      }
    }
    return result;
  }

  subscribeToPresence(
    memberIds: string[],
    onUpdate: (identities: Record<string, MemberExternalIdentity>) => void
  ): () => void {
    if (memberIds.length === 0) return () => undefined;
    let active = true;
    const controller = new AbortController();

    const poll = async () => {
      try {
        const next = await this.getBatchIdentities(memberIds, controller.signal);
        if (active) onUpdate(next);
      } catch {
        // Silent fallback on transient polling errors; keep last known snapshot
      }
    };

    void poll();
    const timer = globalThis.setInterval(() => {
      if (active) void poll();
    }, this.pollIntervalMs);

    return () => {
      active = false;
      controller.abort();
      globalThis.clearInterval(timer);
    };
  }

  linkRobloxAccount(payload: LinkRobloxAccountRequest) {
    return this.http.request<LinkRobloxAccountResponse>('/connections/roblox/link', {
      method: 'POST',
      body: payload,
    });
  }

  unlinkRobloxAccount(memberId: string) {
    return this.http.request<{ ok: boolean }>(
      `/connections/roblox/${encodeURIComponent(memberId)}`,
      { method: 'DELETE' }
    );
  }

  updatePrivacyPreferences(memberId: string, privacy: Partial<MemberPresencePrivacy>) {
    return this.http.request<MemberPresencePrivacy>(
      `/members/${encodeURIComponent(memberId)}/privacy`,
      { method: 'PATCH', body: privacy }
    );
  }
}

/**
 * Builds an honest, non-fabricated fallback identity from a local MemberRecord
 * when Beastspace's live Discord/Roblox presence service is not yet configured.
 */
export function buildFallbackExternalIdentity(member: MemberRecord): MemberExternalIdentity {
  return sanitizeExternalIdentity(
    {
      memberId: member.id,
      isLive: false,
      updatedAt: new Date(0).toISOString(),
      privacy: { ...DEFAULT_PRESENCE_PRIVACY },
      discord: {
        linkStatus: member.discordHandle ? 'demo' : 'unlinked',
        userId: null,
        username: member.discordHandle,
        globalName: member.displayName,
        avatarUrl: member.avatarUrl ?? null,
        presenceLive: false,
        status: 'offline',
        customStatus: null,
        voice: null,
        communityStats: null,
      },
      roblox: {
        linkStatus: member.robloxHandle ? 'demo' : 'unlinked',
        userId: null,
        username: member.robloxHandle,
        displayName: member.robloxHandle || null,
        avatarUrl: null,
        profileUrl: null,
        verifiedAt: null,
        presence: null,
      },
    },
    { isClassifiedRankX: member.combatRank === 'X' }
  );
}

/**
 * Demo fallback adapter used when `VITE_PRESENCE_API_URL` is unset.
 * Never fabricates live Discord voice channels or Roblox in-game telemetry.
 */
export class DemoPresenceAdapter implements PresenceService {
  readonly mode: ServiceMode = 'demo';

  async getMemberIdentity(): Promise<MemberExternalIdentity | null> {
    return null;
  }

  async getBatchIdentities(): Promise<Record<string, MemberExternalIdentity>> {
    return {};
  }

  subscribeToPresence(): () => void {
    return () => undefined;
  }

  async linkRobloxAccount(payload: LinkRobloxAccountRequest): Promise<LinkRobloxAccountResponse> {
    const cleanHandle = payload.robloxUsernameOrId.trim().replace(/^@/, '');
    if (!cleanHandle) {
      return { ok: false, status: 'unlinked', message: 'Enter a Roblox username or user ID.' };
    }
    return {
      ok: true,
      status: 'demo',
      roblox: {
        linkStatus: 'demo',
        username: cleanHandle,
        displayName: cleanHandle,
        avatarUrl: null,
        profileUrl: null,
        presence: null,
      },
      message: 'Roblox handle updated in local preview mode.',
    };
  }

  async unlinkRobloxAccount() {
    return { ok: true };
  }

  async updatePrivacyPreferences(
    _memberId: string,
    privacy: Partial<MemberPresencePrivacy>
  ): Promise<MemberPresencePrivacy> {
    return { ...DEFAULT_PRESENCE_PRIVACY, ...privacy };
  }
}

export function createPresenceService(config: PresenceEndpointConfig): PresenceService {
  if (config.mode === 'live' && config.baseUrl) {
    return new HttpPresenceAdapter({
      baseUrl: config.baseUrl,
      pollIntervalMs: config.pollIntervalMs,
    });
  }
  return new DemoPresenceAdapter();
}
