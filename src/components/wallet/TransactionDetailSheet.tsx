import { ArrowDownLeft, ArrowUpRight, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatEconomyDate, type TokenTransaction } from '../../lib/economy-logic';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface TransactionDetailSheetProps {
  transaction: TokenTransaction | null;
  onClose: () => void;
}

export function TransactionDetailSheet({
  transaction,
  onClose,
}: TransactionDetailSheetProps) {
  const { reducedMotion } = usePlatform();
  const isEarned = transaction?.direction === 'earned';

  return (
    <OriginModalSurface
      open={Boolean(transaction)}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      backdropClassName="bg-black/60 backdrop-blur-[8px]"
      surfaceClassName="w-full max-w-[480px] max-h-[90vh] overflow-y-auto z-overview-surface z-overview-apple-type rounded-[34px] p-6 sm:p-7 space-y-6"
      testId="wallet-txn-detail-sheet"
      ariaLabel={transaction ? `Transaction ${transaction.referenceId}` : 'Transaction details'}
    >
      {transaction && (
        <>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[12px] text-[var(--z-text-muted)]">
                {transaction.source.toLowerCase()}
              </p>
              <h2 className="text-[22px] font-semibold tracking-[-0.03em] text-[var(--z-text)] mt-0.5 leading-snug">
                {transaction.description.toLowerCase()}
              </h2>
            </div>

            <button
              type="button"
              data-testid="wallet-txn-detail-close"
              onClick={onClose}
              aria-label="Close transaction details"
              className="w-9 h-9 rounded-full z-capsule z-capsule-interactive inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Exact Signed Amount */}
          <div
            className="rounded-[24px] p-5 flex items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--z-capsule-well)' }}
          >
            <div>
              <p className="text-[12px] text-[var(--z-text-muted)]">
                {isEarned ? 'tokens received' : 'tokens redeemed'}
              </p>
              <p
                className={`mt-1 inline-flex items-center gap-1.5 font-mono-tabular text-[30px] font-semibold tracking-[-0.03em] leading-none ${
                  isEarned
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--z-text)]'
                }`}
              >
                {isEarned ? (
                  <ArrowDownLeft className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <ArrowUpRight className="w-5 h-5 text-[var(--z-text-muted)]" aria-hidden="true" />
                )}
                <span>
                  {isEarned ? '+' : '−'}
                  {transaction.amount.toLocaleString()} zt
                </span>
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--z-text-secondary)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
              <span>{transaction.status.toLowerCase()}</span>
            </span>
          </div>

          {/* Ledger Metadata */}
          <dl className="space-y-3 text-[13.5px]">
            <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[var(--z-border)]">
              <dt className="text-[var(--z-text-muted)]">date & time</dt>
              <dd className="font-mono-tabular text-[var(--z-text)] text-right">
                {formatEconomyDate(transaction.dateIso)} · {transaction.timeLabel.toLowerCase()}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[var(--z-border)]">
              <dt className="text-[var(--z-text-muted)]">reference</dt>
              <dd className="font-mono-tabular text-[var(--z-text)] text-right">
                {transaction.referenceId}
              </dd>
            </div>

            {transaction.associatedItem && (
              <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[var(--z-border)]">
                <dt className="text-[var(--z-text-muted)]">associated with</dt>
                <dd className="text-[var(--z-text)] text-right">
                  {transaction.associatedItem.toLowerCase()}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 py-1.5">
              <dt className="text-[var(--z-text-muted)]">currency</dt>
              <dd className="text-[var(--z-text-secondary)] text-right">
                zenyth tokens (internal cosmetic)
              </dd>
            </div>
          </dl>

          {/* Quiet Immutability Confirmation */}
          <div className="flex items-start gap-2.5 pt-3 border-t border-[var(--z-border)] text-[12px] text-[var(--z-text-muted)] leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 opacity-80" aria-hidden="true" />
            <span>
              confirmed token ledger entries are immutable and synchronized with your zenyth balance.
            </span>
          </div>
        </>
      )}
    </OriginModalSurface>
  );
}
