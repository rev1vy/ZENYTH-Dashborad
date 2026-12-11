import { useState } from 'react';
import type { CombatRank } from '../../types/zenyth';
import { getLadderEntryInitials } from '../../lib/ladder-logic';
import { getFrameWrapperStyle } from '../economy/CosmeticSwatch';

interface DirectoryPortraitProps {
  name: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  rank: CombatRank;
  frameStyleKey?: string | null;
  size: 'sm' | 'card' | 'expanded';
  showOverlappingRank?: boolean;
  /** Optional ref callback for the overlapping rank pill (used during FLIP coordination) */
  rankRef?: (el: HTMLSpanElement | null) => void;
}

/**
 * Collectible circular Discord portrait with clean edge-to-edge framing,
 * actual equipped cosmetic frame rendering, and a sculpted overlapping official rank capsule.
 */
export function DirectoryPortrait({
  name,
  avatarUrl,
  avatarZoom = false,
  rank,
  frameStyleKey,
  size,
  showOverlappingRank = true,
  rankRef,
}: DirectoryPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const hasCustomFrame = Boolean(frameStyleKey);
  const frameStyle = hasCustomFrame
    ? getFrameWrapperStyle(frameStyleKey)
    : {
        padding: size === 'sm' ? '1.5px' : '2.5px',
        border: '1px solid var(--z-border-strong)',
      };

  const dimensionClass = {
    sm: 'w-11 h-11 text-[13px]',
    card: 'w-[94px] h-[94px] sm:w-[104px] sm:h-[104px] text-[24px]',
    expanded: 'w-[112px] h-[112px] sm:w-[122px] sm:h-[122px] text-[28px]',
  }[size];

  const isSSS = rank === 'SSS';
  const isX = rank === 'X';
  const showImg = Boolean(avatarUrl) && !imgFailed;

  return (
    <div className="relative inline-flex flex-col items-center shrink-0 select-none">
      {/* Equipped Cosmetic Frame Ring */}
      <div
        className="rounded-full transition-shadow duration-300"
        style={frameStyle}
      >
        <div
          className={`relative rounded-full overflow-hidden flex items-center justify-center z-capsule-well text-[var(--z-text-secondary)] ${dimensionClass}`}
        >
          {showImg ? (
            <img
              src={avatarUrl}
              alt={name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover object-center ${
                avatarZoom ? 'scale-[1.38]' : 'scale-[1.03]'
              }`}
            />
          ) : (
            <span className="font-semibold tracking-[-0.03em] opacity-85">
              {getLadderEntryInitials(name)}
            </span>
          )}

          {/* Subtle optical inner vignette for crisp circular depth */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/10"
          />
        </div>
      </div>

      {/* Sculpted Overlapping Official Rank Capsule */}
      {showOverlappingRank && (
        <span
          ref={rankRef}
          aria-label={`Official rank ${rank}`}
          data-testid={`portrait-rank-capsule-${rank}`}
          className={`relative z-20 -mt-3 inline-flex items-center justify-center gap-1 rounded-full font-semibold tracking-[-0.02em] leading-none transition-transform duration-200 ${
            size === 'expanded'
              ? 'h-[26px] min-w-[44px] px-3 text-[12px]'
              : 'h-[22px] min-w-[36px] px-2.5 text-[10.5px]'
          }`}
          style={
            isX
              ? {
                  backgroundColor: '#101014',
                  color: '#EDEAE2',
                  boxShadow:
                    '0 0 0 2.5px var(--z-surface), 0 6px 14px -6px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255,255,255,0.16)',
                }
              : isSSS
                ? {
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                    boxShadow:
                      '0 0 0 2.5px var(--z-surface), 0 8px 18px -8px rgba(0, 0, 0, 0.55)',
                  }
                : {
                    backgroundColor: 'var(--z-surface-elevated)',
                    color: 'var(--z-text)',
                    boxShadow:
                      '0 0 0 2.5px var(--z-surface), 0 6px 14px -8px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255,255,255,0.1)',
                  }
          }
        >
          {(isSSS || isX) && (
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: '#C1121F' }}
            />
          )}
          <span>{rank}</span>
        </span>
      )}
    </div>
  );
}
