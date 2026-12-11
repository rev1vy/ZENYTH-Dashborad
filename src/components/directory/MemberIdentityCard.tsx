import { useRef, useState } from 'react';
import type { MemberRecord, ThemeMode } from '../../types/zenyth';
import type { PublicMemberCosmetics } from '../../lib/community-logic';
import {
  resolveMemberArtComposition,
  type AvatarAtmospherePalette,
} from '../../lib/avatar-palette';
import { useAvatarAtmosphere } from '../../hooks/useAvatarAtmosphere';
import {
  getEffectOverlayStyle,
  getThemeBackgroundStyle,
} from '../economy/CosmeticSwatch';
import { DirectoryPortrait } from './DirectoryPortrait';

export interface MemberCardOriginRefs {
  cardEl: HTMLElement | null;
  avatarEl: HTMLElement | null;
}

interface MemberIdentityCardProps {
  member: Omit<MemberRecord, 'internalProvostClearance'>;
  cosmetics: PublicMemberCosmetics;
  theme: ThemeMode;
  isCurrentMember: boolean;
  isNewMember: boolean;
  isExpandedTarget: boolean;
  reducedMotion: boolean;
  registerOrigin: (memberId: string, refs: MemberCardOriginRefs) => void;
  onSelect: (memberId: string, atmosphere: AvatarAtmospherePalette) => void;
}

/**
 * Compact vertically composed digital collectible portrait card.
 * Combines avatar-derived atmospheric tones, selective editorial motifs,
 * actual equipped cosmetics, an overlapping official rank capsule, and subtle depth on hover.
 */
export function MemberIdentityCard({
  member,
  cosmetics,
  theme,
  isCurrentMember,
  isNewMember,
  isExpandedTarget,
  reducedMotion,
  registerOrigin,
  onSelect,
}: MemberIdentityCardProps) {
  const atmosphere = useAvatarAtmosphere(member.avatarUrl);
  const tokens = theme === 'dark' ? atmosphere.dark : atmosphere.light;
  const art = resolveMemberArtComposition({
    member,
    cosmetics,
    hasExtractedAtmosphere: atmosphere.isExtracted,
  });

  const themeStyle = getThemeBackgroundStyle(cosmetics.themeValue);
  const effectStyle = getEffectOverlayStyle(cosmetics.effectValue);

  const isClassified = member.combatRank === 'X';
  const secondaryLine = cosmetics.titleValue
    ? `“${cosmetics.titleValue.toLowerCase()}”`
    : !isClassified && member.achievements[0]
      ? member.achievements[0].title.toLowerCase()
      : null;

  const cardRef = useRef<HTMLButtonElement | null>(null);
  const avatarRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const syncRefs = () => {
    registerOrigin(member.id, { cardEl: cardRef.current, avatarEl: avatarRef.current });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    cardRef.current.style.setProperty('--mx', nx.toFixed(3));
    cardRef.current.style.setProperty('--my', ny.toFixed(3));
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    if (cardRef.current) {
      cardRef.current.style.setProperty('--mx', '0');
      cardRef.current.style.setProperty('--my', '0');
    }
  };

  return (
    <button
      ref={(el) => {
        cardRef.current = el;
        syncRefs();
      }}
      type="button"
      data-testid={`directory-card-${member.id}`}
      data-atmosphere-extracted={atmosphere.isExtracted ? 'true' : 'false'}
      onClick={() => onSelect(member.id, atmosphere)}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={`group relative overflow-hidden rounded-[30px] px-4 pt-6 pb-5 min-h-[268px] sm:min-h-[280px] text-center flex flex-col items-center cursor-pointer transition-[transform,opacity,box-shadow] duration-200 active:scale-[0.978] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--z-border-strong)] ${
        isExpandedTarget ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        ['--mx' as string]: '0',
        ['--my' as string]: '0',
        backgroundImage: tokens.baseWash,
        boxShadow: hovered
          ? `inset 0 1px 0 ${tokens.rimHighlight}, 0 0 0 1px var(--z-border-strong), 0 22px 42px -22px ${tokens.ambientShadow}`
          : `inset 0 1px 0 ${tokens.rimHighlight}, 0 0 0 1px var(--z-border), 0 14px 28px -20px ${tokens.ambientShadow}`,
        transform: hovered && !reducedMotion ? 'translate3d(0, -2px, 0)' : 'translate3d(0, 0, 0)',
      }}
    >
      {/* Layer 1: Avatar-Derived Atmospheric Radial Light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[34px] transition-transform duration-300 ease-out will-change-transform"
        style={{
          backgroundImage: `${tokens.primaryGlow}, ${tokens.secondaryGlow}`,
          transform:
            hovered && !reducedMotion
              ? 'translate3d(calc(var(--mx) * 10px), calc(var(--my) * 10px), 0)'
              : 'translate3d(0, 0, 0)',
        }}
      />

      {/* Equipped Cosmetic Surface Theme Layer */}
      {themeStyle.backgroundImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[30px] opacity-85"
          style={themeStyle}
        />
      )}

      {/* Equipped Cosmetic Surface Effect Layer */}
      {effectStyle && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[30px]"
          style={effectStyle}
        />
      )}

      {/* Selective Studio Specular Sheen */}
      {art.showStudioSheen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[30px] transition-opacity duration-300"
          style={{
            backgroundImage:
              theme === 'dark'
                ? 'linear-gradient(142deg, rgba(237, 234, 226, 0.07) 0%, transparent 42%)'
                : 'linear-gradient(142deg, rgba(255, 255, 255, 0.65) 0%, transparent 44%)',
            opacity: hovered ? 1 : 0.7,
          }}
        />
      )}

      {/* Subtle Interactive Hover Specular Light */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[30px] transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            backgroundImage:
              theme === 'dark'
                ? 'radial-gradient(circle at 50% 0%, rgba(237, 234, 226, 0.11) 0%, transparent 62%)'
                : 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.72) 0%, transparent 62%)',
          }}
        />
      )}

      {/* Selective Artistic Detail A: Oversized Low-Contrast Rank Typography Behind Portrait */}
      {art.showRankWatermark && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[18px] inset-x-0 flex justify-center font-semibold tracking-[-0.06em] leading-none select-none transition-transform duration-300 ease-out will-change-transform"
          style={{
            fontSize: member.combatRank.length >= 3 ? '74px' : '94px',
            color:
              theme === 'dark'
                ? 'rgba(237, 234, 226, 0.055)'
                : 'rgba(20, 20, 24, 0.048)',
            transform:
              hovered && !reducedMotion
                ? 'translate3d(calc(var(--mx) * -5px), calc(var(--my) * -4px), 0)'
                : 'translate3d(0, 0, 0)',
          }}
        >
          {member.combatRank}
        </span>
      )}

      {/* Selective Artistic Detail B: Subtle Concentric Circular Outlines */}
      {art.showConcentricRings && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[14px] inset-x-0 mx-auto w-[176px] h-[176px] flex items-center justify-center transition-transform duration-300 ease-out will-change-transform"
          style={{
            transform:
              hovered && !reducedMotion
                ? 'translate3d(calc(var(--mx) * -4px), calc(var(--my) * -3px), 0)'
                : 'translate3d(0, 0, 0)',
          }}
        >
          <span
            className="absolute w-[134px] h-[134px] rounded-full"
            style={{
              border:
                theme === 'dark'
                  ? '1px solid rgba(237, 234, 226, 0.085)'
                  : '1px solid rgba(20, 20, 24, 0.075)',
            }}
          />
          <span
            className="absolute w-[172px] h-[172px] rounded-full"
            style={{
              border: art.isClassifiedMonolith
                ? theme === 'dark'
                  ? '1px dashed rgba(237, 234, 226, 0.09)'
                  : '1px dashed rgba(20, 20, 24, 0.08)'
                : theme === 'dark'
                  ? '1px solid rgba(237, 234, 226, 0.05)'
                  : '1px solid rgba(20, 20, 24, 0.045)',
            }}
          />
        </div>
      )}

      {/* Selective Artistic Detail C: Quiet Architectural Axis Line */}
      {art.showAxisLine && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[82px] inset-x-7 h-px"
          style={{
            backgroundImage:
              theme === 'dark'
                ? 'linear-gradient(90deg, transparent 0%, rgba(237,234,226,0.08) 50%, transparent 100%)'
                : 'linear-gradient(90deg, transparent 0%, rgba(20,20,24,0.07) 50%, transparent 100%)',
          }}
        />
      )}

      {/* Quiet Corner Whisper (Only for Self or New Member) */}
      <div className="relative z-10 w-full h-4 flex items-center justify-center mb-1.5">
        {isCurrentMember ? (
          <span className="text-[11px] font-medium text-[var(--z-text-muted)] tracking-[-0.01em]">
            that&apos;s u btw.
          </span>
        ) : isNewMember ? (
          <span className="text-[11px] font-medium text-[var(--z-text-muted)] tracking-[-0.01em]">
            new arrival
          </span>
        ) : null}
      </div>

      {/* Prominent Portrait Hero + Equipped Frame + Overlapping Rank Capsule */}
      <div
        ref={(el) => {
          avatarRef.current = el;
          syncRefs();
        }}
        className="relative z-10 transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform:
            hovered && !reducedMotion
              ? 'translate3d(calc(var(--mx) * 3px), calc(var(--my) * 3px - 2px), 0) scale(1.03)'
              : 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        <DirectoryPortrait
          name={member.displayName}
          avatarUrl={member.avatarUrl}
          avatarZoom={member.avatarZoom}
          rank={member.combatRank}
          frameStyleKey={cosmetics.frameValue}
          size="card"
          showOverlappingRank
        />
      </div>

      {/* Member Identity Typography Stack */}
      <div className="relative z-10 mt-4 w-full space-y-1">
        <h3 className="text-[18.5px] font-semibold tracking-[-0.032em] text-[var(--z-text)] leading-tight truncate px-1">
          {member.displayName}
        </h3>

        {/* Official Public Designation (Visually Distinct From Cosmetic Titles) */}
        <p className="text-[12.5px] font-medium text-[var(--z-text-secondary)] truncate px-1">
          {member.orgRole.toLowerCase()}
        </p>

        {/* Equipped Cosmetic Title or Earned Public Distinction */}
        <div className="min-h-[18px] pt-0.5 px-1">
          {secondaryLine ? (
            <p className="text-[11.5px] text-[var(--z-text-muted)] truncate">
              {secondaryLine}
            </p>
          ) : isClassified ? (
            <p className="text-[11.5px] text-[var(--z-text-muted)] truncate">
              classified standing
            </p>
          ) : null}
        </div>
      </div>
    </button>
  );
}
