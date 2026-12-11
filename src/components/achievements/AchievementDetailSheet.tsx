import { Check, Lock, X } from 'lucide-react';
import {
  formatAchievementDate,
  type PublicAchievementItem,
} from '../../lib/achievements-logic';
import { OriginModalSurface } from '../ui/OriginModalSurface';
import { AchievementGlyph } from './AchievementGlyph';

interface AchievementDetailSheetProps {
  achievement: PublicAchievementItem | null;
  currentSelectedTitle: string;
  reducedMotion: boolean;
  onEquipTitle: (title: string) => void;
  onClose: () => void;
}

export function AchievementDetailSheet({
  achievement,
  currentSelectedTitle,
  reducedMotion,
  onEquipTitle,
  onClose,
}: AchievementDetailSheetProps) {
  const isHiddenLocked = Boolean(achievement && achievement.hidden && !achievement.unlocked);
  const canEquipTitle = Boolean(achievement && achievement.unlocked && achievement.rewardTitle);
  const isEquipped = Boolean(
    canEquipTitle &&
      achievement?.rewardTitle &&
      currentSelectedTitle.toLowerCase() === achievement.rewardTitle.toLowerCase()
  );

  const hasProgress = Boolean(
    achievement &&
      !achievement.unlocked &&
      !isHiddenLocked &&
      typeof achievement.progress === 'number' &&
      typeof achievement.target === 'number' &&
      achievement.target > 0
  );
  const progressPct =
    hasProgress && achievement?.target
      ? Math.min(100, Math.round(((achievement.progress ?? 0) / achievement.target) * 100))
      : 0;

  return (
    <OriginModalSurface
      open={Boolean(achievement)}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      backdropClassName="bg-black/55 backdrop-blur-md"
      surfaceClassName="z-overview-surface z-overview-apple-type w-full max-w-[460px] max-h-[90vh] overflow-y-auto rounded-[34px] p-6 sm:p-7 space-y-6"
      testId="achievement-detail-sheet"
      ariaLabelledBy="achievement-detail-title"
    >
      {achievement && (
        <>
          {/* Top Close & Icon */}
          <div className="flex items-start justify-between gap-4">
            <span
              className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
              style={
                achievement.unlocked
                  ? {
                      backgroundColor: 'var(--z-dock-active-bg)',
                      color: 'var(--z-dock-active-fg)',
                      boxShadow:
                        '0 14px 28px -12px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
                    }
                  : {
                      backgroundColor: 'var(--z-capsule-well)',
                      color: 'var(--z-text-muted)',
                    }
              }
            >
              <AchievementGlyph iconKey={achievement.iconKey} className="w-6 h-6" />
            </span>

            <button
              type="button"
              aria-label="Close achievement detail"
              data-testid="achievement-detail-close"
              onClick={onClose}
              className="z-capsule z-capsule-interactive w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          {/* Title & Metadata */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
              <span>{achievement.category}</span>
              {achievement.tierLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{achievement.tierLabel}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {achievement.unlocked
                  ? `unlocked ${formatAchievementDate(achievement.unlockedAt)}`
                  : isHiddenLocked
                    ? 'hidden record'
                    : 'locked'}
              </span>
            </div>

            <h2
              id="achievement-detail-title"
              data-testid="achievement-detail-heading"
              className="text-[24px] font-semibold tracking-[-0.03em] text-[var(--z-text)] leading-tight"
            >
              {achievement.title}
            </h2>

            <p className="text-[14.5px] text-[var(--z-text-secondary)] leading-relaxed">
              {achievement.requirement}
            </p>
          </div>

          {/* Status / Progress Well */}
          {achievement.unlocked ? (
            <div
              className="rounded-[22px] p-4 space-y-1"
              style={{ backgroundColor: 'var(--z-capsule-well)' }}
            >
              <p className="text-[12px] font-medium text-[var(--z-text)]">would u look at that.</p>
              <p className="text-[12.5px] text-[var(--z-text-muted)]">
                permanently recorded on your zenyth profile
                {achievement.unlockedAt ? ` on ${formatAchievementDate(achievement.unlockedAt)}.` : '.'}
              </p>
            </div>
          ) : isHiddenLocked ? (
            <div
              className="rounded-[22px] p-4 flex items-center gap-3"
              style={{ backgroundColor: 'var(--z-capsule-well)' }}
            >
              <Lock className="w-4 h-4 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
              <p className="text-[13px] text-[var(--z-text-muted)]">
                requirements stay hidden until verified on your account.
              </p>
            </div>
          ) : (
            <div
              className="rounded-[22px] p-4 space-y-2"
              style={{ backgroundColor: 'var(--z-capsule-well)' }}
            >
              <div className="flex items-center justify-between text-[12px] text-[var(--z-text-muted)] font-mono-tabular">
                <span>progress</span>
                <span>{achievement.progressLabel ?? 'in progress'}</span>
              </div>
              {hasProgress && (
                <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/15 dark:bg-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: 'var(--z-dock-active-bg)',
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Footer Actions: Equip Title if granted */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--z-border)]">
            {achievement.rewardTitle ? (
              <div className="text-[12.5px]">
                <span className="text-[var(--z-text-muted)]">profile title: </span>
                <span className="font-medium text-[var(--z-text)]">
                  “{achievement.rewardTitle}”
                </span>
              </div>
            ) : (
              <span className="text-[12.5px] text-[var(--z-text-muted)]">
                collection distinction
              </span>
            )}

            {canEquipTitle ? (
              isEquipped ? (
                <span
                  data-testid="achievement-title-equipped"
                  className="z-capsule h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--z-text-secondary)]"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  <span>equipped</span>
                </span>
              ) : (
                <button
                  type="button"
                  data-testid="achievement-equip-title-btn"
                  onClick={() => onEquipTitle(achievement.rewardTitle!)}
                  className="h-10 px-5 rounded-full inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                  style={{
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                    boxShadow:
                      '0 10px 22px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                  }}
                >
                  <span>equip title</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="z-capsule z-capsule-interactive h-10 px-5 rounded-full text-[13px] font-medium text-[var(--z-text)] cursor-pointer"
              >
                done
              </button>
            )}
          </div>
        </>
      )}
    </OriginModalSurface>
  );
}
