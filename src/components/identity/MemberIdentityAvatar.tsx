import { useState } from 'react';
import type { DiscordOnlineStatus } from '../../integrations/presence/types';
import { sanitizeExternalUrl } from '../../integrations/core/config';
import { getLadderEntryInitials } from '../../lib/ladder-logic';
import { getFrameWrapperStyle } from '../economy/CosmeticSwatch';

export interface MemberIdentityAvatarProps {
  name: string;
  avatarUrl?: string | null;
  avatarZoom?: boolean;
  frameStyleKey?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Live Discord presence status; dot renders ONLY when `presenceLive` is true */
  presenceStatus?: DiscordOnlineStatus;
  presenceLive?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MemberIdentityAvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-[11px]',
  md: 'w-11 h-11 text-[13px]',
  lg: 'w-16 h-16 text-[18px]',
  xl: 'w-20 h-20 text-[22px]',
};

const DOT_CLASSES: Record<DiscordOnlineStatus, { bg: string; label: string }> = {
  online: { bg: 'bg-emerald-500', label: 'Online on Discord' },
  idle: { bg: 'bg-amber-400', label: 'Idle on Discord' },
  dnd: { bg: 'bg-[#C1121F]', label: 'Do not disturb on Discord' },
  offline: { bg: 'bg-zinc-500', label: 'Offline' },
};

/**
 * Reusable Discord-backed member avatar component (Beastspace integration ready).
 *
 * - Validates external Discord CDN avatar URLs safely before rendering.
 * - Preserves Zenyth's equipped cosmetic frame geometry.
 * - Renders a restrained live presence indicator ONLY when a live presence feed is active
 *   and permitted, keeping default demo layouts visually untouched.
 */
export function MemberIdentityAvatar({
  name,
  avatarUrl,
  avatarZoom = false,
  frameStyleKey,
  size = 'md',
  presenceStatus = 'offline',
  presenceLive = false,
  className = '',
}: MemberIdentityAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeSrc = sanitizeExternalUrl(avatarUrl);
  const showImage = Boolean(safeSrc) && !imgFailed;

  const frameStyle = frameStyleKey
    ? getFrameWrapperStyle(frameStyleKey)
    : {
        padding: size === 'xs' || size === 'sm' ? '1.5px' : '2px',
        border: '1px solid var(--z-border-strong)',
      };

  const dotMeta = DOT_CLASSES[presenceStatus] ?? DOT_CLASSES.offline;
  const showDot = presenceLive && presenceStatus !== 'offline';

  return (
    <span className={`relative inline-flex shrink-0 select-none ${className}`}>
      <span className="rounded-full" style={frameStyle}>
        <span
          className={`relative rounded-full overflow-hidden flex items-center justify-center z-capsule-well text-[var(--z-text-secondary)] ${SIZE_CLASSES[size]}`}
        >
          {showImage ? (
            <img
              src={safeSrc}
              alt={name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover object-center ${
                avatarZoom ? 'scale-[1.35]' : 'scale-[1.03]'
              }`}
            />
          ) : (
            <span className="font-semibold tracking-[-0.03em] opacity-85">
              {getLadderEntryInitials(name)}
            </span>
          )}
        </span>
      </span>

      {showDot && (
        <span
          aria-label={dotMeta.label}
          title={dotMeta.label}
          className={`absolute bottom-0 right-0 w-3 h-3 rounded-full ring-2 ring-[var(--z-surface)] ${dotMeta.bg}`}
        />
      )}
    </span>
  );
}
