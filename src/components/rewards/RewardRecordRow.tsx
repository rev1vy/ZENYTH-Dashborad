import { Award, CheckCircle2, ChevronRight, Clock, ShieldCheck, Trophy } from 'lucide-react';
import type { RewardRecord } from '../../types/zenyth';
import { formatEconomyDate } from '../../lib/economy-logic';

interface RewardRecordRowProps {
  record: RewardRecord;
  onSelect: (record: RewardRecord) => void;
}

function getCategoryIcon(category: RewardRecord['category']) {
  if (category === 'Event Placement') return Trophy;
  if (category === 'Distinction') return Award;
  return ShieldCheck;
}

function getStatusIndicator(status: RewardRecord['status']) {
  if (status === 'Paid') {
    return {
      Icon: CheckCircle2,
      label: 'paid',
      className: 'text-emerald-600 dark:text-emerald-400',
    };
  }
  if (status === 'Approved') {
    return {
      Icon: ShieldCheck,
      label: 'approved',
      className: 'text-[var(--z-text)]',
    };
  }
  return {
    Icon: Clock,
    label: 'pending',
    className: 'text-amber-600 dark:text-amber-400',
  };
}

export function RewardRecordRow({ record, onSelect }: RewardRecordRowProps) {
  const CategoryIcon = getCategoryIcon(record.category);
  const statusMeta = getStatusIndicator(record.status);
  const StatusIcon = statusMeta.Icon;

  const displayDate = record.paidAt
    ? `paid ${formatEconomyDate(record.paidAt)}`
    : formatEconomyDate(record.recordedAt);

  return (
    <button
      type="button"
      data-testid={`reward-record-${record.id}`}
      onClick={() => onSelect(record)}
      className="z-capsule z-capsule-interactive w-full rounded-[24px] px-4 sm:px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer transition-transform duration-150 active:scale-[0.992]"
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Circular Outline Category Icon */}
        <span
          className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--z-capsule-well)' }}
        >
          <CategoryIcon
            className="w-4 h-4 text-[var(--z-text-secondary)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-medium text-[var(--z-text)] truncate">
            {record.title}
          </p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--z-text-muted)] mt-0.5">
            <span>{record.source.toLowerCase()}</span>
            <span aria-hidden="true">·</span>
            <span>{record.category.toLowerCase()}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline font-mono-tabular">{displayDate}</span>
          </div>
        </div>
      </div>

      {/* Allocation Amount + Explicit Non-Color-Only Status + Expand Affordance */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <div className="text-right">
          <p className="font-mono-tabular text-[14.5px] font-semibold text-[var(--z-text)] whitespace-nowrap">
            {record.numericEstimate.toLocaleString()} R$
          </p>
          <p
            className={`inline-flex items-center justify-end gap-1 text-[11.5px] font-medium mt-0.5 whitespace-nowrap ${statusMeta.className}`}
          >
            <StatusIcon className="w-3 h-3" aria-hidden="true" />
            <span>{statusMeta.label}</span>
          </p>
        </div>

        <ChevronRight
          className="w-4 h-4 text-[var(--z-text-muted)] shrink-0"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
