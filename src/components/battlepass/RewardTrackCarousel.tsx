import { useEffect, useRef } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Circle,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Tag,
} from 'lucide-react';
import { ZenythTokenIcon } from '../navigation/NavIcons';
import {
  evaluateTrackTileState,
  type BattlePassRewardItem,
  type BattlePassRewardKind,
  type BattlePassTier,
  type BattlePassTileState,
  type BattlePassTrack,
  type SeasonProgressSummary,
} from '../../lib/battle-pass-logic';

interface RewardTrackCarouselProps {
  tiers: BattlePassTier[];
  progress: SeasonProgressSummary;
  claimedFreeTiers: number[];
  claimedPremiumTiers: number[];
  premiumUnlocked: boolean;
  selectedId: string;
  scrollTargetTier: number | null;
  reducedMotion: boolean;
  onSelectReward: (reward: BattlePassRewardItem) => void;
  onJumpToCurrentTier: () => void;
  onScrollHandled: () => void;
}

function RewardGlyph({
  kind,
  inverted,
}: {
  kind: BattlePassRewardKind;
  inverted?: boolean;
}) {
  const cls = `w-4 h-4 ${inverted ? 'text-current' : 'text-[var(--z-text-secondary)]'}`;
  switch (kind) {
    case 'zt':
      return <ZenythTokenIcon className={cls} />;
    case 'title':
      return <Tag className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'frame':
      return <Circle className={cls} strokeWidth={2.1} aria-hidden="true" />;
    case 'background':
      return <ImageIcon className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'effect':
      return <Sparkles className={cls} strokeWidth={1.8} aria-hidden="true" />;
  }
}

function tileStateLabel(state: BattlePassTileState): string {
  switch (state) {
    case 'claimed':
      return 'claimed';
    case 'ready':
      return 'ready';
    case 'locked':
      return 'locked';
    case 'premium-preview':
      return 'preview';
  }
}

export function RewardTrackCarousel({
  tiers,
  progress,
  claimedFreeTiers,
  claimedPremiumTiers,
  premiumUnlocked,
  selectedId,
  scrollTargetTier,
  reducedMotion,
  onSelectReward,
  onJumpToCurrentTier,
  onScrollHandled,
}: RewardTrackCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const tierRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const didInitialScrollRef = useRef(false);

  const scrollToTier = (tierNum: number, instant = false) => {
    const scroller = scrollerRef.current;
    const node = tierRefs.current.get(tierNum);
    if (!scroller || !node) return;
    const targetLeft =
      node.offsetLeft - scroller.clientWidth / 2 + node.clientWidth / 2;
    scroller.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: instant || reducedMotion ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    if (didInitialScrollRef.current) return;
    didInitialScrollRef.current = true;
    const raf = requestAnimationFrame(() => {
      scrollToTier(progress.currentTier, true);
    });
    return () => cancelAnimationFrame(raf);
  }, [progress.currentTier]);

  useEffect(() => {
    if (scrollTargetTier === null) return;
    scrollToTier(scrollTargetTier, false);
    onScrollHandled();
  }, [scrollTargetTier]);

  const scrollByStep = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const delta = Math.max(320, Math.round(scroller.clientWidth * 0.65)) * direction;
    scroller.scrollBy({
      left: delta,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  // Continuous rail fill fraction across the 30 circular tier centers
  const railFillRatio =
    tiers.length <= 1
      ? 1
      : Math.min(
          1,
          Math.max(
            0,
            (progress.currentTier - 1 + progress.tierProgressPercent / 100) /
              (tiers.length - 1)
          )
        );

  const renderTile = (item: BattlePassRewardItem, track: BattlePassTrack) => {
    const state = evaluateTrackTileState({
      tier: item.tier,
      track,
      currentTier: progress.currentTier,
      claimedFreeTiers,
      claimedPremiumTiers,
      premiumUnlocked,
    });
    const isSelected = selectedId === item.id;
    const isReady = state === 'ready';
    const isClaimed = state === 'claimed';
    const isLocked = state === 'locked' || state === 'premium-preview';

    return (
      <button
        key={item.id}
        type="button"
        data-testid={`bp-tile-${track}-${item.tier}`}
        aria-pressed={isSelected}
        aria-label={`Tier ${item.tier} ${track} reward: ${item.name} (${tileStateLabel(state)})`}
        onClick={() => onSelectReward(item)}
        className={`w-full text-left rounded-[24px] p-3.5 transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[118px] relative ${
          isReady && isSelected
            ? ''
            : isSelected
              ? 'z-capsule ring-2 ring-[var(--z-dock-active-bg)]'
              : 'z-capsule z-capsule-interactive'
        }`}
        style={
          isReady && isSelected
            ? {
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
                boxShadow:
                  '0 14px 30px -14px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
              }
            : isLocked
              ? { opacity: isSelected ? 0.96 : 0.72 }
              : undefined
        }
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={
              isReady && isSelected
                ? { backgroundColor: 'rgba(0, 0, 0, 0.12)' }
                : isReady
                  ? {
                      backgroundColor: 'var(--z-dock-active-bg)',
                      color: 'var(--z-dock-active-fg)',
                    }
                  : { backgroundColor: 'var(--z-capsule-well)' }
            }
          >
            {isReady && !isSelected ? (
              <RewardGlyph kind={item.kind} inverted />
            ) : (
              <RewardGlyph kind={item.kind} inverted={isReady && isSelected} />
            )}
          </span>

          <span
            className={`text-[11px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
              isReady && isSelected
                ? 'opacity-85'
                : isReady
                  ? 'text-[var(--z-text)]'
                  : 'text-[var(--z-text-muted)]'
            }`}
          >
            {isClaimed && <Check className="w-3 h-3" strokeWidth={2.3} aria-hidden="true" />}
            {isLocked && <Lock className="w-3 h-3" strokeWidth={1.9} aria-hidden="true" />}
            <span>{tileStateLabel(state)}</span>
          </span>
        </div>

        <div className="mt-3 space-y-0.5">
          <p
            className={`text-[13px] font-semibold leading-snug line-clamp-2 ${
              isReady && isSelected ? 'text-current' : 'text-[var(--z-text)]'
            }`}
          >
            {item.name}
          </p>
          <p
            className={`text-[11.5px] truncate ${
              isReady && isSelected ? 'opacity-75' : 'text-[var(--z-text-muted)]'
            }`}
          >
            {item.subtitle}
          </p>
        </div>
      </button>
    );
  };

  return (
    <section
      aria-label="Seasonal reward track"
      data-testid="bp-track-section"
      className="z-overview-surface rounded-[34px] p-5 sm:p-6 space-y-5"
    >
      {/* Track Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-2.5 text-[12.5px] text-[var(--z-text-muted)]">
          <span className="text-[14px] font-semibold text-[var(--z-text)]">reward track</span>
          <span aria-hidden="true">·</span>
          <span>top: free</span>
          <span aria-hidden="true">·</span>
          <span>bottom: premium (cosmetic preview)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="bp-jump-current-btn"
            onClick={onJumpToCurrentTier}
            className="z-capsule z-capsule-interactive h-9 px-3.5 rounded-full text-[12.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            tier {progress.currentTier}
          </button>

          <button
            type="button"
            aria-label="Scroll to previous tiers"
            onClick={() => scrollByStep(-1)}
            className="z-capsule z-capsule-interactive w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Scroll to next tiers"
            onClick={() => scrollByStep(1)}
            className="z-capsule z-capsule-interactive w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrolling Track */}
      <div
        ref={scrollerRef}
        data-testid="bp-track-scroller"
        className="overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: 'thin' }}
      >
        <div className="relative inline-flex gap-3 px-1 min-w-max">
          {/* Continuous Horizontal Progress Rail aligned with circular tier badges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[76px] right-[76px] top-[153px] h-[3px] rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--z-capsule-well)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500 [transition-timing-function:var(--ease-out-expo)]"
              style={{
                width: `${Math.round(railFillRatio * 100)}%`,
                backgroundColor: 'var(--z-dock-active-bg)',
              }}
            />
          </div>

          {tiers.map((tierObj) => {
            const isUnlocked = tierObj.tier <= progress.currentTier;
            const isCurrent = tierObj.tier === progress.currentTier;
            const isColumnSelected =
              selectedId === tierObj.free.id || selectedId === tierObj.premium.id;

            return (
              <div
                key={tierObj.tier}
                ref={(el) => {
                  if (el) {
                    tierRefs.current.set(tierObj.tier, el);
                  } else {
                    tierRefs.current.delete(tierObj.tier);
                  }
                }}
                data-testid={`bp-tier-col-${tierObj.tier}`}
                className="w-[152px] sm:w-[162px] shrink-0 snap-center flex flex-col items-center gap-3.5"
              >
                {/* Free Track Tile */}
                {renderTile(tierObj.free, 'free')}

                {/* Circular Tier Node on Connected Progress Line */}
                <div className="relative z-10 h-10 flex items-center justify-center">
                  <button
                    type="button"
                    aria-label={`Select tier ${tierObj.tier}`}
                    onClick={() => onSelectReward(tierObj.free)}
                    className={`w-9 h-9 rounded-full font-mono-tabular text-[12.5px] font-semibold inline-flex items-center justify-center transition-transform duration-150 cursor-pointer ${
                      isColumnSelected ? 'scale-105' : ''
                    }`}
                    style={
                      isUnlocked
                        ? {
                            backgroundColor: 'var(--z-dock-active-bg)',
                            color: 'var(--z-dock-active-fg)',
                            boxShadow: isCurrent
                              ? '0 0 0 4px var(--z-border-strong), 0 8px 18px -8px rgba(0, 0, 0, 0.45)'
                              : '0 6px 14px -8px rgba(0, 0, 0, 0.35)',
                          }
                        : {
                            backgroundColor: 'var(--z-surface-elevated)',
                            color: 'var(--z-text-muted)',
                            border: '1px solid var(--z-border)',
                          }
                    }
                  >
                    {tierObj.tier}
                  </button>
                </div>

                {/* Premium Track Tile */}
                {renderTile(tierObj.premium, 'premium')}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
