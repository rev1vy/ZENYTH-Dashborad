import { Crown, Lock } from 'lucide-react';
import type { ClanRankingRow } from '../../lib/rankings-logic';
import { CircularRankMark } from '../combat/CircularRankMark';
import { LadderAvatar } from '../ladder/LadderAvatar';

interface RankingsTopThreeProps {
  topThree: readonly ClanRankingRow[];
  onInspectMember: (memberId: string) => void;
}

/**
 * Minimal Top Three podium using soft capsule geometry, prominent circular Discord avatars,
 * display names, official rank emblems, and a restrained outline crown exclusively for #1.
 */
export function RankingsTopThree({ topThree, onInspectMember }: RankingsTopThreeProps) {
  if (topThree.length === 0) return null;

  // Order #1 first on mobile, while centering #1 between #2 and #3 on desktop (md+)
  const orderedSlots =
    topThree.length === 3
      ? [
          { row: topThree[0], slot: 1 as const, responsiveOrder: 'order-1 md:order-2' },
          { row: topThree[1], slot: 2 as const, responsiveOrder: 'order-2 md:order-1' },
          { row: topThree[2], slot: 3 as const, responsiveOrder: 'order-3 md:order-3' },
        ]
      : topThree.map((row, idx) => ({
          row,
          slot: (idx + 1) as 1 | 2 | 3,
          responsiveOrder: '',
        }));

  return (
    <section
      aria-label="Top three clan standings"
      data-testid="rankings-top-three"
      className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 items-end"
    >
      {orderedSlots.map(({ row, slot, responsiveOrder }) => {
        const isFirst = slot === 1;
        const isSelf = row.isCurrentMember;

        return (
          <button
            key={row.memberId}
            type="button"
            data-testid={`rankings-podium-${slot}`}
            onClick={() => onInspectMember(row.memberId)}
            className={`group relative w-full text-left rounded-[30px] p-5 sm:p-6 flex flex-col justify-between gap-5 cursor-pointer select-none transition-transform duration-200 ${responsiveOrder} ${
              isSelf
                ? ''
                : isFirst
                  ? 'z-overview-surface z-capsule-interactive md:min-h-[214px]'
                  : 'z-capsule z-capsule-interactive md:min-h-[188px]'
            }`}
            style={
              isSelf
                ? {
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                    boxShadow:
                      '0 18px 38px -16px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                  }
                : undefined
            }
          >
            {/* Top row: Overall Position + Restrained Crown for #1 + Rank Mark */}
            <div className="flex items-center justify-between gap-3 w-full">
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono-tabular text-[13px] font-semibold tracking-[-0.02em] ${
                    isSelf
                      ? 'opacity-80'
                      : isFirst
                        ? 'text-[var(--z-text)]'
                        : 'text-[var(--z-text-muted)]'
                  }`}
                >
                  #{row.overallPosition}
                </span>
                {isFirst && (
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      isSelf
                        ? 'bg-black/10'
                        : 'z-capsule-well text-[var(--z-text)]'
                    }`}
                    aria-label="First overall"
                  >
                    <Crown className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                  </span>
                )}
              </div>

              <CircularRankMark
                rank={row.combatRank}
                size={isFirst ? 'md' : 'sm'}
                emphasized={isFirst && !row.isClassified}
                inverted={isSelf}
              />
            </div>

            {/* Identity block: Prominent circular Discord avatar + Display name */}
            <div className="flex items-center gap-3.5 min-w-0">
              <LadderAvatar
                name={row.displayName}
                avatarUrl={row.avatarUrl}
                avatarZoom={row.avatarZoom}
                size={isFirst ? 'lg' : 'md'}
                inverted={isSelf}
              />

              <div className="min-w-0">
                <p
                  className={`text-[18px] sm:text-[19px] font-semibold tracking-[-0.025em] truncate ${
                    isSelf ? '' : 'text-[var(--z-text)]'
                  }`}
                >
                  {row.displayName}
                </p>
                <p
                  className={`text-[12.5px] mt-0.5 flex items-center gap-1.5 truncate ${
                    isSelf ? 'opacity-75' : 'text-[var(--z-text-muted)]'
                  }`}
                >
                  {row.isClassified ? (
                    <>
                      <Lock className="w-3 h-3 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                      <span>classified</span>
                    </>
                  ) : row.rankLadderPosition !== null ? (
                    <span className="font-mono-tabular">
                      #{row.rankLadderPosition} in rank {row.combatRank}
                    </span>
                  ) : (
                    <span>rank {row.combatRank}</span>
                  )}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </section>
  );
}
