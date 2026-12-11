import { useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { summarizeRewards } from '../lib/zenyth-logic';
import {
  filterRewardsByTab,
  REWARD_FILTER_TABS,
  type RewardFilterTab,
} from '../lib/economy-logic';
import type { RewardRecord } from '../types/zenyth';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { RewardsSummarySurface } from '../components/rewards/RewardsSummarySurface';
import { RewardRecordRow } from '../components/rewards/RewardRecordRow';
import { RewardDetailSheet } from '../components/rewards/RewardDetailSheet';

export function RewardsPage() {
  const { rewards, reducedMotion } = usePlatform();

  const [filter, setFilter] = useState<RewardFilterTab>('all');
  const [displayedFilter, setDisplayedFilter] = useState<RewardFilterTab>('all');
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const [selectedRecord, setSelectedRecord] = useState<RewardRecord | null>(null);

  const displayedFilterRef = useRef<RewardFilterTab>('all');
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

  const summary = useMemo(() => summarizeRewards(rewards), [rewards]);

  const tabOptions = useMemo(
    () =>
      REWARD_FILTER_TABS.map((t) => ({
        key: t.key,
        label: t.label,
        count: filterRewardsByTab(rewards, t.key).length,
      })),
    [rewards]
  );

  const visibleRecords = useMemo(
    () => filterRewardsByTab(rewards, displayedFilter),
    [rewards, displayedFilter]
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
      data-testid="rewards-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1">
        <h1
          data-testid="rewards-page-heading"
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          getting paid to play?
        </h1>
        <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
          well, technically.
        </p>
      </header>

      {/* Layer 2: Unified Summary Surface (Strictly separated payout states) */}
      <RewardsSummarySurface
        paidEstimate={summary.paidEstimate}
        paidCount={summary.paidCount}
        approvedEstimate={summary.approvedEstimate}
        approvedCount={summary.approvedCount}
        pendingEstimate={summary.pendingEstimate}
        pendingCount={summary.pendingCount}
        reducedMotion={reducedMotion}
      />

      {/* Layer 3: Section Heading & Sliding Status Filter Capsule */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-[22px] sm:text-[24px] font-semibold tracking-[-0.03em] text-[var(--z-text)]">
            the receipts.
          </h2>

          <div className="self-start sm:self-auto">
            <SlidingSegmentedCapsule
              ariaLabel="Filter competitive rewards by status"
              options={tabOptions}
              value={filter}
              onChange={setFilter}
              reducedMotion={reducedMotion}
              testIdPrefix="rewards"
            />
          </div>
        </div>

        {/* Layer 4: Minimal Rounded Reward Rows */}
        <div className={listMotionClass}>
          {visibleRecords.length === 0 ? (
            <div
              data-testid="rewards-empty-state"
              className="z-capsule rounded-[30px] px-6 py-14 text-center space-y-2"
            >
              <p className="text-[17px] font-semibold text-[var(--z-text)]">
                gotta start somewhere.
              </p>
              <p className="text-[13.5px] text-[var(--z-text-muted)]">
                {displayedFilter === 'all'
                  ? 'official event placements and authorized grants will appear here once recorded.'
                  : `no ${displayedFilter} reward records at the moment.`}
              </p>
            </div>
          ) : (
            <div data-testid="rewards-records-list" className="space-y-2.5">
              {visibleRecords.map((rec) => (
                <RewardRecordRow
                  key={rec.id}
                  record={rec}
                  onSelect={setSelectedRecord}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quiet Audit Trail Footer */}
        <p className="inline-flex items-center gap-2 text-[12px] text-[var(--z-text-muted)] px-1 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />
          <span>
            demonstration records · official placements and disbursements are verified and logged by authorized zenyth staff.
          </span>
        </p>
      </section>

      {/* Contextual Reward Detail Sheet */}
      <RewardDetailSheet
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
