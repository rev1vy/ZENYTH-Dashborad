import type { CombatRank } from '../../types/zenyth';

/**
 * Original Zenyth geometric combat rank visual language (D -> C -> B -> A -> S -> SS -> SSS -> X).
 * Lower ranks stay understated; higher ranks gain refined architectural prestige;
 * SSS carries crimson distinction; X remains enigmatic matte monochrome.
 */
export function RankEmblem({
  rank,
  size = 'md',
  showTierLabel = false,
}: {
  rank: CombatRank;
  size?: 'sm' | 'md' | 'lg';
  showTierLabel?: boolean;
}) {
  const styles: Record<
    CombatRank,
    { frame: string; text: string; accentStroke: string; glyph: 'single' | 'double' | 'diamond' | 'crown' | 'apex' | 'enigma' }
  > = {
    D: {
      frame: 'bg-[var(--z-surface-elevated)] border-[var(--z-border)]',
      text: 'text-[var(--z-text-muted)]',
      accentStroke: 'currentColor',
      glyph: 'single',
    },
    C: {
      frame: 'bg-[var(--z-surface-elevated)] border-[var(--z-border)]',
      text: 'text-[var(--z-text)]',
      accentStroke: 'currentColor',
      glyph: 'single',
    },
    B: {
      frame: 'bg-[var(--z-surface-elevated)] border-[var(--z-border)]',
      text: 'text-[var(--z-text)]',
      accentStroke: 'currentColor',
      glyph: 'double',
    },
    A: {
      frame: 'bg-[#1D1D20] dark:bg-[#242428] border-[#3A3A40]',
      text: 'text-[#EDEAE2]',
      accentStroke: '#D4D4D8',
      glyph: 'diamond',
    },
    S: {
      frame: 'bg-[#1B1B1D] dark:bg-[#232325] border-[#52525B]',
      text: 'text-[#F5F3EE]',
      accentStroke: '#E4E0D8',
      glyph: 'diamond',
    },
    SS: {
      frame: 'bg-[#1A1816] dark:bg-[#24201C] border-[#786B59]',
      text: 'text-[#F3E9D7]',
      accentStroke: '#C8B08A',
      glyph: 'crown',
    },
    SSS: {
      frame: 'bg-[#1A1112] dark:bg-[#231214] border-[#C1121F]/65',
      text: 'text-[#FBF8F3]',
      accentStroke: '#C1121F',
      glyph: 'apex',
    },
    X: {
      frame: 'bg-[#0B0B0C] border-[#EDEAE2]/35',
      text: 'text-[#EDEAE2]',
      accentStroke: '#C1121F',
      glyph: 'enigma',
    },
  };

  const dims = {
    sm: 'h-7 min-w-[2.2rem] px-2 text-xs rounded-[9px] gap-1',
    md: 'h-8 min-w-[2.7rem] px-2.5 text-sm rounded-[10px] gap-1.5',
    lg: 'h-12 min-w-[3.75rem] px-3.5 text-lg rounded-[14px] gap-2',
  }[size];

  const cfg = styles[rank];

  return (
    <span
      className={`inline-flex items-center justify-center font-display font-bold tracking-wider border select-none whitespace-nowrap shrink-0 ${dims} ${cfg.frame} ${cfg.text}`}
      title={`Combat Rank ${rank}`}
    >
      <svg
        viewBox="0 0 16 16"
        className={size === 'lg' ? 'w-4 h-4 shrink-0' : 'w-3 h-3 shrink-0'}
        fill="none"
        aria-hidden="true"
      >
        {cfg.glyph === 'single' && (
          <path d="M8 2.5L13 8L8 13.5L3 8L8 2.5Z" stroke={cfg.accentStroke} strokeWidth="1.4" opacity="0.7" />
        )}
        {cfg.glyph === 'double' && (
          <>
            <path d="M8 2L13.5 8L8 14L2.5 8L8 2Z" stroke={cfg.accentStroke} strokeWidth="1.3" />
            <circle cx="8" cy="8" r="1.8" fill={cfg.accentStroke} />
          </>
        )}
        {cfg.glyph === 'diamond' && (
          <>
            <path d="M8 1.5L14 8L8 14.5L2 8L8 1.5Z" stroke={cfg.accentStroke} strokeWidth="1.4" />
            <path d="M8 4.8L11.2 8L8 11.2L4.8 8L8 4.8Z" fill={cfg.accentStroke} />
          </>
        )}
        {cfg.glyph === 'crown' && (
          <>
            <path d="M2.5 11.5L4 4.5L8 7.5L12 4.5L13.5 11.5H2.5Z" stroke={cfg.accentStroke} strokeWidth="1.4" strokeLinejoin="round" />
            <line x1="3" y1="13.5" x2="13" y2="13.5" stroke={cfg.accentStroke} strokeWidth="1.3" />
          </>
        )}
        {cfg.glyph === 'apex' && (
          <>
            <path d="M8 1.5L14 6.5L11.5 14H4.5L2 6.5L8 1.5Z" stroke={cfg.accentStroke} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M8 4.5L10.5 8L8 11.5L5.5 8L8 4.5Z" fill={cfg.accentStroke} />
          </>
        )}
        {cfg.glyph === 'enigma' && (
          <>
            <path d="M3 3L13 13M13 3L3 13" stroke="#EDEAE2" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="8" cy="8" r="2.2" fill={cfg.accentStroke} />
          </>
        )}
      </svg>
      <span>{rank}</span>
      {showTierLabel && (
        <span className="text-[11px] font-sans font-medium opacity-75 tracking-normal">
          Rank
        </span>
      )}
    </span>
  );
}
