import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ZenythTokenIcon } from '../navigation/NavIcons';
import { OriginPopover } from '../ui/OriginPopover';
import { useSharedTransition } from '../../context/SharedTransitionContext';
import type { RouteId } from '../../types/zenyth';

interface DailyRewardsHeaderProps {
  animatedTokens: number;
  animatedXp: number;
  xpTarget: number;
  memberLevel?: number;
  recentTokenDelta: number | null;
  reducedMotion: boolean;
  onNavigate: (route: RouteId) => void;
}

export function DailyRewardsHeader({
  animatedTokens,
  animatedXp,
  xpTarget,
  memberLevel,
  recentTokenDelta,
  reducedMotion,
  onNavigate,
}: DailyRewardsHeaderProps) {
  const { startSharedTransition } = useSharedTransition();
  const [balanceOpen, setBalanceOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!balanceOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBalanceOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setBalanceOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [balanceOpen]);

  return (
    <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
      <div className="max-w-2xl">
        <h1
          data-testid="daily-page-heading"
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          free stuff. again.
        </h1>
        <p
          data-testid="daily-page-subtitle"
          className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)]"
        >
          literally all u had to do was show up.
        </p>
      </div>

      {/* Compact interactive Zenyth Token balance pill */}
      <div ref={popoverRef} className="relative self-start sm:self-end shrink-0">
        <button
          ref={triggerRef}
          type="button"
          data-testid="daily-header-zt-pill"
          data-shared-id="daily-balance-zt"
          aria-expanded={balanceOpen}
          onClick={() => setBalanceOpen((prev) => !prev)}
          className={`inline-flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full cursor-pointer select-none ${
            balanceOpen ? 'z-capsule-active' : 'z-capsule z-capsule-interactive'
          }`}
        >
          <span className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text)]">
            <ZenythTokenIcon className="w-4 h-4" />
          </span>
          <span className="flex items-baseline gap-1.5 leading-none">
            <span className="font-mono-tabular text-[15px] font-semibold text-[var(--z-text)]">
              {animatedTokens.toLocaleString()}
            </span>
            <span className="text-[12px] text-[var(--z-text-muted)]">zt</span>
            {recentTokenDelta !== null && (
              <span className="font-mono-tabular text-[12px] text-[var(--z-text-secondary)] pl-0.5">
                +{recentTokenDelta}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[var(--z-text-muted)] ${
              reducedMotion ? '' : 'transition-transform duration-200'
            } ${balanceOpen ? 'rotate-180 text-[var(--z-text)]' : ''}`}
            strokeWidth={1.85}
            aria-hidden="true"
          />
        </button>

        <OriginPopover
          open={balanceOpen}
          anchorRef={triggerRef}
          reducedMotion={reducedMotion}
          testId="daily-balance-popover"
          ariaLabel="Balance summary"
          className="absolute right-0 sm:right-0 left-0 sm:left-auto mt-2.5 w-64 rounded-[26px] z-material-floating p-4 z-30 space-y-3.5"
        >
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12px] text-[var(--z-text-muted)]">zenyth tokens</span>
              <span className="font-mono-tabular text-[15px] font-semibold text-[var(--z-text)]">
                {animatedTokens.toLocaleString()} zt
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[12px] text-[var(--z-text-muted)]">
                permanent xp{typeof memberLevel === 'number' ? ` · lv. ${memberLevel}` : ''}
              </span>
              <span className="font-mono-tabular text-[13px] font-medium text-[var(--z-text-secondary)]">
                {animatedXp.toLocaleString()} / {xpTarget.toLocaleString()}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setBalanceOpen(false);
              startSharedTransition({
                toRoute: 'vault',
                keys: ['daily-balance-zt', 'economy-balance-zt'],
              });
              void onNavigate;
            }}
            className="w-full inline-flex items-center justify-between h-9 px-3.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text)] hover:opacity-85 transition-opacity cursor-pointer"
          >
            <span>open wallet</span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" />
          </button>
        </OriginPopover>
      </div>
    </header>
  );
}
