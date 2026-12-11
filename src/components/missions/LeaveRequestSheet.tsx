import React, { useEffect, useState } from 'react';
import { Calendar, X } from 'lucide-react';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface LeaveRequestSheetProps {
  open: boolean;
  reducedMotion: boolean;
  onClose: () => void;
  onSubmit: (startDate: string, endDate: string, reason: string) => void;
}

/**
 * Minimal contextual portal sheet for filing a leave notice.
 */
export function LeaveRequestSheet({
  open,
  reducedMotion,
  onClose,
  onSubmit,
}: LeaveRequestSheetProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason.trim()) {
      setError('provide a start date, expected return date, and short reason.');
      return;
    }
    if (endDate < startDate) {
      setError('expected return date cannot be earlier than start date.');
      return;
    }
    setError(null);
    onSubmit(startDate, endDate, reason.trim());
    setStartDate('');
    setEndDate('');
    setReason('');
    onClose();
  };

  return (
    <OriginModalSurface
      open={open}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      backdropClassName="bg-black/55 backdrop-blur-sm"
      surfaceClassName="w-full max-w-[480px] max-h-[90vh] overflow-y-auto z-overview-surface rounded-[30px] p-6 space-y-5 z-overview-apple-type"
      testId="missions-leave-sheet"
      ariaLabelledBy="leave-sheet-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[12px] font-medium text-[var(--z-text-muted)]">
            activity standing
          </p>
          <h2
            id="leave-sheet-title"
            className="text-[21px] font-semibold tracking-[-0.025em] text-[var(--z-text)]"
          >
            stepping away?
          </h2>
          <p className="text-[13.5px] text-[var(--z-text-secondary)]">
            let leadership know ahead of time so your standing stays protected.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close leave notice sheet"
          className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label
              htmlFor="missions-leave-start"
              className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
            >
              start date
            </label>
            <input
              id="missions-leave-start"
              data-testid="missions-leave-start-input"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="z-bare-input w-full h-11 px-4 rounded-full z-capsule-well text-[13.5px] text-[var(--z-text)] focus:ring-1 focus:ring-[var(--z-border-strong)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="missions-leave-end"
              className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
            >
              expected return
            </label>
            <input
              id="missions-leave-end"
              data-testid="missions-leave-end-input"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="z-bare-input w-full h-11 px-4 rounded-full z-capsule-well text-[13.5px] text-[var(--z-text)] focus:ring-1 focus:ring-[var(--z-border-strong)]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="missions-leave-reason"
            className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
          >
            reason
          </label>
          <textarea
            id="missions-leave-reason"
            data-testid="missions-leave-reason-input"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="exams, travel, or personal schedule..."
            className="z-bare-input w-full px-4 py-3 rounded-[20px] z-capsule-well text-[13.5px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] focus:ring-1 focus:ring-[var(--z-border-strong)] resize-none"
          />
        </div>

        {error && (
          <p role="alert" className="text-[12.5px] text-[#C1121F] dark:text-[#FF6B74]">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-full z-capsule text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer"
          >
            cancel
          </button>
          <button
            type="submit"
            data-testid="missions-leave-submit-btn"
            className="h-10 px-5 rounded-full inline-flex items-center gap-2 text-[13px] font-medium cursor-pointer transition-transform duration-150 active:scale-[0.97]"
            style={{
              backgroundColor: 'var(--z-dock-active-bg)',
              color: 'var(--z-dock-active-fg)',
            }}
          >
            <Calendar className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            <span>log leave notice</span>
          </button>
        </div>
      </form>
    </OriginModalSurface>
  );
}
