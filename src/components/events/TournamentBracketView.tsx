import { Check, Shuffle, Users } from 'lucide-react';
import type { MemberRecord, TournamentMatch, ZenythEvent } from '../../types/zenyth';
import {
  doesBracketMatchIncludeMember,
  getEventFormatKind,
  resolveEventParticipant,
} from '../../lib/events-logic';
import { LadderAvatar } from '../ladder/LadderAvatar';

interface TournamentBracketViewProps {
  event: ZenythEvent;
  members: readonly MemberRecord[];
  currentMemberName: string;
  onInspectMember: (memberId: string) => void;
}

function MatchSlotRow({
  label,
  score,
  isWinner,
  isCurrentMember,
  members,
  onInspectMember,
}: {
  label: string;
  score?: number;
  isWinner: boolean;
  isCurrentMember: boolean;
  members: readonly MemberRecord[];
  onInspectMember: (memberId: string) => void;
}) {
  const person = resolveEventParticipant(label, members);
  const isPlaceholder =
    label.toLowerCase().startsWith('winner') || label.toLowerCase() === 'tbd';

  const content = (
    <div
      className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-[14px] transition-colors ${
        isCurrentMember
          ? ''
          : isWinner
            ? 'z-capsule-well text-[var(--z-text)]'
            : 'text-[var(--z-text-secondary)]'
      }`}
      style={
        isCurrentMember
          ? {
              backgroundColor: 'var(--z-dock-active-bg)',
              color: 'var(--z-dock-active-fg)',
            }
          : undefined
      }
    >
      <div className="flex items-center gap-2 min-w-0">
        {!isPlaceholder && (
          <LadderAvatar
            name={person.displayName}
            avatarUrl={person.avatarUrl}
            avatarZoom={person.avatarZoom}
            size="sm"
            inverted={isCurrentMember}
          />
        )}
        <div className="min-w-0">
          <p
            className={`text-[13px] truncate ${
              isWinner || isCurrentMember ? 'font-semibold' : 'font-medium'
            }`}
          >
            {isPlaceholder ? label.toLowerCase() : person.displayName}
          </p>
          {!isPlaceholder && person.combatRank && (
            <p
              className={`text-[10.5px] leading-none mt-0.5 ${
                isCurrentMember ? 'opacity-70' : 'text-[var(--z-text-muted)]'
              }`}
            >
              rank {person.combatRank}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {isWinner && (
          <Check
            className={`w-3.5 h-3.5 ${isCurrentMember ? 'opacity-80' : 'text-[var(--z-text-muted)]'}`}
            strokeWidth={2.2}
            aria-hidden="true"
          />
        )}
        <span className="font-mono-tabular text-[13px] font-semibold min-w-[14px] text-right">
          {score ?? '—'}
        </span>
      </div>
    </div>
  );

  if (person.memberId) {
    return (
      <button
        type="button"
        onClick={() => onInspectMember(person.memberId!)}
        className="w-full text-left cursor-pointer focus-visible:outline-none"
      >
        {content}
      </button>
    );
  }
  return content;
}

function BracketMatchCard({
  match,
  members,
  currentMemberName,
  onInspectMember,
}: {
  match: TournamentMatch;
  members: readonly MemberRecord[];
  currentMemberName: string;
  onInspectMember: (memberId: string) => void;
}) {
  const involvesSelf = doesBracketMatchIncludeMember(match, currentMemberName);
  const cleanSelf = currentMemberName.trim().toLowerCase();
  const isASelf =
    match.slotA.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase() === cleanSelf;
  const isBSelf =
    match.slotB.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase() === cleanSelf;

  return (
    <div
      data-testid={`bracket-match-${match.id}`}
      data-member-path={involvesSelf ? 'true' : 'false'}
      className={`rounded-[22px] p-2 space-y-1 transition-all duration-300 ${
        involvesSelf ? 'z-capsule-active' : 'z-capsule'
      }`}
    >
      <MatchSlotRow
        label={match.slotA}
        score={match.scoreA}
        isWinner={Boolean(match.winner && match.winner === match.slotA)}
        isCurrentMember={isASelf}
        members={members}
        onInspectMember={onInspectMember}
      />
      <MatchSlotRow
        label={match.slotB}
        score={match.scoreB}
        isWinner={Boolean(match.winner && match.winner === match.slotB)}
        isCurrentMember={isBSelf}
        members={members}
        onInspectMember={onInspectMember}
      />
      <div className="px-3 pt-0.5 pb-1 flex items-center justify-between text-[11px] text-[var(--z-text-muted)]">
        <span>{match.status.toLowerCase()}</span>
        {involvesSelf && <span className="text-[var(--z-text-secondary)]">your path</span>}
      </div>
    </div>
  );
}

/**
 * Signature Interactive Tournament Bracket with rounded participant capsules,
 * thin understated SVG paths, highlighted member progression, and dedicated non-elimination
 * layouts for Swiss and Roster Relay formats.
 */
export function TournamentBracketView({
  event,
  members,
  currentMemberName,
  onInspectMember,
}: TournamentBracketViewProps) {
  const kind = getEventFormatKind(event);

  if (kind === 'single-elim' && event.bracket) {
    const qf = event.bracket.filter((m) => m.round === 'Quarterfinals');
    const sf = event.bracket.filter((m) => m.round === 'Semifinals');
    const final = event.bracket.filter((m) => m.round === 'Final');

    const topQfSelf =
      qf.slice(0, 2).some((m) => doesBracketMatchIncludeMember(m, currentMemberName));
    const botQfSelf =
      qf.slice(2, 4).some((m) => doesBracketMatchIncludeMember(m, currentMemberName));
    const sf1Self = sf[0] ? doesBracketMatchIncludeMember(sf[0], currentMemberName) : false;
    const sf2Self = sf[1] ? doesBracketMatchIncludeMember(sf[1], currentMemberName) : false;

    return (
      <div
        data-testid="events-tournament-bracket"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
            tournament bracket.
          </h3>
          <p className="text-[12.5px] text-[var(--z-text-muted)]">
            single elimination · scroll horizontally on compact screens
          </p>
        </div>

        <div className="overflow-x-auto pb-2 -mx-1 px-1">
          <div className="min-w-[760px] grid grid-cols-[1fr_44px_1fr_44px_1fr] items-stretch">
            {/* Round 1: Quarterfinals */}
            <div className="flex flex-col">
              <p className="text-[12px] font-medium text-[var(--z-text-muted)] px-2 pb-3">
                quarterfinals
              </p>
              <div className="flex-1 flex flex-col justify-between gap-3.5">
                {qf.map((match) => (
                  <BracketMatchCard
                    key={match.id}
                    match={match}
                    members={members}
                    currentMemberName={currentMemberName}
                    onInspectMember={onInspectMember}
                  />
                ))}
              </div>
            </div>

            {/* Connector Column 1: QF -> SF */}
            <div className="pt-8 flex flex-col">
              <svg
                viewBox="0 0 44 480"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="w-full h-full overflow-visible"
              >
                {/* Top pair (QF1 + QF2 -> SF1) */}
                <path
                  d="M 0 58 H 22 V 120 H 44"
                  fill="none"
                  stroke={topQfSelf ? 'var(--z-text)' : 'var(--z-border-strong)'}
                  strokeWidth={topQfSelf ? '1.6' : '1.25'}
                  strokeOpacity={topQfSelf ? '0.68' : '0.75'}
                />
                <path
                  d="M 0 182 H 22 V 120"
                  fill="none"
                  stroke={topQfSelf ? 'var(--z-text)' : 'var(--z-border-strong)'}
                  strokeWidth={topQfSelf ? '1.6' : '1.25'}
                  strokeOpacity={topQfSelf ? '0.68' : '0.75'}
                />
                {/* Bottom pair (QF3 + QF4 -> SF2) */}
                <path
                  d="M 0 298 H 22 V 360 H 44"
                  fill="none"
                  stroke={botQfSelf ? 'var(--z-text)' : 'var(--z-border-strong)'}
                  strokeWidth={botQfSelf ? '1.6' : '1.25'}
                  strokeOpacity={botQfSelf ? '0.68' : '0.75'}
                />
                <path
                  d="M 0 422 H 22 V 360"
                  fill="none"
                  stroke={botQfSelf ? 'var(--z-text)' : 'var(--z-border-strong)'}
                  strokeWidth={botQfSelf ? '1.6' : '1.25'}
                  strokeOpacity={botQfSelf ? '0.68' : '0.75'}
                />
              </svg>
            </div>

            {/* Round 2: Semifinals */}
            <div className="flex flex-col">
              <p className="text-[12px] font-medium text-[var(--z-text-muted)] px-2 pb-3">
                semifinals
              </p>
              <div className="flex-1 flex flex-col justify-around gap-8 py-6">
                {sf.map((match) => (
                  <BracketMatchCard
                    key={match.id}
                    match={match}
                    members={members}
                    currentMemberName={currentMemberName}
                    onInspectMember={onInspectMember}
                  />
                ))}
              </div>
            </div>

            {/* Connector Column 2: SF -> Final */}
            <div className="pt-8 flex flex-col">
              <svg
                viewBox="0 0 44 480"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="w-full h-full overflow-visible"
              >
                <path
                  d="M 0 120 H 22 V 240 H 44"
                  fill="none"
                  stroke={sf1Self ? 'var(--z-text)' : 'var(--z-border-strong)'}
                  strokeWidth={sf1Self ? '1.6' : '1.25'}
                  strokeOpacity={sf1Self ? '0.68' : '0.75'}
                />
                <path
                  d="M 0 360 H 22 V 240"
                  fill="none"
                  stroke={sf2Self ? 'var(--z-text)' : 'var(--z-border-strong)'}
                  strokeWidth={sf2Self ? '1.6' : '1.25'}
                  strokeOpacity={sf2Self ? '0.68' : '0.75'}
                />
              </svg>
            </div>

            {/* Round 3: Final */}
            <div className="flex flex-col">
              <p className="text-[12px] font-medium text-[var(--z-text-muted)] px-2 pb-3">
                final
              </p>
              <div className="flex-1 flex flex-col justify-center">
                {final.map((match) => (
                  <BracketMatchCard
                    key={match.id}
                    match={match}
                    members={members}
                    currentMemberName={currentMemberName}
                    onInspectMember={onInspectMember}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Non-single-elimination formats (Swiss Rounds / 5v5 Roster Relay)
  return (
    <div
      data-testid="events-format-structure"
      className="z-capsule rounded-[26px] p-5 sm:p-6 space-y-3"
    >
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] shrink-0">
          {kind === 'swiss' ? (
            <Shuffle className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Users className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          )}
        </span>
        <div>
          <h3 className="text-[15.5px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
            {kind === 'swiss'
              ? 'swiss round pairings.'
              : kind === 'relay'
                ? 'roster relay structure.'
                : 'match structure.'}
          </h3>
          <p className="text-[12.5px] text-[var(--z-text-muted)]">{event.format}</p>
        </div>
      </div>

      <p className="text-[13.5px] leading-[1.55] text-[var(--z-text-secondary)]">
        {kind === 'swiss'
          ? 'This event uses Swiss rounds rather than single-elimination brackets. Pairings generate automatically after check-in closes so every entrant plays each round against a matching record.'
          : kind === 'relay'
            ? 'This Clan War runs as a sequential 5v5 roster relay. Team batting order locks in Discord prior to lobby open.'
            : 'Match pairings and standings will populate once confirmed by event marshals.'}
      </p>
    </div>
  );
}
