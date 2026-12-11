import { Flame, Trophy } from 'lucide-react';

interface StreakCapsulesRowProps {
  animatedCurrentStreak: number;
  bestStreak: number;
  claimedToday: boolean;
}

/**
 * Two compact floating information capsules for Current Streak and Personal Best.
 * Avoids oversized statistic cards while matching Overview's pill language.
 */
export function StreakCapsulesRow({
  animatedCurrentStreak,
  bestStreak,
  claimedToday,
}: StreakCapsulesRowProps) {
  return (
    <section aria-label="Streak information" className="flex flex-wrap items-center gap-3">
      {/* Current Streak Capsule */}
      <div
        data-testid="daily-capsule-current-streak"
        className="inline-flex items-center gap-3.5 pl-2.5 pr-5 py-2.5 rounded-full z-capsule"
      >
        <span className="relative w-9 h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
          <Flame className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          {!claimedToday && (
            <span
              className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#C1121F]"
              aria-hidden="true"
            />
          )}
        </span>
        <div className="flex items-baseline gap-2.5 leading-none">
          <span className="text-[13px] text-[var(--z-text-muted)]">current streak</span>
          <span className="font-mono-tabular text-[16px] font-semibold tracking-[-0.015em] text-[var(--z-text)]">
            {animatedCurrentStreak} {animatedCurrentStreak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>

      {/* Personal Best Streak Capsule */}
      <div
        data-testid="daily-capsule-best-streak"
        className="inline-flex items-center gap-3.5 pl-2.5 pr-5 py-2.5 rounded-full z-capsule"
      >
        <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
          <Trophy className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="flex items-baseline gap-2.5 leading-none">
          <span className="text-[13px] text-[var(--z-text-muted)]">personal best</span>
          <span className="font-mono-tabular text-[16px] font-semibold tracking-[-0.015em] text-[var(--z-text)]">
            {bestStreak} {bestStreak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>
    </section>
  );
}
