import { Gamepad2, Headphones, MessageSquare, Radio } from 'lucide-react';
import type {
  DiscordOnlineStatus,
  MemberExternalIdentity,
} from '../../integrations/presence/types';

export interface MemberPresenceSummaryProps {
  identity: MemberExternalIdentity | null | undefined;
  /** Compact mode shows a single quiet inline row (for cards/headers); full shows voice + Roblox + stats */
  variant?: 'inline' | 'detailed';
  className?: string;
}

const STATUS_DOT: Record<DiscordOnlineStatus, { color: string; label: string }> = {
  online: { color: 'bg-emerald-500', label: 'online' },
  idle: { color: 'bg-amber-400', label: 'idle' },
  dnd: { color: 'bg-[#C1121F]', label: 'do not disturb' },
  offline: { color: 'bg-zinc-500', label: 'offline' },
};

/**
 * Reusable Discord & Roblox Live Presence Component (Beastspace integration ready).
 *
 * Gracefully renders `null` whenever live presence is absent or restricted by privacy
 * settings, ensuring zero visual clutter or layout shift while running in demo mode.
 */
export function MemberPresenceSummary({
  identity,
  variant = 'inline',
  className = '',
}: MemberPresenceSummaryProps) {
  if (!identity || !identity.isLive) return null;

  const { discord, roblox } = identity;
  const hasDiscordLive = discord.presenceLive;
  const hasVoice = Boolean(discord.voice?.inVoice);
  const hasCustomStatus = Boolean(discord.customStatus?.text);
  const hasRobloxGame =
    Boolean(roblox.presence?.visibilityPermitted) &&
    roblox.presence?.status === 'in_game' &&
    Boolean(roblox.presence?.currentGameName);
  const hasCommunityStats =
    variant === 'detailed' &&
    Boolean(
      discord.communityStats &&
        (discord.communityStats.messagesThisWeek !== null ||
          discord.communityStats.voiceMinutesThisWeek !== null)
    );

  if (!hasDiscordLive && !hasVoice && !hasCustomStatus && !hasRobloxGame && !hasCommunityStats) {
    return null;
  }

  const statusMeta = STATUS_DOT[discord.status] ?? STATUS_DOT.offline;

  if (variant === 'inline') {
    return (
      <div
        data-testid={`member-presence-inline-${identity.memberId}`}
        className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--z-text-muted)] ${className}`}
      >
        {hasDiscordLive && (
          <span className="inline-flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${statusMeta.color}`} aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </span>
        )}
        {hasCustomStatus && discord.customStatus && (
          <span className="truncate max-w-[220px] text-[var(--z-text-secondary)]">
            {discord.customStatus.emoji ? `${discord.customStatus.emoji} ` : ''}
            {discord.customStatus.text}
          </span>
        )}
        {hasVoice && discord.voice && (
          <span className="inline-flex items-center gap-1 text-[var(--z-text-secondary)]">
            <Headphones className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[160px]">
              {discord.voice.channelName || 'voice channel'}
            </span>
          </span>
        )}
        {hasRobloxGame && roblox.presence?.currentGameName && (
          <span className="inline-flex items-center gap-1 text-[var(--z-text-secondary)]">
            <Gamepad2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[180px]">
              playing {roblox.presence.currentGameName}
            </span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      data-testid={`member-presence-detailed-${identity.memberId}`}
      className={`rounded-[22px] px-4 py-3.5 space-y-2.5 border border-[var(--z-border)] bg-[var(--z-surface-elevated)]/55 text-[12.5px] ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[var(--z-text)]">
          <span className={`w-2 h-2 rounded-full ${statusMeta.color}`} aria-hidden="true" />
          <span className="font-medium">discord · {statusMeta.label}</span>
          {hasCustomStatus && discord.customStatus && (
            <span className="text-[var(--z-text-muted)] truncate max-w-[240px]">
              — {discord.customStatus.emoji ? `${discord.customStatus.emoji} ` : ''}
              {discord.customStatus.text}
            </span>
          )}
        </div>
        {hasVoice && discord.voice && (
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--z-text-secondary)]">
            <Radio className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>{discord.voice.channelName || 'in voice'}</span>
          </span>
        )}
      </div>

      {hasRobloxGame && roblox.presence?.currentGameName && (
        <div className="flex items-center gap-2 text-[var(--z-text-secondary)]">
          <Gamepad2 className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
          <span>
            roblox · playing <strong className="font-medium text-[var(--z-text)]">{roblox.presence.currentGameName}</strong>
          </span>
        </div>
      )}

      {hasCommunityStats && discord.communityStats && (
        <div className="flex flex-wrap items-center gap-4 pt-1.5 border-t border-[var(--z-border)] text-[11.5px] text-[var(--z-text-muted)] font-mono-tabular">
          {discord.communityStats.messagesThisWeek !== null &&
            discord.communityStats.messagesThisWeek !== undefined && (
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="w-3 h-3" aria-hidden="true" />
                {discord.communityStats.messagesThisWeek} msgs / wk
              </span>
            )}
          {discord.communityStats.voiceMinutesThisWeek !== null &&
            discord.communityStats.voiceMinutesThisWeek !== undefined && (
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="w-3 h-3" aria-hidden="true" />
                {discord.communityStats.voiceMinutesThisWeek} voice min / wk
              </span>
            )}
        </div>
      )}
    </div>
  );
}
