import { ArrowUpRight, Check, Clock, Flag, Shield, Swords, X } from 'lucide-react';
import type { CombatRank, RouteId } from '../../types/zenyth';
import type {
  DuelEligibilityResult,
  LadderDuelRecord,
  LadderEntry,
} from '../../lib/ladder-logic';
import { CircularRankMark } from '../combat/CircularRankMark';
import { LadderAvatar } from './LadderAvatar';

interface LadderPersonalMatchupProps {
  currentRank: CombatRank;
  currentEntry: LadderEntry | null;
  nextOpponent: LadderEntry | null;
  challengerBelow: LadderEntry | null;
  eligibility: DuelEligibilityResult | null;
  activeMatchupDuel: LadderDuelRecord | null;
  onInitiateDuel: (opponent: LadderEntry) => void;
  onRecordDuelOutcome: (duelId: string, winnerId: string) => void;
  onDisputeDuel: (duelId: string) => void;
  onCancelDuel: (duelId: string) => void;
  onInspectMember: (memberId: string) => void;
  onNavigate: (route: RouteId) => void;
}

export function LadderPersonalMatchup({
  currentRank,
  currentEntry,
  nextOpponent,
  challengerBelow,
  eligibility,
  activeMatchupDuel,
  onInitiateDuel,
  onRecordDuelOutcome,
  onDisputeDuel,
  onCancelDuel,
  onInspectMember,
  onNavigate,
}: LadderPersonalMatchupProps) {
  // Case 1: Member has no assigned ladder position yet
  if (!currentEntry) {
    return (
      <section
        aria-label="Ladder placement status"
        data-testid="ladder-unplaced-surface"
        className="z-overview-surface rounded-[34px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
      >
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--z-text-muted)]">
            <CircularRankMark rank={currentRank} size="xs" />
            <span>rank {currentRank} ladder · unplaced</span>
          </div>
          <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.026em] text-[var(--z-text)]">
            claim your starting spot.
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[var(--z-text-secondary)]">
            complete a verified placement bout or rank {currentRank} evaluation to enter the active rank {currentRank} ladder. once placed, you can duel the player directly above you.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('combat')}
          className="self-start sm:self-center inline-flex items-center gap-2 h-11 px-5 rounded-full text-[14px] font-semibold cursor-pointer select-none whitespace-nowrap shrink-0 transition-transform active:scale-[0.97]"
          style={{
            backgroundColor: 'var(--z-dock-active-bg)',
            color: 'var(--z-dock-active-fg)',
          }}
        >
          <span>check evaluations</span>
          <ArrowUpRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </section>
    );
  }

  // Case 2: Member holds #1 in their rank ladder
  if (currentEntry.position === 1 || !nextOpponent) {
    return (
      <section
        aria-label="First place ladder standing"
        data-testid="ladder-champion-surface"
        className="z-overview-surface rounded-[34px] p-6 sm:p-9 space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5 min-w-0">
            <LadderAvatar
              name={currentEntry.displayName}
              avatarUrl={currentEntry.avatarUrl}
              avatarZoom={currentEntry.avatarZoom}
              size="xl"
            />
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--z-text-muted)]">
                <span className="font-mono-tabular font-semibold text-[var(--z-text)]">
                  #1
                </span>
                <span aria-hidden="true">·</span>
                <span>rank {currentEntry.rank} ladder leader</span>
              </div>
              <h2 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.1] text-[var(--z-text)] truncate">
                {currentEntry.displayName}
              </h2>
              <p className="text-[14px] text-[var(--z-text-secondary)]">
                top of rank {currentEntry.rank}. official combat rank promotions still go through evaluations.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {challengerBelow && (
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-full z-capsule-well">
                <LadderAvatar
                  name={challengerBelow.displayName}
                  avatarUrl={challengerBelow.avatarUrl}
                  size="sm"
                />
                <div className="text-left pr-1">
                  <p className="text-[11.5px] text-[var(--z-text-muted)] leading-tight">
                    nearest contender
                  </p>
                  <p className="text-[13.5px] font-semibold text-[var(--z-text)] leading-tight mt-0.5">
                    #2 {challengerBelow.displayName}
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              data-testid="ladder-champion-evaluations-btn"
              onClick={() => onNavigate('combat')}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-full text-[13.5px] font-semibold cursor-pointer select-none whitespace-nowrap shrink-0 transition-transform active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
              }}
            >
              <span>view evaluations</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Case 3: Active personal matchup (#N vs #(N-1))
  const canInitiate = Boolean(eligibility?.eligible) && !activeMatchupDuel;

  return (
    <section
      aria-label="Next eligible ladder matchup"
      data-testid="ladder-personal-matchup"
      className="z-overview-surface rounded-[34px] p-6 sm:p-9 space-y-7"
    >
      {/* Quiet top meta bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[var(--z-text-muted)]">
        <span>rank {currentRank} · next matchup</span>
        <span className="font-mono-tabular">
          #{currentEntry.position} vs #{nextOpponent.position}
        </span>
      </div>

      {/* Main 3-column head-to-head stage */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-6 md:gap-8 py-1">
        {/* Left side — Current member */}
        <div
          data-testid="matchup-left-member"
          className="flex items-center gap-4 sm:gap-5 md:justify-start"
        >
          <LadderAvatar
            name={currentEntry.displayName}
            avatarUrl={currentEntry.avatarUrl}
            avatarZoom={currentEntry.avatarZoom}
            size="xl"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)] truncate">
                {currentEntry.displayName}
              </span>
              <span className="text-[12px] font-medium text-[var(--z-text-muted)]">
                you
              </span>
            </div>
            <div className="flex items-center gap-2 text-[13.5px] text-[var(--z-text-secondary)]">
              <CircularRankMark rank={currentEntry.rank} size="xs" />
              <span>rank {currentEntry.rank}</span>
              <span aria-hidden="true" className="text-[var(--z-text-muted)]">·</span>
              <span
                data-testid="matchup-current-position"
                className="font-mono-tabular font-semibold text-[var(--z-text)]"
              >
                #{currentEntry.position}
              </span>
            </div>
          </div>
        </div>

        {/* Centre — Minimal "vs." typography + restrained crossed-swords */}
        <div className="flex md:flex-col items-center justify-center gap-2.5 py-1">
          <span className="w-11 h-11 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)]">
            <Swords className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="text-[13px] font-semibold tracking-[0.06em] text-[var(--z-text-muted)] select-none">
            vs.
          </span>
        </div>

        {/* Right side — Next eligible opponent */}
        <div
          data-testid="matchup-right-opponent"
          className="flex items-center gap-4 sm:gap-5 md:flex-row-reverse md:text-right"
        >
          <LadderAvatar
            name={nextOpponent.displayName}
            avatarUrl={nextOpponent.avatarUrl}
            avatarZoom={nextOpponent.avatarZoom}
            size="xl"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 md:justify-end">
              {nextOpponent.memberId ? (
                <button
                  type="button"
                  onClick={() => onInspectMember(nextOpponent.memberId!)}
                  className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)] hover:opacity-75 transition-opacity truncate cursor-pointer"
                >
                  {nextOpponent.displayName}
                </button>
              ) : (
                <span className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)] truncate">
                  {nextOpponent.displayName}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 md:justify-end text-[13.5px] text-[var(--z-text-secondary)]">
              <span
                data-testid="matchup-opponent-position"
                className="font-mono-tabular font-semibold text-[var(--z-text)]"
              >
                #{nextOpponent.position}
              </span>
              <span aria-hidden="true" className="text-[var(--z-text-muted)]">·</span>
              <span>rank {nextOpponent.rank}</span>
              <CircularRankMark rank={nextOpponent.rank} size="xs" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Outcome & Primary Action Well */}
      <div className="rounded-[24px] z-capsule-well px-5 py-4 sm:px-6 sm:py-5">
        {activeMatchupDuel ? (
          <div
            data-testid="matchup-active-duel-panel"
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[14.5px] font-semibold text-[var(--z-text)]">
                <Clock className="w-4 h-4 text-[var(--z-text-secondary)]" strokeWidth={1.8} aria-hidden="true" />
                <span>
                  {activeMatchupDuel.status === 'Disputed'
                    ? `duel for #${nextOpponent.position} is under review.`
                    : `duel queued for position #${nextOpponent.position}.`}
                </span>
              </div>
              <p className="text-[13px] text-[var(--z-text-muted)]">
                {activeMatchupDuel.format.toLowerCase()}
                {activeMatchupDuel.scheduledWindow
                  ? ` · ${activeMatchupDuel.scheduledWindow}`
                  : ''}
                {' · '}
                {activeMatchupDuel.status === 'Disputed'
                  ? 'position swap frozen pending referee review'
                  : 'verified win swaps positions · defeat keeps spots unchanged'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {activeMatchupDuel.status !== 'Disputed' && (
                <>
                  <button
                    type="button"
                    data-testid="matchup-verify-win-btn"
                    onClick={() =>
                      onRecordDuelOutcome(activeMatchupDuel.id, activeMatchupDuel.challengerId)
                    }
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-[13px] font-semibold cursor-pointer select-none whitespace-nowrap transition-transform active:scale-[0.97]"
                    style={{
                      backgroundColor: 'var(--z-dock-active-bg)',
                      color: 'var(--z-dock-active-fg)',
                    }}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                    <span>record verified win</span>
                  </button>

                  <button
                    type="button"
                    data-testid="matchup-verify-loss-btn"
                    onClick={() =>
                      onRecordDuelOutcome(activeMatchupDuel.id, activeMatchupDuel.defenderId)
                    }
                    className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                  >
                    <span>record defeat</span>
                  </button>

                  <button
                    type="button"
                    data-testid="matchup-dispute-btn"
                    onClick={() => onDisputeDuel(activeMatchupDuel.id)}
                    aria-label="Flag disputed result"
                    title="Flag disputed result"
                    className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full z-capsule z-capsule-interactive text-[12.5px] font-medium text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                  >
                    <Flag className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                    <span>dispute</span>
                  </button>
                </>
              )}

              <button
                type="button"
                data-testid="matchup-cancel-duel-btn"
                onClick={() => onCancelDuel(activeMatchupDuel.id)}
                className="inline-flex items-center gap-1 h-10 px-3.5 rounded-full z-capsule z-capsule-interactive text-[12.5px] font-medium text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
                <span>withdraw</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p
                data-testid="matchup-outcome-copy"
                className="text-[16px] sm:text-[17px] font-semibold tracking-[-0.018em] text-[var(--z-text)]"
              >
                win to claim position #{nextOpponent.position}.
              </p>
              <p className="text-[13px] text-[var(--z-text-muted)]">
                {eligibility && !eligibility.eligible && eligibility.reason
                  ? eligibility.reason
                  : 'loss leaves positions unchanged · rank promotions stay evaluation-only.'}
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
              <button
                type="button"
                data-testid="initiate-duel-btn"
                disabled={!canInitiate}
                onClick={() => onInitiateDuel(nextOpponent)}
                className={`inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full text-[14px] font-semibold select-none whitespace-nowrap transition-transform ${
                  canInitiate
                    ? 'cursor-pointer active:scale-[0.97] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.35)]'
                    : 'z-capsule text-[var(--z-text-muted)] opacity-60 cursor-not-allowed'
                }`}
                style={
                  canInitiate
                    ? {
                        backgroundColor: 'var(--z-dock-active-bg)',
                        color: 'var(--z-dock-active-fg)',
                      }
                    : undefined
                }
              >
                {canInitiate ? (
                  <Swords className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                ) : (
                  <Shield className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                )}
                <span>initiate duel</span>
              </button>
              <span
                data-testid="initiate-duel-subtext"
                className="text-[12px] text-[var(--z-text-muted)] sm:pr-1"
              >
                surely nothing goes wrong.
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
