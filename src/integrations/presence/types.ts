/**
 * Discord & Roblox External Identity, Live Presence, and Privacy Contracts.
 *
 * Owner: Beastspace (Discord & Roblox integration)
 *
 * Designed so reusable UI components across Zenyth can consume live Discord and
 * Roblox data without tight coupling, while strictly honoring platform privacy
 * settings and API visibility limitations.
 */

export type DiscordOnlineStatus = 'online' | 'idle' | 'dnd' | 'offline';
export type RobloxPresenceType = 'offline' | 'online' | 'in_game' | 'in_studio';
export type ExternalLinkStatus = 'unlinked' | 'pending' | 'linked' | 'demo';

export interface MemberPresencePrivacy {
  showDiscordPresence: boolean;
  showCustomStatus: boolean;
  showVoiceActivity: boolean;
  showCommunityStats: boolean;
  showRobloxProfile: boolean;
  showRobloxCurrentGame: boolean;
}

export const DEFAULT_PRESENCE_PRIVACY: MemberPresencePrivacy = {
  showDiscordPresence: true,
  showCustomStatus: true,
  showVoiceActivity: true,
  showCommunityStats: true,
  showRobloxProfile: true,
  showRobloxCurrentGame: true,
};

export interface DiscordCustomStatus {
  text: string;
  emoji?: string | null;
  expiresAt?: string | null;
}

export interface DiscordVoiceActivity {
  inVoice: boolean;
  channelName?: string | null;
  channelId?: string | null;
  muted?: boolean;
  deafened?: boolean;
  streaming?: boolean;
  joinedAt?: string | null;
}

export interface DiscordCommunityStats {
  messagesThisWeek?: number | null;
  voiceMinutesThisWeek?: number | null;
  activeDaysThisMonth?: number | null;
  lastActiveAt?: string | null;
}

export interface DiscordIdentityData {
  linkStatus: ExternalLinkStatus;
  userId?: string | null;
  username: string;
  globalName?: string | null;
  avatarUrl?: string | null;
  /** True only when populated by a live Discord gateway/bot presence feed */
  presenceLive: boolean;
  status: DiscordOnlineStatus;
  customStatus?: DiscordCustomStatus | null;
  voice?: DiscordVoiceActivity | null;
  communityStats?: DiscordCommunityStats | null;
}

export interface RobloxPresenceData {
  /** Platform API may restrict game visibility depending on the user's Roblox privacy settings */
  visibilityPermitted: boolean;
  status: RobloxPresenceType;
  currentGameName?: string | null;
  universeId?: string | null;
  placeId?: string | null;
  joinable?: boolean;
  lastOnlineAt?: string | null;
}

export interface RobloxIdentityData {
  linkStatus: ExternalLinkStatus;
  userId?: string | null;
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  profileUrl?: string | null;
  verifiedAt?: string | null;
  presence?: RobloxPresenceData | null;
}

export interface MemberExternalIdentity {
  memberId: string;
  /** True when served from Beastspace's live presence/identity backend */
  isLive: boolean;
  updatedAt: string;
  privacy: MemberPresencePrivacy;
  discord: DiscordIdentityData;
  roblox: RobloxIdentityData;
}

export interface LinkRobloxAccountRequest {
  memberId: string;
  robloxUsernameOrId: string;
}

export interface LinkRobloxAccountResponse {
  ok: boolean;
  status: ExternalLinkStatus;
  verificationCode?: string;
  roblox?: RobloxIdentityData;
  message?: string;
}
