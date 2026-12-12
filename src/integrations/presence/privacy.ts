import { sanitizeExternalUrl } from '../core/config';
import {
  DEFAULT_PRESENCE_PRIVACY,
  type MemberExternalIdentity,
  type MemberPresencePrivacy,
} from './types';

function clampText(raw: string | null | undefined, maxLen: number): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return null;
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 1)}…` : cleaned;
}

function nonNegativeInt(value: number | null | undefined): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return null;
  return Math.round(value);
}

/**
 * Pure privacy & security sanitizer for external Discord & Roblox identity payloads.
 *
 * Enforces:
 * 1. Member privacy preferences (opt-outs strip custom status, voice channel, stats, Roblox game).
 * 2. Platform API visibility limits (`visibilityPermitted === false` suppresses current game info).
 * 3. Rank X classification redaction (never exposes live voice channel or Roblox game for classified members).
 * 4. URL sanitization for avatar/profile links (rejects `javascript:` / `data:` / malformed URIs).
 */
export function sanitizeExternalIdentity(
  identity: MemberExternalIdentity,
  options?: { isClassifiedRankX?: boolean }
): MemberExternalIdentity {
  const isClassified = Boolean(options?.isClassifiedRankX);
  const privacy: MemberPresencePrivacy = {
    ...DEFAULT_PRESENCE_PRIVACY,
    ...(identity.privacy ?? {}),
  };

  const allowDiscordPresence = privacy.showDiscordPresence && !isClassified;
  const allowCustomStatus = allowDiscordPresence && privacy.showCustomStatus;
  const allowVoice = allowDiscordPresence && privacy.showVoiceActivity;
  const allowStats = privacy.showCommunityStats && !isClassified;
  const allowRobloxProfile = privacy.showRobloxProfile && !isClassified;
  const allowRobloxGame =
    allowRobloxProfile &&
    privacy.showRobloxCurrentGame &&
    Boolean(identity.roblox.presence?.visibilityPermitted);

  const sanitizedCustomStatus =
    allowCustomStatus && identity.discord.customStatus
      ? (() => {
          const text = clampText(identity.discord.customStatus.text, 96);
          if (!text) return null;
          return {
            text,
            emoji: clampText(identity.discord.customStatus.emoji, 16),
            expiresAt: identity.discord.customStatus.expiresAt ?? null,
          };
        })()
      : null;

  const sanitizedVoice =
    allowVoice && identity.discord.voice?.inVoice
      ? {
          inVoice: true,
          channelName: clampText(identity.discord.voice.channelName, 48),
          channelId: clampText(identity.discord.voice.channelId, 32),
          muted: Boolean(identity.discord.voice.muted),
          deafened: Boolean(identity.discord.voice.deafened),
          streaming: Boolean(identity.discord.voice.streaming),
          joinedAt: identity.discord.voice.joinedAt ?? null,
        }
      : null;

  const sanitizedStats =
    allowStats && identity.discord.communityStats
      ? {
          messagesThisWeek: nonNegativeInt(identity.discord.communityStats.messagesThisWeek),
          voiceMinutesThisWeek: nonNegativeInt(identity.discord.communityStats.voiceMinutesThisWeek),
          activeDaysThisMonth: nonNegativeInt(identity.discord.communityStats.activeDaysThisMonth),
          lastActiveAt: identity.discord.communityStats.lastActiveAt ?? null,
        }
      : null;

  const sanitizedRobloxPresence =
    allowRobloxProfile && identity.roblox.presence
      ? {
          visibilityPermitted: Boolean(identity.roblox.presence.visibilityPermitted),
          status: identity.roblox.presence.status,
          currentGameName: allowRobloxGame
            ? clampText(identity.roblox.presence.currentGameName, 64)
            : null,
          universeId: allowRobloxGame ? clampText(identity.roblox.presence.universeId, 32) : null,
          placeId: allowRobloxGame ? clampText(identity.roblox.presence.placeId, 32) : null,
          joinable: allowRobloxGame ? Boolean(identity.roblox.presence.joinable) : false,
          lastOnlineAt: identity.roblox.presence.lastOnlineAt ?? null,
        }
      : null;

  return {
    memberId: identity.memberId,
    isLive: Boolean(identity.isLive),
    updatedAt: identity.updatedAt,
    privacy,
    discord: {
      linkStatus: identity.discord.linkStatus,
      userId: clampText(identity.discord.userId, 32),
      username: clampText(identity.discord.username, 64) ?? '',
      globalName: clampText(identity.discord.globalName, 64),
      avatarUrl: sanitizeExternalUrl(identity.discord.avatarUrl) ?? null,
      presenceLive: allowDiscordPresence && Boolean(identity.discord.presenceLive),
      status: allowDiscordPresence ? identity.discord.status : 'offline',
      customStatus: sanitizedCustomStatus,
      voice: sanitizedVoice,
      communityStats: sanitizedStats,
    },
    roblox: {
      linkStatus: allowRobloxProfile ? identity.roblox.linkStatus : 'unlinked',
      userId: allowRobloxProfile ? clampText(identity.roblox.userId, 32) : null,
      username: allowRobloxProfile ? clampText(identity.roblox.username, 64) ?? '' : '',
      displayName: allowRobloxProfile ? clampText(identity.roblox.displayName, 64) : null,
      avatarUrl: allowRobloxProfile ? sanitizeExternalUrl(identity.roblox.avatarUrl) ?? null : null,
      profileUrl: allowRobloxProfile ? sanitizeExternalUrl(identity.roblox.profileUrl) ?? null : null,
      verifiedAt: allowRobloxProfile ? identity.roblox.verifiedAt ?? null : null,
      presence: sanitizedRobloxPresence,
    },
  };
}
