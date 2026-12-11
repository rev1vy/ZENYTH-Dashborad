import { useState } from 'react';
import { Check, ChevronDown, Flag, Swords, X } from 'lucide-react';
import type { LadderDuelRecord, LadderEntry } from '../../lib/ladder-logic';
import { formatCombatDate } from '../../lib/combat-logic';
import { LadderAvatar } from './LadderAvatar';

interface LadderActiveDuelsSectionProps {
  duels: readonly LadderDuelRecord[];
  currentEntryId: string | null;
  allEntries: readonly LadderEntry[];
  reducedMotion: boolean;
  onRespondToDuel: (duelId: string, accept: boolean) => void;
  onRecordOutcome: (duelId: string, winnerId: string) => void;
  onDisputeDuel: (duelId: string) => void;
}

export function LadderActiveDuelsSection({
  duels,
  currentEntryId,
  allEntries,
  reducedMotion,
  onRespondToDuel,
  onRecordOutcome,
  onDisputeDuel,
}: LadderActiveDuelsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!currentEntryId) return null;

  // Show defending / incoming duels (where someone below is challenging you)
  // plus disputed or recently settled ladder duels so everything is transparent.
  const defendingDuels = duels.filter(
    (d) =>
      d.defenderId === currentEntryId &&
      (d.status === 'Pending' || d.status === 'Scheduled' || d.status === 'Disputed')
  );

  if (defendingDuels.length === 0) return null;

  return (
    <section aria-label="Incoming ladder duels" className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-[13px] font-medium text-[var(--z-text-muted)]">
          defending your spot
        </span>
        <span className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
          {defendingDuels.length} active
        </span>
      </div>

      <div className="space-y-3">
        {defendingDuels.map((duel) => {
          const challenger = allEntries.find((e) => e.id === duel.challengerId);
          const isExpanded = expandedId === duel.id;
          const isPending = duel.status === 'Pending';
          const isScheduled = duel.status === 'Scheduled';
          const isDisputed = duel.status === 'Disputed';

          return (
            <div
              key={duel.id}
              data-testid={`ladder-defending-duel-${duel.id}`}
              className={`rounded-[28px] overflow-hidden ${
                isExpanded ? 'z-capsule-active' : 'z-capsule'
              }`}
            >
              <div className="px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : duel.id)}
                  className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer select-none"
                >
                  <LadderAvatar
                    name={duel.challengerName}
                    avatarUrl={challenger?.avatarUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-[15.5px] font-semibold tracking-[-0.016em] text-[var(--z-text)] truncate">
                      {duel.challengerName} wants position #{duel.defenderPosition}.
                    </p>
                    <p className="text-[13px] text-[var(--z-text-secondary)] truncate mt-0.5">
                      {isPending
                        ? 'apparently someone below u got bold.'
                        : isScheduled
                          ? `scheduled · ${duel.scheduledWindow ?? duel.format.toLowerCase()}`
                          : 'result under referee review · spots frozen.'}
                    </p>
                  </div>
                </button>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {isPending && (
                    <>
                      <button
                        type="button"
                        data-testid={`ladder-duel-accept-${duel.id}`}
                        onClick={() => onRespondToDuel(duel.id, true)}
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule-active z-capsule-interactive text-[13px] font-semibold text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                        <span>accept</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`ladder-duel-decline-${duel.id}`}
                        onClick={() => onRespondToDuel(duel.id, false)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>decline</span>
                      </button>
                    </>
                  )}

                  {isScheduled && (
                    <>
                      <button
                        type="button"
                        data-testid={`ladder-defend-win-${duel.id}`}
                        onClick={() => onRecordOutcome(duel.id, duel.defenderId)}
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule-active z-capsule-interactive text-[13px] font-semibold text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                      >
                        <Swords className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
                        <span>defended #{duel.defenderPosition}</span>
                      </button>
                      <button
                        type="button"
                        data-testid={`ladder-defend-loss-${duel.id}`}
                        onClick={() => onRecordOutcome(duel.id, duel.challengerId)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule z-capsule-interactive text-[12.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                      >
                        <span>concede #{duel.defenderPosition}</span>
                      </button>
                      <button
                        type="button"
                        aria-label="Dispute defending duel"
                        onClick={() => onDisputeDuel(duel.id)}
                        className="inline-flex items-center gap-1 h-9 px-3 rounded-full z-capsule z-capsule-interactive text-[12px] font-medium text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                      >
                        <Flag className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                      </button>
                    </>
                  )}

                  {isDisputed && (
                    <span className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text-muted)]">
                      <Flag className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
                      <span>disputed</span>
                    </span>
                  )}

                  <button
                    type="button"
                    aria-label="Toggle defending duel details"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : duel.id)}
                    className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-3.5 h-3.5 ${
                        reducedMotion ? '' : 'transition-transform duration-200'
                      } ${isExpanded ? 'rotate-180' : ''}`}
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <div
                className={`grid ${
                  reducedMotion
                    ? ''
                    : 'transition-[grid-template-rows,opacity] duration-220 [transition-timing-function:var(--ease-out-expo)]'
                } ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
              >
                <div className="overflow-hidden">
                  <div className="px-5 pb-4 sm:px-6 pt-0.5">
                    <div className="rounded-[20px] z-capsule-well px-4 py-3 text-[12.5px] text-[var(--z-text-secondary)] flex flex-wrap items-center justify-between gap-2">
                      <span>
                        #{duel.challengerPosition} {duel.challengerName} vs #{duel.defenderPosition}{' '}
                        {duel.defenderName} · {duel.format.toLowerCase()} · issued{' '}
                        {formatCombatDate(duel.createdAt)}
                      </span>
                      <span className="text-[var(--z-text-muted)]">
                        {duel.scheduledWindow
                          ? `window: ${duel.scheduledWindow}`
                          : 'scheduling syncs via discord'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
