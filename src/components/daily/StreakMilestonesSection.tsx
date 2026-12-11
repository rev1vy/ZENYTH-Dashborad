import { useState } from 'react';
import { Award, Check, Compass, Crown, Flame, Shield } from 'lucide-react';
import type { StreakMilestoneItem } from '../../lib/daily-rewards-service';

interface StreakMilestonesSectionProps {
  milestones: StreakMilestoneItem[];
  reducedMotion: boolean;
  onClaimMilestone: (requiredDays: number) => void;
}

function getMilestoneIcon(requiredDays: number) {
  if (requiredDays >= 100) return Crown;
  if (requiredDays >= 60) return Shield;
  if (requiredDays >= 30) return Compass;
  if (requiredDays >= 14) return Award;
  return Flame;
}

export function StreakMilestonesSection({
  milestones,
  reducedMotion,
  onClaimMilestone,
}: StreakMilestonesSectionProps) {
  const [recentlyUnlocked, setRecentlyUnlocked] = useState<number | null>(null);

  const handleClaim = (requiredDays: number) => {
    setRecentlyUnlocked(requiredDays);
    onClaimMilestone(requiredDays);
  };

  return (
    <section aria-label="Streak milestones" className="space-y-4">
      <div className="px-1">
        <h2 className="text-[20px] sm:text-[21px] font-semibold tracking-[-0.022em] text-[var(--z-text)]">
          how consistent are u?
        </h2>
        <p className="text-[13px] text-[var(--z-text-muted)] mt-0.5">
          bonus drops for actually remembering to log in.
        </p>
      </div>

      <div className="space-y-3">
        {milestones.map((ms) => {
          const Icon = getMilestoneIcon(ms.requiredDays);
          const isCompleted = ms.state === 'completed';
          const isClaimable = ms.state === 'claimable';
          const animateReveal = !reducedMotion && recentlyUnlocked === ms.requiredDays && isCompleted;

          return (
            <div
              key={ms.id}
              data-testid={`streak-milestone-${ms.requiredDays}`}
              data-state={ms.state}
              className={`z-capsule rounded-[28px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                reducedMotion
                  ? ''
                  : 'transition-[transform,box-shadow,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${isClaimable ? 'z-capsule-active' : ''}`}
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                {/* Circular milestone icon */}
                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                    isCompleted
                      ? 'bg-[var(--z-text)] text-[var(--z-bg)]'
                      : isClaimable
                      ? 'z-daily-today-node text-[var(--z-text)]'
                      : 'z-capsule-well text-[var(--z-text-muted)]'
                  } ${animateReveal ? 'z-reward-confirm-pop' : ''}`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" strokeWidth={2.25} />
                  ) : (
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </span>

                {/* Milestone title, reward & progress */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <p className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--z-text)]">
                      {ms.label}
                    </p>
                    <span className="font-mono-tabular text-[12px] text-[var(--z-text-secondary)]">
                      +{ms.tokens.toLocaleString()} zt · +{ms.xp.toLocaleString()} xp
                    </span>
                  </div>

                  {isCompleted || isClaimable ? (
                    <p className="text-[13px] text-[var(--z-text-secondary)]">
                      {ms.note}
                    </p>
                  ) : (
                    <div className="flex items-center gap-3 max-w-[260px]">
                      <div className="h-1.5 flex-1 rounded-full z-capsule-well overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--z-text)]/70 transition-[width] duration-300 ease-out"
                          style={{ width: `${ms.progressPct}%` }}
                        />
                      </div>
                      <span className="font-mono-tabular text-[12px] text-[var(--z-text-muted)] shrink-0">
                        {ms.progressDays} / {ms.requiredDays}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right State Pill / Action */}
              <div className="flex items-center justify-end shrink-0">
                {isClaimable ? (
                  <button
                    type="button"
                    data-testid={`milestone-claim-${ms.requiredDays}`}
                    onClick={() => handleClaim(ms.requiredDays)}
                    className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-[var(--z-text)] text-[var(--z-bg)] text-[13px] font-medium hover:opacity-90 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
                  >
                    claim bonus
                  </button>
                ) : isCompleted ? (
                  <span className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text-secondary)]">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                    <span>completed</span>
                  </span>
                ) : (
                  <span className="font-mono-tabular text-[12px] text-[var(--z-text-muted)] pr-1">
                    {ms.requiredDays - ms.progressDays}d left
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
