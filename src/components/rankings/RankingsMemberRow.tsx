import { ArrowDown, ArrowUp, ChevronRight, Lock, Minus } from 'lucide-react';
import type { ClanRankingRow } from '../../lib/rankings-logic';
import { CircularRankMark } from '../combat/CircularRankMark';
import { LadderAvatar } from '../ladder/LadderAvatar';

interface RankingsMemberRowProps {
  row: ClanRankingRow;
  highlighted: boolean;
  rowRef?: (el: HTMLButtonElement | null) => void;
  onInspectMember: (memberId: string) => void;
}

/**
 * Spacious horizontal member capsule for clan-wide Rankings.
 * Preserves authoritative overall position across filters, highlights current member
 * in signature warm ivory ("that's u btw."), hides UIDs/regions, and has zero challenge actions.
 */
export function RankingsMemberRow({
  row,
  highlighted,
  rowRef,
  onInspectMember,
}: RankingsMemberRowProps) {
  const isSelf = row.isCurrentMember;

  return (
    <button
      ref={rowRef}
      type="button"
      data-testid={`rankings-row-${row.memberId}`}
      data-flip-id={row.memberId}
      data-overall-position={row.overallPosition}
      data-current-member={isSelf ? 'true' : 'false'}
      data-shared-id={isSelf ? 'rankings-standing' : undefined}
      onClick={() => onInspectMember(row.memberId)}
      className={`group w-full text-left rounded-[26px] sm:rounded-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 sm:gap-4 cursor-pointer select-none transition-all duration-200 ${
        isSelf ? '' : 'z-capsule z-capsule-interactive'
      } ${highlighted ? 'scale-[1.012]' : ''}`}
      style={
        isSelf
          ? {
              backgroundColor: 'var(--z-dock-active-bg)',
              color: 'var(--z-dock-active-fg)',
              boxShadow: highlighted
                ? '0 0 0 3px var(--z-border-strong), 0 18px 36px -14px rgba(0, 0, 0, 0.5)'
                : '0 14px 30px -14px rgba(0, 0, 0, 0.44), inset 0 1px 0 rgba(255, 255, 255, 0.24)',
            }
          : undefined
      }
    >
      {/* Left: Authoritative Overall Position + Circular Avatar + Name */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <span
          data-testid={`rankings-pos-${row.memberId}`}
          className={`w-9 sm:w-10 text-left font-mono-tabular text-[13.5px] sm:text-[14px] font-semibold tracking-[-0.02em] shrink-0 ${
            isSelf ? 'opacity-85' : 'text-[var(--z-text-muted)]'
          }`}
        >
          #{row.overallPosition}
        </span>

        <LadderAvatar
          name={row.displayName}
          avatarUrl={row.avatarUrl}
          avatarZoom={row.avatarZoom}
          size="md"
          inverted={isSelf}
        />

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={`text-[15px] sm:text-[15.5px] font-semibold tracking-[-0.02em] truncate ${
                isSelf ? '' : 'text-[var(--z-text)]'
              }`}
            >
              {row.displayName}
            </span>
            {isSelf && (
              <span
                data-testid="rankings-self-caption"
                className="text-[12px] font-medium opacity-70 whitespace-nowrap"
              >
                that&apos;s u btw.
              </span>
            )}
          </div>

          <p
            className={`text-[12px] mt-0.5 flex items-center gap-1.5 truncate ${
              isSelf ? 'opacity-70' : 'text-[var(--z-text-muted)]'
            }`}
          >
            {row.isClassified ? (
              <>
                <Lock className="w-3 h-3 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span>classified standing</span>
              </>
            ) : row.rankLadderPosition !== null ? (
              <span className="font-mono-tabular">
                #{row.rankLadderPosition} on rank {row.combatRank} ladder
              </span>
            ) : (
              <span>rank {row.combatRank}</span>
            )}
          </p>
        </div>
      </div>

      {/* Right: Movement indicator + Official Rank + Inspection Chevron */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* Verified Movement Indicator */}
        <span
          aria-label={
            row.movementDelta > 0
              ? `Climbed ${row.movementDelta}`
              : row.movementDelta < 0
                ? `Slipped ${Math.abs(row.movementDelta)}`
                : 'Steady'
          }
          className={`hidden sm:inline-flex items-center gap-1 font-mono-tabular text-[12px] font-medium min-w-[34px] justify-end ${
            row.movementDelta > 0
              ? isSelf
                ? 'opacity-90'
                : 'text-emerald-600 dark:text-emerald-400'
              : row.movementDelta < 0
                ? isSelf
                  ? 'opacity-75'
                  : 'text-[var(--z-accent)]'
                : isSelf
                  ? 'opacity-45'
                  : 'text-[var(--z-text-muted)]/60'
          }`}
        >
          {row.movementDelta > 0 ? (
            <>
              <ArrowUp className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>{row.movementDelta}</span>
            </>
          ) : row.movementDelta < 0 ? (
            <>
              <ArrowDown className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>{Math.abs(row.movementDelta)}</span>
            </>
          ) : (
            <Minus className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
          )}
        </span>

        {/* Official Rank Mark */}
        <CircularRankMark rank={row.combatRank} size="sm" inverted={isSelf} />

        <ChevronRight
          className={`w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 ${
            isSelf ? 'opacity-65' : 'text-[var(--z-text-muted)]'
          }`}
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
