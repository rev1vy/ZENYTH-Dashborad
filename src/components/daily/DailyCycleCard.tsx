import { useEffect, useState } from 'react';
import { Check, Clock, Crown, Gift, Loader2 } from 'lucide-react';
import { buildDailyRewardTrack } from '../../lib/overview-logic';
import {
  formatTimeUntilUtcReset,
  getDailySupportingMessage,
  type DailyClaimPhase,
} from '../../lib/daily-rewards-service';

interface DailyCycleCardProps {
  streakDays: number;
  bestStreak: number;
  claimedToday: boolean;
  claimPhase: DailyClaimPhase;
  animatedXp: number;
  recentXpDelta: number | null;
  justClaimedDay: number | null;
  reducedMotion: boolean;
  onClaim: () => void;
}

export function DailyCycleCard({
  streakDays,
  bestStreak,
  claimedToday,
  claimPhase,
  animatedXp,
  recentXpDelta,
  justClaimedDay,
  reducedMotion,
  onClaim,
}: DailyCycleCardProps) {
  const track = buildDailyRewardTrack(streakDays, claimedToday);
  const [resetCountdown, setResetCountdown] = useState(() => formatTimeUntilUtcReset());

  useEffect(() => {
    const id = window.setInterval(() => {
      setResetCountdown(formatTimeUntilUtcReset());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const isPending = claimPhase === 'pending';

  const supportingMessage = getDailySupportingMessage({
    streakDays,
    bestStreak,
    claimedToday,
    claimPhase,
    justClaimed: justClaimedDay !== null && claimedToday,
  });

  return (
    <section
      aria-label="Daily reward cycle"
      data-testid="daily-cycle-card"
      data-shared-id="daily-surface"
      className="z-overview-surface rounded-[36px] p-6 sm:p-9 space-y-8"
    >
      {/* Top Row: Cycle Header + Next Reset Pill + Confirmed XP Capsule */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[var(--z-text)]">
            7-day cycle
          </h2>
          <span className="text-[14px] text-[var(--z-text-muted)] font-mono-tabular">
            day {track.currentDay} of 7
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            data-testid="daily-reset-timer"
            className="inline-flex items-center gap-2 h-8.5 px-3.5 rounded-full z-capsule-well text-[12px] text-[var(--z-text-secondary)]"
          >
            <Clock className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.8} aria-hidden="true" />
            <span className="font-mono-tabular">resets in {resetCountdown}</span>
          </div>

          <div
            data-testid="daily-cycle-xp-pill"
            data-shared-id="daily-balance-xp"
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full z-capsule-well text-[12px]"
          >
            <span className="font-mono-tabular font-semibold text-[var(--z-text)]">
              {animatedXp.toLocaleString()}
            </span>
            <span className="text-[var(--z-text-muted)]">xp</span>
            {recentXpDelta !== null && (
              <span className="font-mono-tabular text-[var(--z-text-secondary)] pl-0.5">
                +{recentXpDelta}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Middle: Seven Circular Daily Reward Indicators */}
      <div className="relative py-2">
        {/* Whisper-quiet hairline connector behind circular nodes */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-10 right-10 top-[36px] h-[1px] bg-[var(--z-border-subtle)]"
        />

        <ol className="relative grid grid-cols-7 gap-1.5 sm:gap-3">
          {track.slots.map((slot) => {
            const isClaimed = slot.status === 'claimed';
            const isToday = slot.status === 'today';
            const animatePop = !reducedMotion && justClaimedDay === slot.day && isClaimed;

            return (
              <li
                key={slot.day}
                data-testid={`daily-page-slot-${slot.day}`}
                data-status={slot.status}
                className="flex flex-col items-center text-center"
              >
                <div
                  className={`relative w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isClaimed
                      ? 'bg-[var(--z-text)] text-[var(--z-bg)] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.34)]'
                      : isToday
                      ? 'z-daily-today-node text-[var(--z-text)] scale-[1.06]'
                      : 'z-capsule-well text-[var(--z-text-muted)]'
                  } ${animatePop ? 'z-reward-confirm-pop' : ''}`}
                >
                  {isClaimed ? (
                    <Check className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2.25} />
                  ) : slot.isMilestone ? (
                    <Crown className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.7} />
                  ) : (
                    <span className="font-mono-tabular text-[13px] sm:text-[15px] font-semibold">
                      {slot.day}
                    </span>
                  )}

                  {isToday && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#C1121F] ring-2 ring-[var(--z-surface)]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <span
                  className={`mt-3 text-[11px] sm:text-[13px] leading-none ${
                    isToday
                      ? 'text-[var(--z-text)] font-medium'
                      : 'text-[var(--z-text-muted)]'
                  }`}
                >
                  day {slot.day}
                </span>

                <span
                  className={`mt-1.5 font-mono-tabular text-[11px] sm:text-[12px] leading-none whitespace-nowrap ${
                    isToday
                      ? 'text-[var(--z-text)] font-medium'
                      : 'text-[var(--z-text-secondary)]'
                  }`}
                >
                  +{slot.tokens}
                  <span className="hidden sm:inline"> zt</span>
                </span>

                <span className="hidden sm:inline mt-1 font-mono-tabular text-[11px] leading-none text-[var(--z-text-muted)]">
                  +{slot.xp} xp
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Bottom Row: Today's Reward Summary + Contextual Copy + Prominent Pill Claim Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pt-1">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[14px]">
            <span className="text-[var(--z-text-muted)]">
              {claimedToday ? 'claimed today' : "today's reward"}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full z-capsule-well font-mono-tabular text-[13px] font-medium text-[var(--z-text)]">
              +{track.todayReward.tokens} zt
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full z-capsule-well font-mono-tabular text-[13px] font-medium text-[var(--z-text-secondary)]">
              +{track.todayReward.xp} xp
            </span>
          </div>
          <p
            data-testid="daily-supporting-message"
            className="text-[14px] text-[var(--z-text-secondary)]"
          >
            {supportingMessage}
          </p>
        </div>

        <button
          type="button"
          data-testid="daily-page-claim-button"
          onClick={onClaim}
          disabled={claimedToday || isPending}
          className={`inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full text-[15px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            claimedToday
              ? 'z-capsule-well text-[var(--z-text-secondary)] cursor-default'
              : isPending
              ? 'bg-[var(--z-text)]/80 text-[var(--z-bg)] scale-[0.97] cursor-wait'
              : 'bg-[var(--z-text)] text-[var(--z-bg)] hover:opacity-92 active:scale-[0.97] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.45)] cursor-pointer'
          }`}
        >
          {claimedToday ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.25} />
              <span>claimed</span>
            </>
          ) : isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
              <span>claiming...</span>
            </>
          ) : (
            <>
              <Gift className="w-4 h-4" strokeWidth={1.85} />
              <span>claim today&apos;s reward</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
