import type { CombatRank } from '../../types/zenyth';

interface CircularRankMarkProps {
  rank: CombatRank;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  emphasized?: boolean;
  inverted?: boolean;
}

/**
 * Minimal architectural circular rank emblem for the redesigned Combat page.
 * Establishes hierarchy purely through refined typography, subtle circular geometry,
 * and restrained crimson distinction only on SSS and classified X.
 */
export function CircularRankMark({
  rank,
  size = 'md',
  emphasized = false,
  inverted = false,
}: CircularRankMarkProps) {
  const sizeClass = {
    xs: 'w-7 h-7 text-[11px]',
    sm: 'w-9 h-9 text-[12.5px]',
    md: 'w-11 h-11 text-[14px]',
    lg: 'w-14 h-14 text-[18px]',
    hero: 'w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] text-[26px] sm:text-[30px]',
  }[size];

  const isSSS = rank === 'SSS';
  const isX = rank === 'X';
  const isCompactMulti = rank.length >= 3;

  const surfaceClass = inverted
    ? 'bg-black/10 dark:bg-black/14 text-current ring-1 ring-current/15'
    : isX
      ? 'bg-[#111114] text-[#EDEAE2] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_0_0_1px_rgba(237,234,226,0.18)]'
      : emphasized
        ? 'z-capsule-active text-[var(--z-text)]'
        : 'z-capsule-well text-[var(--z-text)]';

  return (
    <span
      aria-label={`Rank ${rank}`}
      className={`relative inline-flex items-center justify-center rounded-full font-semibold tracking-[-0.03em] select-none shrink-0 ${sizeClass} ${surfaceClass}`}
    >
      {/* Subtle inner architectural ring for hero & lg marks */}
      {(size === 'hero' || size === 'lg') && (
        <span
          aria-hidden="true"
          className="absolute inset-[5px] rounded-full pointer-events-none"
          style={{
            border: isSSS
              ? '1px solid rgba(193, 18, 31, 0.34)'
              : isX
                ? '1px dashed rgba(237, 234, 226, 0.2)'
                : '1px solid var(--z-border)',
          }}
        />
      )}

      <span className={isCompactMulti && size === 'xs' ? 'text-[9.5px] tracking-[-0.04em]' : isCompactMulti && size === 'sm' ? 'text-[10.5px] tracking-[-0.04em]' : ''}>
        {rank}
      </span>

      {/* Restrained crimson dot marker reserved exclusively for SSS and X */}
      {(isSSS || isX) && (size === 'md' || size === 'lg' || size === 'hero') && (
        <span
          aria-hidden="true"
          className="absolute bottom-[6px] w-1 h-1 rounded-full bg-[var(--z-accent)]"
        />
      )}
    </span>
  );
}
