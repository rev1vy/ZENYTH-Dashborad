import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, Calendar, ShieldCheck, Swords, Trophy, X } from 'lucide-react';
import type { MemberRecord, ThemeMode } from '../../types/zenyth';
import {
  computeFlipDelta,
  type FlipRect,
  type PublicMemberCosmetics,
} from '../../lib/community-logic';
import {
  NEUTRAL_GRAPHITE_ATMOSPHERE,
  resolveMemberArtComposition,
  type AvatarAtmospherePalette,
} from '../../lib/avatar-palette';
import { formatEconomyDate } from '../../lib/economy-logic';
import { RANK_METADATA } from '../../lib/zenyth-logic';
import {
  getEffectOverlayStyle,
  getThemeBackgroundStyle,
} from '../economy/CosmeticSwatch';
import { DirectoryPortrait } from './DirectoryPortrait';
import { MemberPresenceSummary } from '../identity';
import { usePlatform } from '../../context/PlatformContext';

export interface MemberExpansionOrigin {
  cardRect: FlipRect | null;
  avatarRect: FlipRect | null;
}

interface MemberExpandedProfileProps {
  member: Omit<MemberRecord, 'internalProvostClearance'> | null;
  cosmetics: PublicMemberCosmetics | null;
  atmosphere: AvatarAtmospherePalette | null;
  theme: ThemeMode;
  isCurrentMember: boolean;
  isNewMember: boolean;
  overallRankingPosition: number | null;
  rankLadderPosition: number | null;
  origin: MemberExpansionOrigin | null;
  getLiveOrigin: (memberId: string) => MemberExpansionOrigin;
  reducedMotion: boolean;
  onCloseComplete: () => void;
}

/**
 * Continuous Shared-Layout Profile Transformation.
 * The collectible card physically expands while the personalized avatar-derived atmosphere,
 * circular Discord portrait, equipped frame, and overlapping rank capsule travel continuously
 * from the source card into the full profile and reverse smoothly on dismiss.
 */
export function MemberExpandedProfile({
  member,
  cosmetics,
  atmosphere,
  theme,
  isCurrentMember,
  isNewMember,
  overallRankingPosition,
  rankLadderPosition,
  origin,
  getLiveOrigin,
  reducedMotion,
  onCloseComplete,
}: MemberExpandedProfileProps) {
  const { getMemberIdentity } = usePlatform();
  const [phase, setPhase] = useState<'entering' | 'open' | 'closing'>('entering');
  const [contentRevealed, setContentRevealed] = useState(false);

  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const avatarRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const raf1Ref = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const isClosingRef = useRef(false);

  const clearScheduledFrames = useCallback(() => {
    if (raf1Ref.current !== null) {
      cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  // Opening FLIP transformation pass
  useLayoutEffect(() => {
    if (!member) return;
    clearScheduledFrames();
    isClosingRef.current = false;

    const surfaceEl = surfaceRef.current;
    const avatarEl = avatarRef.current;

    if (reducedMotion || !surfaceEl || !origin?.cardRect) {
      setPhase('open');
      setContentRevealed(true);
      return;
    }

    const targetCardRect = surfaceEl.getBoundingClientRect();
    const cardFlip = computeFlipDelta(origin.cardRect, {
      left: targetCardRect.left,
      top: targetCardRect.top,
      width: targetCardRect.width,
      height: targetCardRect.height,
    });

    const targetAvatarRect = avatarEl?.getBoundingClientRect() ?? null;
    const avatarFlip =
      origin.avatarRect && targetAvatarRect
        ? computeFlipDelta(origin.avatarRect, {
            left: targetAvatarRect.left,
            top: targetAvatarRect.top,
            width: targetAvatarRect.width,
            height: targetAvatarRect.height,
          })
        : null;

    // Frame 0: lock expanded surface and portrait cleanly onto the clicked collectible card geometry
    if (cardFlip.valid) {
      surfaceEl.style.transition = 'none';
      surfaceEl.style.transform = `translate3d(${cardFlip.dx}px, ${cardFlip.dy}px, 0) scale(${cardFlip.scaleX}, ${cardFlip.scaleY})`;
      surfaceEl.style.opacity = '0.96';
    }
    if (avatarEl && avatarFlip?.valid && cardFlip.valid) {
      // Counter-compensate container scale & offset so the circular portrait stays round and aligned in flight
      const invScaleX = avatarFlip.scaleX / cardFlip.scaleX;
      const invScaleY = avatarFlip.scaleY / cardFlip.scaleY;
      const localDx = (avatarFlip.dx - cardFlip.dx) / cardFlip.scaleX;
      const localDy = (avatarFlip.dy - cardFlip.dy) / cardFlip.scaleY;
      avatarEl.style.transition = 'none';
      avatarEl.style.transform = `translate3d(${localDx}px, ${localDy}px, 0) scale(${invScaleX}, ${invScaleY})`;
    }

    setPhase('entering');
    setContentRevealed(false);

    raf1Ref.current = requestAnimationFrame(() => {
      raf2Ref.current = requestAnimationFrame(() => {
        if (!surfaceRef.current || isClosingRef.current) return;
        const curve = 'cubic-bezier(0.22, 1, 0.36, 1)';
        surfaceRef.current.style.transition = `transform 420ms ${curve}, opacity 240ms ease-out`;
        surfaceRef.current.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
        surfaceRef.current.style.opacity = '1';

        if (avatarRef.current) {
          avatarRef.current.style.transition = `transform 420ms ${curve}`;
          avatarRef.current.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
        }

        setPhase('open');
        revealTimerRef.current = window.setTimeout(() => {
          if (!isClosingRef.current) setContentRevealed(true);
        }, 115);
      });
    });

    return clearScheduledFrames;
  }, [member?.id, reducedMotion, clearScheduledFrames]);

  const handleClose = useCallback(() => {
    if (!member || isClosingRef.current) return;
    isClosingRef.current = true;
    clearScheduledFrames();

    const surfaceEl = surfaceRef.current;
    const avatarEl = avatarRef.current;
    const liveOrigin = getLiveOrigin(member.id);

    if (reducedMotion || !surfaceEl || !liveOrigin.cardRect) {
      onCloseComplete();
      return;
    }

    setContentRevealed(false);
    setPhase('closing');

    // Measure current live rects (even if interrupted mid-open)
    const currentCardRect = surfaceEl.getBoundingClientRect();
    const cardFlip = computeFlipDelta(liveOrigin.cardRect, {
      left: currentCardRect.left,
      top: currentCardRect.top,
      width: currentCardRect.width,
      height: currentCardRect.height,
    });

    const currentAvatarRect = avatarEl?.getBoundingClientRect() ?? null;
    const avatarFlip =
      liveOrigin.avatarRect && currentAvatarRect
        ? computeFlipDelta(liveOrigin.avatarRect, {
            left: currentAvatarRect.left,
            top: currentAvatarRect.top,
            width: currentAvatarRect.width,
            height: currentAvatarRect.height,
          })
        : null;

    if (cardFlip.valid) {
      const curve = 'cubic-bezier(0.32, 0.72, 0, 1)';
      surfaceEl.style.transition = `transform 320ms ${curve}, opacity 260ms ease-in`;
      surfaceEl.style.transform = `translate3d(${cardFlip.dx}px, ${cardFlip.dy}px, 0) scale(${cardFlip.scaleX}, ${cardFlip.scaleY})`;
      surfaceEl.style.opacity = '0.9';

      if (avatarEl && avatarFlip?.valid) {
        const invScaleX = avatarFlip.scaleX / cardFlip.scaleX;
        const invScaleY = avatarFlip.scaleY / cardFlip.scaleY;
        const localDx = (avatarFlip.dx - cardFlip.dx) / cardFlip.scaleX;
        const localDy = (avatarFlip.dy - cardFlip.dy) / cardFlip.scaleY;
        avatarEl.style.transition = `transform 320ms ${curve}`;
        avatarEl.style.transform = `translate3d(${localDx}px, ${localDy}px, 0) scale(${invScaleX}, ${invScaleY})`;
      }

      closeTimerRef.current = window.setTimeout(() => {
        onCloseComplete();
      }, 305);
    } else {
      onCloseComplete();
    }
  }, [member, getLiveOrigin, reducedMotion, onCloseComplete, clearScheduledFrames]);

  useEffect(() => {
    if (!member) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [member, handleClose]);

  if (!member || !cosmetics || typeof document === 'undefined') return null;

  const resolvedAtmosphere = atmosphere ?? NEUTRAL_GRAPHITE_ATMOSPHERE;
  const tokens = theme === 'dark' ? resolvedAtmosphere.dark : resolvedAtmosphere.light;
  const art = resolveMemberArtComposition({
    member,
    cosmetics,
    hasExtractedAtmosphere: resolvedAtmosphere.isExtracted,
  });

  const isClassified = member.combatRank === 'X';
  const rankMeta = RANK_METADATA[member.combatRank];
  const themeStyle = getThemeBackgroundStyle(cosmetics.themeValue);
  const effectStyle = getEffectOverlayStyle(cosmetics.effectValue);

  return createPortal(
    <div
      data-testid="directory-expanded-profile"
      data-atmosphere-extracted={resolvedAtmosphere.isExtracted ? 'true' : 'false'}
      role="dialog"
      aria-modal="true"
      aria-label={`${member.displayName} member profile`}
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Coordinated Dimmed Backdrop */}
      <button
        type="button"
        aria-label="Close member profile"
        onClick={handleClose}
        className={`fixed inset-0 bg-black/66 backdrop-blur-[12px] cursor-default transition-opacity duration-300 ${
          phase === 'open' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Physically Expanding Collectible Surface Carrying Personalized Atmosphere */}
      <div
        ref={surfaceRef}
        className="relative z-10 w-full max-w-[660px] max-h-[88vh] overflow-y-auto overflow-x-hidden rounded-[36px] p-6 sm:p-8 will-change-transform"
        style={{
          backgroundImage: tokens.baseWash,
          boxShadow: `inset 0 1px 0 ${tokens.rimHighlight}, 0 0 0 1px var(--z-border-strong), 0 36px 80px -24px ${tokens.ambientShadow}`,
        }}
      >
        {/* Expanded Avatar-Derived Atmospheric Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[36px]"
          style={{
            backgroundImage: `${tokens.primaryGlow}, ${tokens.secondaryGlow}`,
          }}
        />

        {/* Equipped Cosmetic Theme & Effect Carried Into Expanded Profile */}
        {themeStyle.backgroundImage && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[36px] opacity-80"
            style={themeStyle}
          />
        )}
        {effectStyle && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[36px]"
            style={effectStyle}
          />
        )}

        {/* Restrained Oversized Rank Typography Behind Expanded Header */}
        {art.showRankWatermark && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 right-12 font-semibold tracking-[-0.06em] leading-none select-none"
            style={{
              fontSize: member.combatRank.length >= 3 ? '128px' : '156px',
              color:
                theme === 'dark'
                  ? 'rgba(237, 234, 226, 0.045)'
                  : 'rgba(20, 20, 24, 0.04)',
            }}
          >
            {member.combatRank}
          </span>
        )}

        <div className="relative z-10 space-y-6">
          {/* Top Context & Close Control */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-[var(--z-text-muted)]">
              <span>{rankMeta.tierName.toLowerCase()}</span>
              <span aria-hidden="true">·</span>
              <span>{member.membershipStatus.toLowerCase()}</span>
              {isCurrentMember && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--z-text-secondary)]">that&apos;s u btw.</span>
                </>
              )}
              {!isCurrentMember && isNewMember && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--z-text-secondary)]">new arrival</span>
                </>
              )}
            </div>

            <button
              type="button"
              data-testid="directory-expanded-close"
              onClick={handleClose}
              aria-label="Close member profile"
              className="w-9 h-9 rounded-full z-capsule z-capsule-interactive inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Expanded Portrait & Identity Header */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7">
            <div
              ref={avatarRef}
              data-testid="directory-expanded-avatar"
              className="self-start sm:self-center shrink-0 will-change-transform"
            >
              <DirectoryPortrait
                name={member.displayName}
                avatarUrl={member.avatarUrl}
                avatarZoom={member.avatarZoom}
                rank={member.combatRank}
                frameStyleKey={cosmetics.frameValue}
                size="expanded"
                showOverlappingRank
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="space-y-1">
                <h2 className="text-[32px] sm:text-[38px] font-semibold tracking-[-0.04em] text-[var(--z-text)] leading-none">
                  {member.displayName}
                </h2>

                {/* Official Public Designation (Clear Separation From Cosmetics) */}
                <p className="text-[14.5px] font-medium text-[var(--z-text-secondary)] pt-0.5">
                  {member.orgRole.toLowerCase()}
                </p>
              </div>

              {/* Equipped Cosmetic Title */}
              {cosmetics.titleValue && (
                <p className="text-[13.5px] text-[var(--z-text-muted)]">
                  equipped title — “{cosmetics.titleValue.toLowerCase()}”
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[var(--z-text-muted)] pt-0.5">
                <span className="font-mono-tabular">@{member.discordHandle}</span>
                {!isClassified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">roblox @{member.robloxHandle}</span>
                  </>
                )}
              </div>

              <MemberPresenceSummary
                identity={getMemberIdentity(member.id)}
                variant="inline"
                className="pt-1"
              />
            </div>
          </div>

          {/* Progressive Reveal Details */}
          <div
            className={`space-y-6 transition-all duration-300 ${
              contentRevealed
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
          >
            {/* Competitive Standing & Tenure Strip */}
            <div
              className="rounded-[26px] p-5 grid grid-cols-2 sm:grid-cols-4 gap-4"
              style={{
                backgroundColor:
                  theme === 'dark'
                    ? 'rgba(13, 13, 16, 0.42)'
                    : 'rgba(255, 255, 255, 0.56)',
                boxShadow: 'inset 0 0 0 1px var(--z-border)',
              }}
            >
              <div>
                <p className="text-[11.5px] text-[var(--z-text-muted)]">clan ranking</p>
                <p className="font-mono-tabular text-[19px] font-semibold text-[var(--z-text)] mt-1">
                  {overallRankingPosition ? `#${overallRankingPosition}` : '—'}
                </p>
              </div>

              <div>
                <p className="text-[11.5px] text-[var(--z-text-muted)]">rank ladder</p>
                <p className="font-mono-tabular text-[19px] font-semibold text-[var(--z-text)] mt-1">
                  {isClassified
                    ? 'classified'
                    : rankLadderPosition
                      ? `#${rankLadderPosition} in ${member.combatRank}`
                      : 'unplaced'}
                </p>
              </div>

              <div>
                <p className="text-[11.5px] text-[var(--z-text-muted)]">verified record</p>
                <p className="font-mono-tabular text-[19px] font-semibold text-[var(--z-text)] mt-1">
                  {isClassified ? 'redacted' : `${member.winRate.toFixed(1)}%`}
                </p>
              </div>

              <div>
                <p className="text-[11.5px] text-[var(--z-text-muted)]">member since</p>
                <p className="font-mono-tabular text-[15px] font-semibold text-[var(--z-text)] mt-1.5">
                  {formatEconomyDate(member.joinedDate)}
                </p>
              </div>
            </div>

            {/* Competitive Summary & Earned Distinctions */}
            {isClassified ? (
              <div className="pt-4 border-t border-[var(--z-border)] flex items-start gap-3 text-[13.5px] text-[var(--z-text-muted)] leading-relaxed">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 opacity-80" aria-hidden="true" />
                <span>
                  Rank X evaluation details, internal match records, and standing criteria are classified and not publicly disclosed.
                </span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--z-border)] text-[13px]">
                  <div className="flex items-center gap-2.5 text-[var(--z-text-secondary)]">
                    <Swords className="w-4 h-4 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
                    <span className="font-mono-tabular">{member.matchesPlayed} verified matches</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[var(--z-text-secondary)]">
                    <Trophy className="w-4 h-4 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
                    <span className="font-mono-tabular">{member.combatRating.toLocaleString()} rating</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[var(--z-text-secondary)]">
                    <Calendar className="w-4 h-4 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
                    <span>{rankMeta.tierName.toLowerCase()}</span>
                  </div>
                </div>

                {/* Earned Public Distinctions */}
                <div className="space-y-3 pt-4 border-t border-[var(--z-border)]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-[var(--z-text)]">
                      earned distinctions
                    </h3>
                    <span className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
                      {member.achievements.length} earned
                    </span>
                  </div>

                  {member.achievements.length === 0 ? (
                    <p className="text-[13.5px] text-[var(--z-text-muted)]">
                      no public distinctions recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {member.achievements.map((ach) => (
                        <div
                          key={ach.id}
                          className="rounded-[20px] px-4 py-3 flex items-start justify-between gap-4"
                          style={{
                            backgroundColor:
                              theme === 'dark'
                                ? 'rgba(13, 13, 16, 0.36)'
                                : 'rgba(255, 255, 255, 0.52)',
                            boxShadow: 'inset 0 0 0 1px var(--z-border)',
                          }}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <Award
                              className="w-4 h-4 text-[var(--z-text-secondary)] shrink-0 mt-0.5"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-semibold text-[var(--z-text)]">
                                {ach.title.toLowerCase()}
                              </p>
                              <p className="text-[12.5px] text-[var(--z-text-muted)] mt-0.5 leading-snug">
                                {ach.description}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono-tabular text-[11.5px] text-[var(--z-text-muted)] whitespace-nowrap shrink-0">
                            {formatEconomyDate(ach.awardedAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
