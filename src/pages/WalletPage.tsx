import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { useSharedTransition } from '../context/SharedTransitionContext';
import {
  filterTransactions,
  groupTransactionsByDate,
  WALLET_FILTER_TABS,
  type TokenTransaction,
  type WalletFilterTab,
} from '../lib/economy-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { WalletBalanceSurface } from '../components/wallet/WalletBalanceSurface';
import { TransactionRow } from '../components/wallet/TransactionRow';
import { TransactionDetailSheet } from '../components/wallet/TransactionDetailSheet';

export function WalletPage() {
  const { currentMember, tokenTransactions, reducedMotion, navigate } = usePlatform();
  const { startSharedTransition } = useSharedTransition();

  const [filter, setFilter] = useState<WalletFilterTab>('all');
  const [displayedFilter, setDisplayedFilter] = useState<WalletFilterTab>('all');
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const [selectedTxn, setSelectedTxn] = useState<TokenTransaction | null>(null);

  const displayedFilterRef = useRef<WalletFilterTab>('all');
  const swapTimerRef = useRef<number | null>(null);
  const swapRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (displayedFilterRef.current === filter) return;

    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (swapRafRef.current !== null) {
      cancelAnimationFrame(swapRafRef.current);
      swapRafRef.current = null;
    }

    if (reducedMotion) {
      displayedFilterRef.current = filter;
      setDisplayedFilter(filter);
      setPhase('visible');
      return;
    }

    setPhase('exiting');
    swapTimerRef.current = window.setTimeout(() => {
      swapTimerRef.current = null;
      displayedFilterRef.current = filter;
      setDisplayedFilter(filter);
      setPhase('entering');
      swapRafRef.current = requestAnimationFrame(() => {
        swapRafRef.current = requestAnimationFrame(() => {
          swapRafRef.current = null;
          setPhase('visible');
        });
      });
    }, 85);
  }, [filter, reducedMotion]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (swapRafRef.current !== null) cancelAnimationFrame(swapRafRef.current);
    };
  }, []);

  const tabOptions = useMemo(
    () =>
      WALLET_FILTER_TABS.map((t) => ({
        key: t.key,
        label: t.label,
        count: filterTransactions(tokenTransactions, t.key).length,
      })),
    [tokenTransactions]
  );

  const groupedTransactions = useMemo(
    () => groupTransactionsByDate(filterTransactions(tokenTransactions, displayedFilter)),
    [tokenTransactions, displayedFilter]
  );

  const listMotionClass = reducedMotion
    ? ''
    : phase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[85ms] ease-out'
      : phase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[190ms] [transition-timing-function:var(--ease-out-expo)]';

  return (
    <div
      data-testid="wallet-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1">
        <h1
          data-testid="wallet-page-heading"
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          ur financial situation.
        </h1>
        <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
          in zenyth, at least.
        </p>
      </header>

      {/* Layer 2: Primary Balance Surface */}
      <WalletBalanceSurface
        tokenBalance={currentMember.tokenBalance ?? 0}
        reducedMotion={reducedMotion}
        onOpenShop={() =>
          startSharedTransition({
            toRoute: 'shop',
            keys: ['economy-balance-zt'],
          })
        }
        onOpenDailyRewards={() =>
          startSharedTransition({
            toRoute: 'daily-rewards',
            keys: ['daily-balance-zt', 'economy-balance-zt'],
          })
        }
        onOpenMissions={() => navigate('merit')}
      />

      {/* Layer 3: Activity Header & Sliding Filter Capsule */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.03em] text-[var(--z-text)]">
            where&apos;d it all go?
          </h2>

          <div className="self-start sm:self-auto">
            <SlidingSegmentedCapsule
              ariaLabel="Filter token activity"
              options={tabOptions}
              value={filter}
              onChange={setFilter}
              reducedMotion={reducedMotion}
              testIdPrefix="wallet"
            />
          </div>
        </div>

        {/* Layer 4: Grouped Activity Feed */}
        <div className={listMotionClass}>
          {groupedTransactions.length === 0 ? (
            <div
              data-testid="wallet-empty-state"
              className="z-capsule rounded-[30px] px-6 py-14 text-center space-y-2"
            >
              <p className="text-[17px] font-semibold text-[var(--z-text)]">
                {displayedFilter === 'spent'
                  ? 'responsible spending apparently.'
                  : 'remarkably uneventful.'}
              </p>
              <p className="text-[13.5px] text-[var(--z-text-muted)]">
                {displayedFilter === 'spent'
                  ? 'no shop redemptions recorded yet.'
                  : 'token earnings and redemptions will appear here automatically.'}
              </p>
            </div>
          ) : (
            <div data-testid="wallet-activity-groups" className="space-y-6">
              {groupedTransactions.map((group) => (
                <div key={group.dateIso} className="space-y-2.5">
                  <p className="text-[12px] font-medium text-[var(--z-text-muted)] px-1.5 font-mono-tabular">
                    {group.dateLabel}
                  </p>
                  <div className="space-y-2">
                    {group.items.map((txn) => (
                      <TransactionRow
                        key={txn.id}
                        transaction={txn}
                        onSelect={setSelectedTxn}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Portal Transaction Detail Sheet */}
      <TransactionDetailSheet
        transaction={selectedTxn}
        onClose={() => setSelectedTxn(null)}
      />
    </div>
  );
}
