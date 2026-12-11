import { CheckCircle2, Clock, ShieldCheck, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import type { RewardRecord } from '../../types/zenyth';
import {
  formatEconomyDate,
  getRewardPayoutGuidance,
  getRewardStatusCopy,
} from '../../lib/economy-logic';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface RewardDetailSheetProps {
  record: RewardRecord | null;
  onClose: () => void;
}

export function RewardDetailSheet({ record, onClose }: RewardDetailSheetProps) {
  const { reducedMotion } = usePlatform();

  const statusToneClass =
    record?.status === 'Paid'
      ? 'text-emerald-600 dark:text-emerald-400'
      : record?.status === 'Pending'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-[var(--z-text)]';

  const StatusIcon =
    record?.status === 'Paid'
      ? CheckCircle2
      : record?.status === 'Approved'
        ? ShieldCheck
        : Clock;

  return (
    <OriginModalSurface
      open={Boolean(record)}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      backdropClassName="bg-black/60 backdrop-blur-[8px]"
      surfaceClassName="w-full max-w-[500px] max-h-[90vh] overflow-y-auto z-overview-surface z-overview-apple-type rounded-[34px] p-6 sm:p-7 space-y-6"
      testId="reward-detail-sheet"
      ariaLabel={record ? `Reward record ${record.referenceCode}` : 'Reward record details'}
    >
      {record && (
        <>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[12px] text-[var(--z-text-muted)]">
                {record.category.toLowerCase()} · {record.source.toLowerCase()}
              </p>
              <h2 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.03em] text-[var(--z-text)] mt-0.5 leading-snug">
                {record.title}
              </h2>
            </div>

            <button
              type="button"
              data-testid="reward-detail-close"
              onClick={onClose}
              aria-label="Close reward details"
              className="w-9 h-9 rounded-full z-capsule z-capsule-interactive inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Allocation & Verification Status Callout */}
          <div
            className="rounded-[24px] p-5 flex items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--z-capsule-well)' }}
          >
            <div>
              <p className="text-[12px] text-[var(--z-text-muted)]">configured allocation</p>
              <p className="mt-1 font-mono-tabular text-[30px] font-semibold tracking-[-0.03em] leading-none text-[var(--z-text)]">
                {record.numericEstimate.toLocaleString()} R$
              </p>
            </div>

            <div className="text-right space-y-0.5">
              <span
                className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${statusToneClass}`}
              >
                <StatusIcon className="w-4 h-4" aria-hidden="true" />
                <span>{record.status.toLowerCase()}</span>
              </span>
              <p className="text-[12px] text-[var(--z-text-muted)]">
                {getRewardStatusCopy(record.status)}
              </p>
            </div>
          </div>

          {/* Record Metadata */}
          <dl className="space-y-3 text-[13.5px]">
            <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[var(--z-border)]">
              <dt className="text-[var(--z-text-muted)]">official source</dt>
              <dd className="text-[var(--z-text)] text-right">{record.source.toLowerCase()}</dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[var(--z-border)]">
              <dt className="text-[var(--z-text-muted)]">recorded</dt>
              <dd className="font-mono-tabular text-[var(--z-text)] text-right">
                {formatEconomyDate(record.recordedAt)}
              </dd>
            </div>

            {record.paidAt && (
              <div className="flex items-center justify-between gap-4 py-1.5 border-b border-[var(--z-border)]">
                <dt className="text-[var(--z-text-muted)]">disbursed</dt>
                <dd className="font-mono-tabular text-[var(--z-text)] text-right">
                  {formatEconomyDate(record.paidAt)}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 py-1.5">
              <dt className="text-[var(--z-text-muted)]">reference code</dt>
              <dd className="font-mono-tabular text-[var(--z-text)] text-right">
                {record.referenceCode}
              </dd>
            </div>
          </dl>

          {/* Clear, Honest Payout Guidance (No fabricated deadlines or withdrawal actions) */}
          <div
            className="rounded-[22px] p-4 space-y-1.5"
            style={{ backgroundColor: 'var(--z-capsule-well)' }}
          >
            <p className="text-[12px] font-semibold text-[var(--z-text)]">payout guidance</p>
            <p className="text-[12.5px] text-[var(--z-text-secondary)] leading-relaxed">
              {getRewardPayoutGuidance(record)}
            </p>
          </div>

          {/* Audit Trail Assurance */}
          <div className="flex items-start gap-2.5 pt-3 border-t border-[var(--z-border)] text-[12px] text-[var(--z-text-muted)] leading-relaxed">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 opacity-80" aria-hidden="true" />
            <span>
              every reward status transition is logged in zenyth&apos;s administrative audit trail.
            </span>
          </div>
        </>
      )}
    </OriginModalSurface>
  );
}
