import { ArrowUpRight, Flame, Sparkles } from 'lucide-react';
import { ZenythTokenIcon } from '../navigation/NavIcons';
import { AnimatedTokenNumber } from '../economy/AnimatedTokenNumber';

interface WalletBalanceSurfaceProps {
  tokenBalance: number;
  reducedMotion: boolean;
  onOpenShop: () => void;
  onOpenDailyRewards: () => void;
  onOpenMissions: () => void;
}

export function WalletBalanceSurface({
  tokenBalance,
  reducedMotion,
  onOpenShop,
  onOpenDailyRewards,
  onOpenMissions,
}: WalletBalanceSurfaceProps) {
  return (
    <section
      data-testid="wallet-balance-surface"
      className="z-overview-surface rounded-[34px] p-6 sm:p-8 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        {/* Primary Balance Lockup */}
        <div className="space-y-3" data-shared-id="daily-balance-zt">
          <div className="flex items-center gap-2.5 text-[12.5px] font-medium text-[var(--z-text-muted)]">
            <span
              className="w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--z-capsule-well)' }}
            >
              <ZenythTokenIcon className="w-3.5 h-3.5 text-[var(--z-text)]" />
            </span>
            <span>zenyth token balance</span>
          </div>

          <div className="flex items-baseline gap-2.5" data-shared-id="economy-balance-zt">
            <AnimatedTokenNumber
              value={tokenBalance}
              reducedMotion={reducedMotion}
              className="font-mono-tabular text-[44px] sm:text-[54px] font-semibold tracking-[-0.04em] leading-none text-[var(--z-text)]"
            />
            <span className="text-[18px] sm:text-[20px] font-medium tracking-[-0.02em] text-[var(--z-text-muted)]">
              zt
            </span>
          </div>
        </div>

        {/* Focused Economy Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-testid="wallet-open-shop-btn"
            onClick={onOpenShop}
            className="h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-semibold cursor-pointer whitespace-nowrap transition-transform duration-150 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--z-dock-active-bg)',
              color: 'var(--z-dock-active-fg)',
            }}
          >
            <span>open shop</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="wallet-earn-tokens-btn"
            onClick={onOpenDailyRewards}
            className="z-capsule z-capsule-interactive h-11 px-4 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--z-text)] cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-3.5 h-3.5 text-[var(--z-text-muted)]" aria-hidden="true" />
            <span>earn tokens</span>
          </button>

          <button
            type="button"
            onClick={onOpenMissions}
            className="h-11 px-3.5 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--z-text-muted)] hover:text-[var(--z-text)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>missions</span>
          </button>
        </div>
      </div>

      {/* Honest Currency Boundary Note */}
      <p className="text-[12px] text-[var(--z-text-muted)] pt-4 border-t border-[var(--z-border)] leading-relaxed">
        zenyth tokens are an internal earnable cosmetic currency — they cannot be withdrawn, transferred between members, or converted into robux.
      </p>
    </section>
  );
}
