import React from 'react';
import { X } from 'lucide-react';
import type { TrainerProfile } from '../../types/zenyth';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface TrainingRequestSheetProps {
  open: boolean;
  trainers: readonly TrainerProfile[];
  focusArea: string;
  preferredTrainer: string;
  notes: string;
  error: string | null;
  reducedMotion: boolean;
  onFocusAreaChange: (val: string) => void;
  onPreferredTrainerChange: (val: string) => void;
  onNotesChange: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function TrainingRequestSheet({
  open,
  trainers,
  focusArea,
  preferredTrainer,
  notes,
  error,
  reducedMotion,
  onFocusAreaChange,
  onPreferredTrainerChange,
  onNotesChange,
  onClose,
  onSubmit,
}: TrainingRequestSheetProps) {
  return (
    <OriginModalSurface
      open={open}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      containerClassName="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-3 sm:p-6"
      backdropClassName="bg-black/55 backdrop-blur-md"
      surfaceClassName="z-overview-apple-type z-overview-surface w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[32px] p-6 sm:p-7 space-y-5"
      testId="academy-request-sheet"
      ariaLabelledBy="academy-request-sheet-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2
            id="academy-request-sheet-title"
            className="text-[22px] font-semibold tracking-[-0.026em] text-[var(--z-text)]"
          >
            request training.
          </h2>
          <p className="text-[13.5px] text-[var(--z-text-secondary)]">
            tell us what u wanna sharpen and we&apos;ll match u with a trainer.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close request form"
          onClick={onClose}
          className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" strokeWidth={1.9} />
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="academy-req-focus"
            className="block text-[12.5px] font-medium text-[var(--z-text-secondary)] pl-1"
          >
            focus area
          </label>
          <input
            id="academy-req-focus"
            data-testid="academy-req-focus-input"
            type="text"
            value={focusArea}
            onChange={(e) => onFocusAreaChange(e.target.value)}
            placeholder="e.g. late-round spacing or evaluation prep"
            className="w-full h-11 px-4 rounded-[18px] z-capsule-well text-[14px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] border border-transparent focus:border-[var(--z-border-strong)] outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="academy-req-trainer"
            className="block text-[12.5px] font-medium text-[var(--z-text-secondary)] pl-1"
          >
            preferred trainer
          </label>
          <select
            id="academy-req-trainer"
            data-testid="academy-req-trainer-select"
            value={preferredTrainer}
            onChange={(e) => onPreferredTrainerChange(e.target.value)}
            className="w-full h-11 px-4 rounded-[18px] z-capsule-well text-[14px] text-[var(--z-text)] border border-transparent focus:border-[var(--z-border-strong)] outline-none bg-[var(--z-surface-elevated)]"
          >
            <option value="Any available">any available trainer</option>
            {trainers.map((t) => (
              <option key={t.id} value={t.name}>
                {t.name} (rank {t.rank})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between pl-1">
            <label
              htmlFor="academy-req-notes"
              className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
            >
              context
            </label>
            <span className="text-[11.5px] text-[var(--z-text-muted)]">optional</span>
          </div>
          <textarea
            id="academy-req-notes"
            data-testid="academy-req-notes-input"
            rows={3}
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="replay links, timezone, or specific matchups..."
            className="w-full p-4 rounded-[18px] z-capsule-well text-[14px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] border border-transparent focus:border-[var(--z-border-strong)] outline-none resize-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            data-testid="academy-req-error"
            className="text-[12.5px] text-[#C1121F] dark:text-[#FF7882] pl-1"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-full z-capsule z-capsule-interactive text-[13.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none"
          >
            cancel
          </button>
          <button
            type="submit"
            data-testid="academy-req-submit-btn"
            className="h-10 px-5 rounded-full text-[13.5px] font-semibold cursor-pointer select-none transition-transform active:scale-[0.97]"
            style={{
              backgroundColor: 'var(--z-dock-active-bg)',
              color: 'var(--z-dock-active-fg)',
            }}
          >
            submit request
          </button>
        </div>
      </form>
    </OriginModalSurface>
  );
}
