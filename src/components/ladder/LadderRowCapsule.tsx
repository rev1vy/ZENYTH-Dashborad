import { ArrowDown, ArrowUp, ArrowUpRight, Clock, Minus, Swords } from 'lucide-react';
import type { LadderEntry } from '../../lib/ladder-logic';
import { LadderAvatar } from './LadderAvatar';

interface LadderRowCapsuleProps {
  entry: LadderEntry;
  isCurrentMember: boolean;
  isNextOpponent: boolean;
  canDuel: boolean;
  hasActiveDuelWith: boolean;
  isReadOnlyRank: boolean;
  reducedMotion: boolean;
  onInitiateDuel: (opponent: LadderEntry) => void;
  onInspectMember: (memberId: string) => void;
}

export function LadderRowCapsule({
  entry,
  isCurrentMember,
  isNextOpponent,
  canDuel,
  hasActiveDuelWith,
  isReadOnlyRank,
  reducedMotion,
  onInitiateDuel,
  onInspectMember,
}: LadderRowCapsuleProps) {
  const movementUp = entry.movementDelta > 0;
  const movementDown = entry.movementDelta < 0;

  // Current member uses signature warm ivory material with near-black typography;
  // Next eligible opponent uses subtly elevated active graphite; others use standard graphite capsule.
  const surfaceClass = isCurrentMember
    ? 'shadow-[0_14px_30px_-12px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.28)]'
    : isNextOpponent && !isReadOnlyRank
      ? 'z-capsule-active'
      : 'z-capsule';

  const statusNote =
    entry.availability === 'on-leave'
      ? entry.absenceNote ?? 'approved absence'
      : entry.availability === 'cooldown'
        ? entry.cooldownLabel ?? 'cooldown'
        : entry.availability === 'inactive'
          ? 'inactive'
          : isNextOpponent && !isReadOnlyRank
            ? 'next up'
            : null;

  return (
    <div
      data-testid={`ladder-row-${entry.id}`}
      data-flip-id={entry.id}
      data-position={entry.position}
      data-is-self={isCurrentMember ? 'true' : 'false'}
      data-is-next-opponent={isNextOpponent && !isReadOnlyRank ? 'true' : 'false'}
      className={`rounded-[26px] sm:rounded-full px-4 py-3.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3 sm:gap-4 ${
        reducedMotion ? '' : 'transition-all duration-200'
      } ${surfaceClass}`}
      style={
        isCurrentMember
          ? {
              backgroundColor: 'var(--z-dock-active-bg)',
              color: 'var(--z-dock-active-fg)',
            }
          : undefined
      }
    >
      {/* Left: Position + Circular Discord Avatar + Display Name */}
      <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
        <span
          className={`w-8 sm:w-9 text-center font-mono-tabular text-[14px] sm:text-[15px] font-semibold shrink-0 ${
            isCurrentMember
              ? 'opacity-90'
              : entry.position === 1
                ? 'text-[var(--z-text)]'
                : 'text-[var(--z-text-muted)]'
          }`}
        >
          #{entry.position}
        </span>

        <LadderAvatar
          name={entry.displayName}
          avatarUrl={entry.avatarUrl}
          avatarZoom={entry.avatarZoom}
          size="md"
          inverted={isCurrentMember}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            {entry.memberId && !isCurrentMember ? (
              <button
                type="button"
                onClick={() => onInspectMember(entry.memberId!)}
                className="text-[15px] sm:text-[15.5px] font-semibold tracking-[-0.016em] text-[var(--z-text)] hover:opacity-75 transition-opacity truncate cursor-pointer"
              >
                {entry.displayName}
              </button>
            ) : (
              <span
                className={`text-[15px] sm:text-[15.5px] font-semibold tracking-[-0.016em] truncate ${
                  isCurrentMember ? '' : 'text-[var(--z-text)]'
                }`}
              >
                {entry.displayName}
              </span>
            )}

            {isCurrentMember && (
              <span className="text-[12px] font-medium opacity-65 shrink-0">
                you
              </span>
            )}

            {!isCurrentMember && statusNote && (
              <span className="text-[11.5px] sm:text-[12px] font-medium text-[var(--z-text-muted)] shrink-0">
                · {statusNote}
              </span>
            )}
          </div>

          <p
            className={`text-[12px] truncate mt-0.5 ${
              isCurrentMember ? 'opacity-65' : 'text-[var(--z-text-muted)]'
            }`}
          >
            @{entry.discordHandle}
          </p>
        </div>
      </div>

      {/* Right: Movement Indicator + Contextual Action */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* Movement Indicator */}
        <span
          aria-label={
            movementUp
              ? `Moved up ${entry.movementDelta}`
              : movementDown
                ? `Moved down ${Math.abs(entry.movementDelta)}`
                : 'Position unchanged'
          }
          className={`inline-flex items-center gap-0.5 font-mono-tabular text-[12px] font-medium select-none min-w-[28px] justify-end ${
            isCurrentMember
              ? 'opacity-75'
              : movementUp
                ? 'text-emerald-600 dark:text-emerald-400'
                : movementDown
                  ? 'text-[var(--z-text-muted)]'
                  : 'text-[var(--z-text-muted)] opacity-55'
          }`}
        >
          {movementUp ? (
            <>
              <ArrowUp className="w-3.5 h-3.5" strokeWidth={2.1} aria-hidden="true" />
              <span>{entry.movementDelta}</span>
            </>
          ) : movementDown ? (
            <>
              <ArrowDown className="w-3.5 h-3.5" strokeWidth={2.1} aria-hidden="true" />
              <span>{Math.abs(entry.movementDelta)}</span>
            </>
          ) : (
            <Minus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          )}
        </span>

        {/* Contextual Action */}
        {isCurrentMember ? (
          <span className="inline-flex items-center h-8 px-3.5 rounded-full text-[12px] font-semibold bg-black/10 dark:bg-black/12 whitespace-nowrap select-none">
            {entry.position === 1 ? 'leading' : `spot #${entry.position}`}
          </span>
        ) : !isReadOnlyRank && isNextOpponent ? (
          hasActiveDuelWith ? (
            <span className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text-secondary)] whitespace-nowrap">
              <Clock className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
              <span>duel queued</span>
            </span>
          ) : (
            <button
              type="button"
              data-testid={`ladder-row-duel-${entry.id}`}
              disabled={!canDuel}
              onClick={() => onInitiateDuel(entry)}
              className={`inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap select-none transition-transform ${
                canDuel
                  ? 'cursor-pointer active:scale-[0.97]'
                  : 'z-capsule-well text-[var(--z-text-muted)] opacity-65 cursor-not-allowed'
              }`}
              style={
                canDuel
                  ? {
                      backgroundColor: 'var(--z-dock-active-bg)',
                      color: 'var(--z-dock-active-fg)',
                    }
                  : undefined
              }
            >
              <Swords className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span>duel</span>
            </button>
          )
        ) : entry.memberId ? (
          <button
            type="button"
            aria-label={`View ${entry.displayName} profile`}
            onClick={() => onInspectMember(entry.memberId!)}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] transition-colors cursor-pointer select-none whitespace-nowrap"
          >
            <span className="hidden sm:inline">profile</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
          </button>
        ) : (
          <span className="text-[12px] text-[var(--z-text-muted)] px-2 select-none hidden sm:inline">
            rank {entry.rank}
          </span>
        )}
      </div>
    </div>
  );
}
