import { ArrowUpRight, Check, Gift, Loader2, Star } from 'lucide-react';
import {
  buildDailyRewardTrack,
  computeTrackProgressPercent,
} from '../../lib/overview-logic';
import {
  getDailySupportingMessage,
  type DailyClaimPhase,
} from '../../lib/daily-rewards-service';

interface DailyRewardsSurfaceProps {
  streakDays: number;
  bestStreak: number;
  claimedToday: boolean;
  claimPhase: DailyClaimPhase;
  animatedTokens: number;
  animatedXp: number;
  justClaimedDay: number | null;
  reducedMotion: boolean;
  onClaim: (claimingDay: number) => void;
  onOpenFullPage?: () => void;
}

export function DailyRewardsSurface({
  streakDays,
  bestStreak,
  claimedToday,
  claimPhase,
  animatedTokens,
  animatedXp,
  justClaimedDay,
  reducedMotion,
  onClaim,
  onOpenFullPage,
}: DailyRewardsSurfaceProps) {
  const track = buildDailyRewardTrack(streakDays, claimedToday);
  const progressRatio = computeTrackProgressPercent(track.slots);
  const isPending = claimPhase === 'pending';

  const handleClaim = () => {
    if (claimedToday || isPending) return;
    onClaim(track.currentDay);
  };

  const supportingLine = getDailySupportingMessage({
    streakDays,
    bestStreak,
    claimedToday,
    claimPhase,
    justClaimed: justClaimedDay !== null && claimedToday,
  });

  return (
    <section
      aria-label="Daily rewards"
      data-testid="daily-rewards-surface"
      data-shared-id="daily-surface"
      className="z-overview-surface rounded-[36px] p-6 sm:p-8 flex flex-col justify-between gap-7"
    >
      {/* Top Row: Heading + Separate Confirmed Balance Capsules */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.025em] leading-tight text-[var(--z-text)]">
              daily rewards
            </h2>
            {onOpenFullPage && (
              <button
                type="button"
                data-testid="daily-open-full-page"
                onClick={onOpenFullPage}
                aria-label="Open Daily Rewards page"
                className="w-7 h-7 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] transition-colors cursor-pointer"
              >
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
            )}
          </div>
          <p className="text-[14px] sm:text-[15px] text-[var(--z-text-secondary)] mt-1">
            literally free stuff. don&apos;t overthink it.
          </p>
        </div>

        {/* Confirmed Balances — ZT Tokens and XP strictly separated */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            data-testid="daily-balance-zt"
            data-shared-id="daily-balance-zt"
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full z-capsule-well text-[13px]"
          >
            <span className="font-mono-tabular font-semibold text-[var(--z-text)]">
              {animatedTokens.toLocaleString()}
            </span>
            <span className="text-[var(--z-text-muted)]">zt</span>
            {justClaimedDay !== null && claimedToday && (
              <span className="font-mono-tabular text-[12px] text-[var(--z-text-secondary)] pl-0.5">
                +{track.todayReward.tokens}
              </span>
            )}
          </div>
          <div
            data-testid="daily-balance-xp"
            data-shared-id="daily-balance-xp"
            className="inline-flex items-center gap-1.5 h-8.5 px-3.5 rounded-full z-capsule-well text-[13px]"
          >
            <span className="font-mono-tabular font-semibold text-[var(--z-text)]">
              {animatedXp.toLocaleString()}
            </span>
            <span className="text-[var(--z-text-muted)]">xp</span>
            {justClaimedDay !== null && claimedToday && (
              <span className="font-mono-tabular text-[12px] text-[var(--z-text-secondary)] pl-0.5">
                +{track.todayReward.xp}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Middle: 7-Day Circular Progression Track with Confirmed Animated Connector */}
      <div className="relative py-1">
        {/* Base Track Hairline */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-[7.14%] right-[7.14%] top-[26px] h-[1.5px] rounded-full bg-[var(--z-border-subtle)] overflow-hidden"
        >
          {/* Confirmed Progression Fill — advances strictly on confirmed claim */}
          <div
            data-testid="daily-track-progress-fill"
            data-progress={progressRatio.toFixed(4)}
            className={`h-full w-full origin-left rounded-full bg-[var(--z-text)]/55 ${
              reducedMotion
                ? ''
                : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
            }`}
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        <ol className="relative grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {track.slots.map((slot) => {
            const isClaimed = slot.status === 'claimed';
            const isToday = slot.status === 'today';
            const animatePop = !reducedMotion && justClaimedDay === slot.day && isClaimed;

            return (
              <li
                key={slot.day}
                data-testid={`daily-slot-${slot.day}`}
                data-status={slot.status}
                className="flex flex-col items-center text-center"
              >
                <div
                  className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isClaimed
                      ? 'bg-[var(--z-text)] text-[var(--z-bg)] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.28)]'
                      : isToday
                      ? 'z-daily-today-node text-[var(--z-text)] scale-[1.05]'
                      : 'z-capsule-well text-[var(--z-text-muted)]'
                  } ${animatePop ? 'z-reward-confirm-pop' : ''}`}
                >
                  {isClaimed ? (
                    <Check className="w-4 h-4" strokeWidth={2.25} />
                  ) : slot.isMilestone ? (
                    <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.75} />
                  ) : (
                    <span className="font-mono-tabular text-[13px] font-semibold">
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
                  className={`mt-2.5 text-[11px] sm:text-[12px] leading-none ${
                    isToday
                      ? 'text-[var(--z-text)] font-medium'
                      : 'text-[var(--z-text-muted)]'
                  }`}
                >
                  day {slot.day}
                </span>

                <span
                  className={`mt-1 font-mono-tabular text-[11px] leading-none ${
                    isToday
                      ? 'text-[var(--z-text-secondary)] font-medium'
                      : 'text-[var(--z-text-muted)]/75'
                  }`}
                >
                  +{slot.tokens}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Bottom Row: Clean Supporting Copy (no redundant streak pill) + Tactile Pill Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div className="min-w-0">
          {claimedToday || isPending ? (
            <p
              data-testid="daily-overview-supporting-copy"
              className="text-[13.5px] sm:text-[14px] text-[var(--z-text-secondary)]"
            >
              {supportingLine}
            </p>
          ) : (
            <div
              data-testid="daily-overview-supporting-copy"
              className="flex flex-wrap items-center gap-2 text-[13.5px]"
            >
              <span className="text-[var(--z-text-muted)]">today</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full z-capsule-well font-mono-tabular text-[12.5px] font-medium text-[var(--z-text)]">
                +{track.todayReward.tokens} zt
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full z-capsule-well font-mono-tabular text-[12.5px] font-medium text-[var(--z-text-secondary)]">
                +{track.todayReward.xp} xp
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          data-testid="daily-claim-button"
          onClick={handleClaim}
          disabled={claimedToday || isPending}
          className={`inline-flex items-center justify-center gap-2.5 h-11 px-6 rounded-full text-[14px] font-medium whitespace-nowrap shrink-0 transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            claimedToday
              ? 'z-capsule-well text-[var(--z-text-secondary)] cursor-default'
              : isPending
              ? 'bg-[var(--z-text)]/80 text-[var(--z-bg)] scale-[0.975] cursor-wait'
              : 'bg-[var(--z-text)] text-[var(--z-bg)] hover:opacity-92 active:scale-[0.965] shadow-[0_8px_20px_-10px_rgba(0,0,0,0.36)] cursor-pointer'
          }`}
        >
          {claimedToday ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.2} />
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
