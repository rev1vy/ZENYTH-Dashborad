import { Check, Lock } from 'lucide-react';
import {
  formatAchievementDate,
  type PublicAchievementItem,
} from '../../lib/achievements-logic';
import { AchievementGlyph } from './AchievementGlyph';

interface AchievementTileProps {
  achievement: PublicAchievementItem;
  isEquippedTitle: boolean;
  onSelect: (achievement: PublicAchievementItem) => void;
}

export function AchievementTile({
  achievement,
  isEquippedTitle,
  onSelect,
}: AchievementTileProps) {
  const isHiddenLocked = achievement.hidden && !achievement.unlocked;
  const hasProgressBar =
    !achievement.unlocked &&
    !isHiddenLocked &&
    typeof achievement.progress === 'number' &&
    typeof achievement.target === 'number' &&
    achievement.target > 1;

  const progressPct =
    hasProgressBar && achievement.target
      ? Math.min(100, Math.round(((achievement.progress ?? 0) / achievement.target) * 100))
      : 0;

  return (
    <button
      type="button"
      data-testid={`achievement-tile-${achievement.id}`}
      data-flip-id={achievement.id}
      onClick={() => onSelect(achievement)}
      className="z-capsule z-capsule-interactive rounded-[28px] p-5 text-left flex flex-col justify-between gap-4 min-h-[172px] cursor-pointer"
      style={isHiddenLocked ? { opacity: 0.78 } : !achievement.unlocked ? { opacity: 0.88 } : undefined}
    >
      {/* Top Row: Circular Icon + Explicit Status */}
      <div className="flex items-start justify-between gap-3">
        <span
          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300"
          style={
            achievement.unlocked
              ? {
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                  boxShadow:
                    '0 10px 22px -12px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                }
              : {
                  backgroundColor: 'var(--z-capsule-well)',
                  color: 'var(--z-text-muted)',
                }
          }
        >
          <AchievementGlyph iconKey={achievement.iconKey} className="w-[18px] h-[18px]" />
        </span>

        <div className="text-right">
          {achievement.unlocked ? (
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--z-text-secondary)]">
              <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>{isEquippedTitle ? 'title equipped' : 'unlocked'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--z-text-muted)]">
              <Lock className="w-3 h-3" strokeWidth={1.9} aria-hidden="true" />
              <span>{isHiddenLocked ? 'hidden' : 'locked'}</span>
            </span>
          )}
          <p className="text-[11px] text-[var(--z-text-muted)] mt-0.5">
            {achievement.category}
          </p>
        </div>
      </div>

      {/* Middle: Title + Requirement */}
      <div className="space-y-1">
        <h3 className="text-[16.5px] font-semibold tracking-[-0.02em] text-[var(--z-text)] leading-snug">
          {achievement.title}
        </h3>
        <p className="text-[13px] text-[var(--z-text-secondary)] leading-relaxed line-clamp-2">
          {achievement.requirement}
        </p>
      </div>

      {/* Footer: Unlock Date, Progress Bar, or Hidden Whisper */}
      <div className="pt-1">
        {achievement.unlocked ? (
          <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--z-text-muted)]">
            <span>{formatAchievementDate(achievement.unlockedAt)}</span>
            {achievement.rewardTitle && (
              <span className="text-[var(--z-text-secondary)] font-medium truncate">
                title: “{achievement.rewardTitle}”
              </span>
            )}
          </div>
        ) : isHiddenLocked ? (
          <p className="text-[11.5px] text-[var(--z-text-muted)]">
            undiscovered record
          </p>
        ) : (
          <div className="space-y-1.5">
            {achievement.progressLabel && (
              <p className="font-mono-tabular text-[11.5px] text-[var(--z-text-muted)]">
                {achievement.progressLabel}
              </p>
            )}
            {hasProgressBar && (
              <div
                className="h-1.5 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--z-capsule-well)' }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: 'var(--z-text-muted)',
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
