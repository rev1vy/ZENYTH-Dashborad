import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Flame,
  Layers,
  ShoppingBag,
  Target,
} from 'lucide-react';
import type { TokenTransaction } from '../../lib/economy-logic';

interface TransactionRowProps {
  transaction: TokenTransaction;
  onSelect: (transaction: TokenTransaction) => void;
}

function getSourceIcon(source: TokenTransaction['source']) {
  switch (source) {
    case 'Daily Check-In':
      return Flame;
    case 'Streak Milestone':
      return Award;
    case 'Mission':
      return Target;
    case 'Battle Pass':
      return Layers;
    case 'Shop Redemption':
      return ShoppingBag;
  }
}

export function TransactionRow({ transaction, onSelect }: TransactionRowProps) {
  const SourceIcon = getSourceIcon(transaction.source);
  const isEarned = transaction.direction === 'earned';

  return (
    <button
      type="button"
      data-testid={`wallet-txn-${transaction.id}`}
      onClick={() => onSelect(transaction)}
      className="z-capsule z-capsule-interactive w-full rounded-[24px] px-4 sm:px-5 py-3.5 text-left flex items-center justify-between gap-4 cursor-pointer transition-transform duration-150 active:scale-[0.992]"
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Circular Outline Source Icon */}
        <span
          className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--z-capsule-well)' }}
        >
          <SourceIcon
            className="w-4 h-4 text-[var(--z-text-secondary)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-medium text-[var(--z-text)] truncate">
            {transaction.description.toLowerCase()}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--z-text-muted)] mt-0.5">
            <span>{transaction.source.toLowerCase()}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{transaction.timeLabel.toLowerCase()}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 opacity-75" aria-hidden="true" />
              <span>{transaction.status.toLowerCase()}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Signed Amount — Always paired with directional icon + sign (never color-only) */}
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`inline-flex items-center gap-1 font-mono-tabular text-[14.5px] font-semibold whitespace-nowrap ${
            isEarned
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-[var(--z-text)]'
          }`}
        >
          {isEarned ? (
            <ArrowDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" aria-hidden="true" />
          )}
          <span>
            {isEarned ? '+' : '−'}
            {transaction.amount.toLocaleString()} zt
          </span>
        </span>
      </div>
    </button>
  );
}
