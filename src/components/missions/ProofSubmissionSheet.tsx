import React, { useEffect, useState } from 'react';
import { FileUp, X } from 'lucide-react';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface ProofSubmissionSheetProps {
  questTitle: string | null;
  proofRequirement?: string;
  reducedMotion: boolean;
  onClose: () => void;
  onSubmit: (questTitle: string, proofRef: string, notes: string) => void;
}

/**
 * Minimal contextual portal sheet for contribution proof submissions.
 * Never auto-awards Merit; moves submission cleanly into officer verification ("now we wait.").
 */
export function ProofSubmissionSheet({
  questTitle,
  proofRequirement,
  reducedMotion,
  onClose,
  onSubmit,
}: ProofSubmissionSheetProps) {
  const [proofRef, setProofRef] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!questTitle) return;
    setProofRef('');
    setNotes('');
    setError(null);
  }, [questTitle]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questTitle) return;
    if (!proofRef.trim()) {
      setError('attach a discord thread link, replay id, or verification code first.');
      return;
    }
    setError(null);
    onSubmit(questTitle, proofRef.trim(), notes.trim());
    onClose();
  };

  return (
    <OriginModalSurface
      open={Boolean(questTitle)}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      backdropClassName="bg-black/55 backdrop-blur-sm"
      surfaceClassName="w-full max-w-[480px] max-h-[90vh] overflow-y-auto z-overview-surface rounded-[30px] p-6 space-y-5 z-overview-apple-type"
      testId="missions-proof-sheet"
      ariaLabelledBy="proof-sheet-title"
    >
      {questTitle && (
        <>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[12px] font-medium text-[var(--z-text-muted)]">
                contribution verification
              </p>
              <h2
                id="proof-sheet-title"
                className="text-[21px] font-semibold tracking-[-0.025em] text-[var(--z-text)]"
              >
                submit proof.
              </h2>
              <p className="text-[13.5px] text-[var(--z-text-secondary)]">{questTitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close proof sheet"
              className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="missions-proof-ref"
                className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
              >
                proof link or reference code
              </label>
              <input
                id="missions-proof-ref"
                data-testid="missions-proof-ref-input"
                value={proofRef}
                onChange={(e) => setProofRef(e.target.value)}
                placeholder={proofRequirement ?? 'discord://trials-log/99502 or match id'}
                className="z-bare-input w-full h-11 px-4 rounded-full z-capsule-well text-[13.5px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] focus:ring-1 focus:ring-[var(--z-border-strong)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="missions-proof-notes"
                className="block text-[12.5px] font-medium text-[var(--z-text-secondary)]"
              >
                reviewer notes <span className="text-[var(--z-text-muted)]">(optional)</span>
              </label>
              <textarea
                id="missions-proof-notes"
                data-testid="missions-proof-notes-input"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="match context, partner handles, or session details..."
                className="z-bare-input w-full px-4 py-3 rounded-[20px] z-capsule-well text-[13.5px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] focus:ring-1 focus:ring-[var(--z-border-strong)] resize-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-[12.5px] text-[#C1121F] dark:text-[#FF6B74]">
                {error}
              </p>
            )}

            <p className="text-[12px] text-[var(--z-text-muted)]">
              merit is credited only after officer verification — unverified entries stay pending.
            </p>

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
                data-testid="missions-proof-submit-btn"
                className="h-10 px-5 rounded-full inline-flex items-center gap-2 text-[13px] font-medium cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                }}
              >
                <FileUp className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                <span>send for review</span>
              </button>
            </div>
          </form>
        </>
      )}
    </OriginModalSurface>
  );
}
