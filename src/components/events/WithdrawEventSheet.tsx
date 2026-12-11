import { X } from 'lucide-react';
import type { ZenythEvent } from '../../types/zenyth';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface WithdrawEventSheetProps {
  event: ZenythEvent | null;
  reducedMotion: boolean;
  onCancel: () => void;
  onConfirmWithdraw: (eventId: string) => void;
}

/**
 * Confirmation portal sheet required before withdrawing from an event.
 * Emerges directly from the triggering withdrawal action and reverses cleanly on dismiss.
 */
export function WithdrawEventSheet({
  event,
  reducedMotion,
  onCancel,
  onConfirmWithdraw,
}: WithdrawEventSheetProps) {
  return (
    <OriginModalSurface
      open={Boolean(event)}
      onClose={onCancel}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      backdropClassName="bg-black/55 backdrop-blur-sm"
      surfaceClassName="w-full max-w-[440px] max-h-[90vh] overflow-y-auto z-overview-surface rounded-[30px] p-6 space-y-5 z-overview-apple-type"
      testId="events-withdraw-sheet"
      ariaLabelledBy="withdraw-event-title"
    >
      {event && (
        <>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2
                id="withdraw-event-title"
                className="text-[21px] font-semibold tracking-[-0.025em] text-[var(--z-text)]"
              >
                pulling out?
              </h2>
              <p className="text-[13.5px] text-[var(--z-text-secondary)] leading-relaxed">
                you&apos;re about to release your slot in{' '}
                <span className="font-medium text-[var(--z-text)]">{event.title}</span>.
                you can register again later if space stays open.
              </p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close confirmation"
              className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              data-testid="events-withdraw-cancel-btn"
              onClick={onCancel}
              className="h-10 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
            >
              stay in
            </button>
            <button
              type="button"
              data-testid="events-withdraw-confirm-btn"
              onClick={() => onConfirmWithdraw(event.id)}
              className="h-10 px-5 rounded-full text-[13px] font-medium cursor-pointer select-none transition-transform duration-150 active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
              }}
            >
              confirm withdrawal
            </button>
          </div>
        </>
      )}
    </OriginModalSurface>
  );
}
