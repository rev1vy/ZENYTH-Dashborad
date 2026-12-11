import React, { useState } from 'react';
import { FileLock2, Plus, ShieldAlert } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { ProvostCase } from '../types/zenyth';
import {
  Button,
  Dialog,
  FieldLabel,
  Input,
  PageHeader,
  Select,
  StatusText,
  Surface,
  Textarea,
} from '../components/ui/Primitives';

export function ProvostPage() {
  const { provostCases, updateProvostCaseStatus, addProvostEvidence } = usePlatform();
  const [selectedCaseId, setSelectedCaseId] = useState<string>(provostCases[0]?.id ?? '');
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);

  const [nextStatus, setNextStatus] = useState<ProvostCase['status']>('Under Review');
  const [statusNote, setStatusNote] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);

  const [evidenceLabel, setEvidenceLabel] = useState('');
  const [evidenceType, setEvidenceType] =
    useState<ProvostCase['evidenceItems'][number]['type']>('Verification Record');
  const [evidenceError, setEvidenceError] = useState<string | null>(null);

  const activeCase = provostCases.find((c) => c.id === selectedCaseId) ?? provostCases[0];

  const handleStatusSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || statusNote.trim().length < 6) {
      setStatusError('Record a concise operational note (minimum 6 characters).');
      return;
    }
    setStatusError(null);
    updateProvostCaseStatus(activeCase.id, nextStatus, statusNote);
    setStatusNote('');
    setStatusModalOpen(false);
  };

  const handleEvidenceSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !evidenceLabel.trim()) {
      setEvidenceError('Provide a sanitized evidence reference label.');
      return;
    }
    setEvidenceError(null);
    addProvostEvidence(activeCase.id, evidenceLabel, evidenceType);
    setEvidenceLabel('');
    setEvidenceModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Provost Directorate"
        subtitle="Separately permission-controlled operational workspace. All records below are strictly fictional, sanitized development fixtures — real access control and governance rules are supplied by the backend."
      />

      {/* Restrained Operational Notice */}
      <Surface elevated padding="sm" className="flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-[#C1121F] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-[var(--z-text-muted)] leading-relaxed">
          Confidential workspace isolation active: Provost designations and case payloads are never exposed to ordinary members, public profiles, search indexes, or local browser storage.
        </p>
      </Surface>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Assigned Cases List */}
        <div className="lg:col-span-4 space-y-2.5">
          <p className="text-xs font-medium text-[var(--z-text-muted)] px-1">
            Assigned Cases ({provostCases.length})
          </p>
          {provostCases.map((c) => {
            const active = activeCase?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCaseId(c.id)}
                className={`w-full text-left p-4 rounded-[16px] border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--z-surface)] border-[#C1121F]/60'
                    : 'bg-[var(--z-surface)] border-[var(--z-border)] hover:bg-[var(--z-surface-elevated)]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--z-text-muted)]">
                  <span className="font-mono-tabular font-semibold text-[var(--z-text)]">
                    {c.code}
                  </span>
                  <span>{c.openedAt}</span>
                </div>
                <p className="text-sm font-semibold text-[var(--z-text)] mt-1">
                  {c.subjectAlias}
                </p>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <span className="text-[11px] text-[var(--z-text-muted)]">{c.category}</span>
                  <StatusText
                    tone={
                      c.status === 'Closed'
                        ? 'positive'
                        : c.status === 'Awaiting Determination'
                        ? 'accent'
                        : 'warning'
                    }
                  >
                    {c.status}
                  </StatusText>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Case Record */}
        {activeCase && (
          <Surface padding="lg" className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[var(--z-border)]">
              <div>
                <p className="font-mono-tabular text-xs text-[var(--z-text-muted)]">
                  {activeCase.code} · {activeCase.category} · Opened {activeCase.openedAt}
                </p>
                <h2 className="font-display text-xl font-semibold text-[var(--z-text)] mt-1">
                  {activeCase.subjectAlias}
                </h2>
                <p className="text-xs text-[var(--z-text-muted)] mt-1">
                  Assigned: {activeCase.assignedOfficerAlias}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="secondary"
                  size="sm"
                  pill
                  onClick={() => setEvidenceModalOpen(true)}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Log Evidence
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  pill
                  onClick={() => {
                    setNextStatus(activeCase.status);
                    setStatusModalOpen(true);
                  }}
                >
                  Update Status
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-[var(--z-text)]">Investigation Summary</h3>
              <p className="text-xs text-[var(--z-text-muted)] leading-relaxed">
                {activeCase.summary}
              </p>
            </div>

            {/* Evidence Ledger */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <FileLock2 className="w-4 h-4 text-[#C1121F]" aria-hidden="true" />
                <h3 className="text-xs font-semibold text-[var(--z-text)]">
                  Evidence Records ({activeCase.evidenceItems.length})
                </h3>
              </div>
              <div className="divide-y divide-[var(--z-border)] rounded-[14px] border border-[var(--z-border)] bg-[var(--z-surface-elevated)]/40">
                {activeCase.evidenceItems.map((ev) => (
                  <div
                    key={ev.id}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[var(--z-text)]">{ev.label}</p>
                      <p className="text-[11px] text-[var(--z-text-muted)]">{ev.type}</p>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[var(--z-text-muted)]">
                      {ev.recordedAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Case History */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[var(--z-text)]">Case History</h3>
              <div className="divide-y divide-[var(--z-border)] text-xs">
                {activeCase.history.map((h, i) => (
                  <div key={`${h.timestamp}-${i}`} className="py-2.5 flex flex-col sm:flex-row sm:items-baseline gap-2">
                    <span className="font-mono-tabular text-[11px] text-[var(--z-text-muted)] shrink-0">
                      {h.timestamp}
                    </span>
                    <span className="text-[var(--z-text)]">{h.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </Surface>
        )}
      </div>

      {/* Update Status Dialog */}
      <Dialog
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        title="Update Case Resolution Status"
        description={activeCase ? `${activeCase.code} · ${activeCase.subjectAlias}` : ''}
      >
        <form onSubmit={handleStatusSave} className="space-y-4">
          <div>
            <FieldLabel htmlFor="prv-status">Resolution Status</FieldLabel>
            <Select
              id="prv-status"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as ProvostCase['status'])}
              className="w-full"
            >
              <option value="Open">Open</option>
              <option value="Under Review">Under Review</option>
              <option value="Awaiting Determination">Awaiting Determination</option>
              <option value="Closed">Closed</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="prv-note">Case History Note</FieldLabel>
            <Textarea
              id="prv-note"
              rows={3}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Document the operational status transition..."
            />
          </div>
          {statusError && (
            <p role="alert" className="text-xs text-[#C1121F] dark:text-[#FF6B74]">
              {statusError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setStatusModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" pill>
              Save Status
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Log Evidence Dialog */}
      <Dialog
        open={evidenceModalOpen}
        onClose={() => setEvidenceModalOpen(false)}
        title="Log Sanitized Evidence Reference"
        description="Index an authorized reference packet into the case ledger."
      >
        <form onSubmit={handleEvidenceSave} className="space-y-4">
          <div>
            <FieldLabel htmlFor="prv-ev-label">Reference Label</FieldLabel>
            <Input
              id="prv-ev-label"
              value={evidenceLabel}
              onChange={(e) => setEvidenceLabel(e.target.value)}
              placeholder="e.g. Replay Packet #14-C (Sanitized)"
            />
          </div>
          <div>
            <FieldLabel htmlFor="prv-ev-type">Evidence Classification</FieldLabel>
            <Select
              id="prv-ev-type"
              value={evidenceType}
              onChange={(e) =>
                setEvidenceType(
                  e.target.value as ProvostCase['evidenceItems'][number]['type']
                )
              }
              className="w-full"
            >
              <option value="Verification Record">Verification Record</option>
              <option value="Match Replay Log">Match Replay Log</option>
              <option value="Transcript Reference">Transcript Reference</option>
            </Select>
          </div>
          {evidenceError && (
            <p role="alert" className="text-xs text-[#C1121F] dark:text-[#FF6B74]">
              {evidenceError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setEvidenceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" pill>
              Index Evidence
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
