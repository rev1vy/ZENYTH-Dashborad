import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import { AnimatedTokenNumber } from '../economy/AnimatedTokenNumber';

interface RewardsSummarySurfaceProps {
  paidEstimate: number;
  paidCount: number;
  approvedEstimate: number;
  approvedCount: number;
  pendingEstimate: number;
  pendingCount: number;
  reducedMotion: boolean;
}

/**
 * Single coherent Rewards summary surface strictly separating:
 * 1. Completed payouts
 * 2. Approved allocations awaiting payout
 * 3. Pending verification (explicitly not guaranteed until reviewed)
 * Never combines these into a single withdrawable or cashable balance.
 */
export function RewardsSummarySurface({
  paidEstimate,
  paidCount,
  approvedEstimate,
  approvedCount,
  pendingEstimate,
  pendingCount,
  reducedMotion,
}: RewardsSummarySurfaceProps) {
  return (
    <section
      data-testid="rewards-summary-surface"
      className="z-overview-surface rounded-[34px] p-6 sm:p-8 space-y-6"
    >
      {/* Three Clearly Separated Non-Merged States inside One Calm Surface */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-[var(--z-border)]">
        {/* Completed Payouts */}
        <div className="space-y-2 md:pr-7">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--z-text-muted)]">
            <CheckCircle2
              className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
              aria-hidden="true"
            />
            <span>completed payouts</span>
          </div>

          {paidCount === 0 ? (
            <p className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--z-text-secondary)] pt-1">
              nothing received yet.
            </p>
          ) : (
            <div className="flex items-baseline gap-1.5">
              <AnimatedTokenNumber
                value={paidEstimate}
                reducedMotion={reducedMotion}
                className="font-mono-tabular text-[34px] sm:text-[38px] font-semibold tracking-[-0.035em] leading-none text-[var(--z-text)]"
              />
              <span className="text-[15px] font-medium text-[var(--z-text-muted)]">R$</span>
            </div>
          )}

          <p className="text-[12.5px] text-[var(--z-text-muted)]">
            {paidCount === 0
              ? 'disbursed event grants will show here.'
              : `${paidCount} completed payout${paidCount === 1 ? '' : 's'} · would u look at that.`}
          </p>
        </div>

        {/* Approved Allocations */}
        <div className="space-y-2 md:px-7 pt-5 md:pt-0 border-t md:border-t-0 border-[var(--z-border)]">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--z-text-muted)]">
            <ShieldCheck
              className="w-3.5 h-3.5 text-[var(--z-text-secondary)] shrink-0"
              aria-hidden="true"
            />
            <span>approved allocations</span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <AnimatedTokenNumber
              value={approvedEstimate}
              reducedMotion={reducedMotion}
              className="font-mono-tabular text-[34px] sm:text-[38px] font-semibold tracking-[-0.035em] leading-none text-[var(--z-text)]"
            />
            <span className="text-[15px] font-medium text-[var(--z-text-muted)]">R$</span>
          </div>

          <p className="text-[12.5px] text-[var(--z-text-muted)]">
            {approvedCount === 0
              ? 'no verified allocations waiting.'
              : `${approvedCount} verified · well, that worked out.`}
          </p>
        </div>

        {/* Pending Verification */}
        <div className="space-y-2 md:pl-7 pt-5 md:pt-0 border-t md:border-t-0 border-[var(--z-border)]">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--z-text-muted)]">
            <Clock
              className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
              aria-hidden="true"
            />
            <span>pending verification</span>
          </div>

          <div className="flex items-baseline gap-1.5">
            <AnimatedTokenNumber
              value={pendingEstimate}
              reducedMotion={reducedMotion}
              className="font-mono-tabular text-[34px] sm:text-[38px] font-semibold tracking-[-0.035em] leading-none text-[var(--z-text-secondary)]"
            />
            <span className="text-[15px] font-medium text-[var(--z-text-muted)]">R$</span>
          </div>

          <p className="text-[12.5px] text-[var(--z-text-muted)]">
            {pendingCount === 0
              ? 'no records awaiting review.'
              : `${pendingCount} under review · now we wait.`}
          </p>
        </div>
      </div>

      {/* Explicit Separation & Honesty Policy Note */}
      <p className="text-[12px] text-[var(--z-text-muted)] pt-4 border-t border-[var(--z-border)] leading-relaxed">
        competitive robux allocations are separate from zenyth tokens and merit — pending records are not guaranteed until verified by staff, and totals shown here are not withdrawable wallet funds.
      </p>
    </section>
  );
}
