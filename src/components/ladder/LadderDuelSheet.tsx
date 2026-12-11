import React from 'react';
import { Check, Swords, X } from 'lucide-react';
import type {
  LadderDuelFormat,
  LadderEntry,
  LadderPolicyConfig,
} from '../../lib/ladder-logic';
import { CircularRankMark } from '../combat/CircularRankMark';
import { OriginModalSurface } from '../ui/OriginModalSurface';
import { SlidingSegmentedCapsule } from '../ui/SlidingSegmentedCapsule';
import { LadderAvatar } from './LadderAvatar';

interface LadderDuelSheetProps {
  open: boolean;
  challenger: LadderEntry | null;
  opponent: LadderEntry | null;
  format: LadderDuelFormat;
  scheduledWindow: string;
  note: string;
  policy: LadderPolicyConfig;
  reducedMotion: boolean;
  onFormatChange: (fmt: LadderDuelFormat) => void;
  onScheduledWindowChange: (val: string) => void;
  onNoteChange: (val: string) => void;
  onClose: () => void;
  onConfirm: (e: React.FormEvent) => void;
}

const FORMAT_OPTIONS: readonly { key: LadderDuelFormat; label: string }[] = [
  { key: 'Best of 3', label: 'best of 3' },
  { key: 'Best of 5', label: 'best of 5' },
];

export function LadderDuelSheet({
  open,
  challenger,
  opponent,
  format,
  scheduledWindow,
  note,
  policy,
  reducedMotion,
  onFormatChange,
  onScheduledWindowChange,
  onNoteChange,
  onClose,
  onConfirm,
}: LadderDuelSheetProps) {
  const isVisible = Boolean(open && challenger && opponent);

  return (
    <OriginModalSurface
      open={isVisible}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      containerClassName="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-3 sm:p-6"
      backdropClassName="bg-black/55 backdrop-blur-md"
      surfaceClassName="z-overview-apple-type z-overview-surface w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[32px] p-6 sm:p-7 space-y-5 text-[var(--z-text)]"
      testId="ladder-duel-sheet"
      ariaLabelledBy="ladder-duel-sheet-title"
    >
      {challenger && opponent && (
        <>
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2
                id="ladder-duel-sheet-title"
                className="text-[22px] font-semibold tracking-[-0.026em] text-[var(--z-text)]"
              >
                confirm ladder duel.
              </h2>
              <p className="text-[13.5px] text-[var(--z-text-secondary)]">
                review the stakes before locking it in.
              </p>
            </div>

            <button
              type="button"
              aria-label="Close duel confirmation"
              onClick={onClose}
              className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.9} />
            </button>
          </div>

          {/* Compact head-to-head confirmation strip */}
          <div className="rounded-[24px] z-capsule-well p-4 sm:p-5 space-y-3.5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <LadderAvatar
                  name={challenger.displayName}
                  avatarUrl={challenger.avatarUrl}
                  avatarZoom={challenger.avatarZoom}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-[14.5px] font-semibold text-[var(--z-text)] truncate">
                    {challenger.displayName}
                  </p>
                  <p className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
                    #{challenger.position} · rank {challenger.rank}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-center gap-0.5 text-[var(--z-text-muted)]">
                <Swords className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                <span className="text-[11px] font-semibold">vs.</span>
              </div>

              <div className="flex items-center justify-end gap-3 min-w-0 text-right">
                <div className="min-w-0">
                  <p className="text-[14.5px] font-semibold text-[var(--z-text)] truncate">
                    {opponent.displayName}
                  </p>
                  <p className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
                    #{opponent.position} · rank {opponent.rank}
                  </p>
                </div>
                <LadderAvatar
                  name={opponent.displayName}
                  avatarUrl={opponent.avatarUrl}
                  avatarZoom={opponent.avatarZoom}
                  size="md"
                />
              </div>
            </div>

            <div className="pt-2.5 border-t border-[var(--z-border-subtle)] space-y-1.5 text-[12.5px] text-[var(--z-text-secondary)]">
              <p className="font-medium text-[var(--z-text)]">
                verified win swaps #{challenger.position} → #{opponent.position}. defeat leaves positions unchanged.
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--z-text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                  same rank ({challenger.rank})
                </span>
                <span aria-hidden="true">·</span>
                <span>adjacent spot eligible</span>
                <span aria-hidden="true">·</span>
                <span>rank promotions stay evaluation-only</span>
              </div>
            </div>
          </div>

          {/* Form details */}
          <form onSubmit={onConfirm} className="space-y-4">
            <div className="space-y-2">
              <span className="block text-[12.5px] font-medium text-[var(--z-text-secondary)] pl-1">
                match format
              </span>
              <SlidingSegmentedCapsule
                ariaLabel="Match format"
                options={FORMAT_OPTIONS}
                value={format}
                onChange={onFormatChange}
                reducedMotion={reducedMotion}
                testIdPrefix="duel-format"
              />
            </div>

            {policy.allowSchedulingNotes && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between pl-1">
                  <label
                    htmlFor="ladder-duel-window"
                    className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
                  >
                    preferred time window
                  </label>
                  <span className="text-[11.5px] text-[var(--z-text-muted)]">optional</span>
                </div>
                <input
                  id="ladder-duel-window"
                  data-testid="ladder-duel-window-input"
                  type="text"
                  value={scheduledWindow}
                  onChange={(e) => onScheduledWindowChange(e.target.value)}
                  placeholder="e.g. fri · 20:00 utc"
                  className="w-full h-11 px-4 rounded-[18px] z-capsule-well text-[14px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] border border-transparent focus:border-[var(--z-border-strong)] outline-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between pl-1">
                <label
                  htmlFor="ladder-duel-note"
                  className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
                >
                  match note
                </label>
                <span className="text-[11.5px] text-[var(--z-text-muted)]">optional</span>
              </div>
              <textarea
                id="ladder-duel-note"
                data-testid="ladder-duel-note-input"
                rows={2}
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder="server region, discord thread preference, or timing..."
                className="w-full p-3.5 rounded-[18px] z-capsule-well text-[14px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] border border-transparent focus:border-[var(--z-border-strong)] outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
                <CircularRankMark rank={challenger.rank} size="xs" />
                <span>verified via discord</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 px-4 rounded-full z-capsule z-capsule-interactive text-[13.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                >
                  cancel
                </button>
                <button
                  type="submit"
                  data-testid="confirm-duel-btn"
                  className="h-10 px-5 rounded-full text-[13.5px] font-semibold cursor-pointer select-none whitespace-nowrap transition-transform active:scale-[0.97]"
                  style={{
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                  }}
                >
                  confirm duel
                </button>
              </div>
            </div>
          </form>
        </>
      )}
    </OriginModalSurface>
  );
}
