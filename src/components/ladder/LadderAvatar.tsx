import { useState } from 'react';
import { getLadderEntryInitials } from '../../lib/ladder-logic';

interface LadderAvatarProps {
  name: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  inverted?: boolean;
}

export function LadderAvatar({
  name,
  avatarUrl,
  avatarZoom = false,
  size = 'md',
  inverted = false,
}: LadderAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass = {
    sm: 'w-9 h-9 text-[12px]',
    md: 'w-11 h-11 text-[13px]',
    lg: 'w-14 h-14 sm:w-16 sm:h-16 text-[16px]',
    xl: 'w-16 h-16 sm:w-[74px] sm:h-[74px] text-[18px]',
    full: 'w-full h-full text-[24px]',
  }[size];

  const showImg = Boolean(avatarUrl) && !imgFailed;

  return (
    <div
      className={`relative rounded-full overflow-hidden flex items-center justify-center shrink-0 select-none ${sizeClass} ${
        inverted
          ? 'bg-black/10 dark:bg-black/12 text-current ring-1 ring-black/10'
          : 'z-capsule-well text-[var(--z-text-secondary)]'
      }`}
    >
      {showImg ? (
        <img
          src={avatarUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover ${avatarZoom ? 'scale-[1.36]' : ''}`}
        />
      ) : (
        <span className="font-semibold tracking-[-0.02em]">
          {getLadderEntryInitials(name)}
        </span>
      )}
    </div>
  );
}
