import { useMemo, useState } from 'react';
import { ChevronDown, Trophy } from 'lucide-react';
import {
  CHAMPIONSHIP_SEASON_TABS,
  DEMO_CHAMPIONSHIP_RECORDS,
  filterChampionshipsBySeason,
} from '../../lib/community-logic';
import { formatEconomyDate } from '../../lib/economy-logic';
import type { MemberRecord } from '../../types/zenyth';
import { SlidingSegmentedCapsule } from '../ui/SlidingSegmentedCapsule';
import { CircularRankMark } from '../combat/CircularRankMark';
import { LadderAvatar } from '../ladder/LadderAvatar';
import { TournamentBracketView } from '../events/TournamentBracketView';

interface ChampionshipRecordsSectionProps {
  members: readonly MemberRecord[];
  currentMemberName: string;
  reducedMotion: boolean;
  onInspectMember: (memberId: string) => void;
}

/**
 * Championship Records — Archival Winner Surfaces & Reusable Tournament Bracket Inspection.
 * Preserves each champion's historical rank at the time of victory.
 */
export function ChampionshipRecordsSection({
  members,
  currentMemberName,
  reducedMotion,
  onInspectMember,
}: ChampionshipRecordsSectionProps) {
  const [season, setSeason] = useState<'all' | '2026' | '2025'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const records = useMemo(
    () => filterChampionshipsBySeason(DEMO_CHAMPIONSHIP_RECORDS, season),
    [season]
  );

  return (
    <div data-testid="championships-section" className="space-y-6">
      {/* Section Header & Season Selector */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.032em] text-[var(--z-text)] leading-tight">
            the people who actually won.
          </h2>
          <p className="text-[14px] text-[var(--z-text-secondary)]">
            verified championship titles, archived brackets, and the rank held when it happened.
          </p>
        </div>

        <div className="self-start sm:self-auto shrink-0">
          <SlidingSegmentedCapsule
            ariaLabel="Filter championships by season"
            options={CHAMPIONSHIP_SEASON_TABS}
            value={season}
            onChange={(next) => {
              setSeason(next);
              setExpandedId(null);
            }}
            reducedMotion={reducedMotion}
            testIdPrefix="champs-season"
          />
        </div>
      </div>

      {/* Archival Winner Surfaces */}
      {records.length === 0 ? (
        <div className="z-capsule rounded-[32px] px-6 py-16 text-center space-y-2">
          <p className="text-[18px] font-semibold text-[var(--z-text)]">
            no championships archived for this season.
          </p>
          <p className="text-[13.5px] text-[var(--z-text-muted)]">
            completed tournaments populate here automatically once verified.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record) => {
            const isExpanded = expandedId === record.id;
            const hasBracket = Boolean(record.archivedEvent.bracket?.length);
            const toggleLabel = hasBracket
              ? isExpanded
                ? 'hide bracket'
                : 'inspect bracket'
              : isExpanded
                ? 'hide record'
                : 'inspect entrants';

            return (
              <article
                key={record.id}
                data-testid={`championship-card-${record.id}`}
                className="z-overview-surface rounded-[34px] p-6 sm:p-7 space-y-5"
              >
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
                    <Trophy
                      className="w-3.5 h-3.5 text-[var(--z-text-secondary)] shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{record.eventType.toLowerCase()}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {formatEconomyDate(record.eventDate)}
                    </span>
                    {record.isDemoArchive && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>demo archive</span>
                      </>
                    )}
                  </div>

                  <span className="text-[12px] font-medium text-[var(--z-text-secondary)]">
                    “{record.officialTitleEarned}”
                  </span>
                </div>

                {/* Winner Composition */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Single Champion Portrait or Clean Overlapping Roster Portraits */}
                    <div className="flex items-center -space-x-3 shrink-0">
                      {record.winnerAvatars.map((avatar) => (
                        <div
                          key={`${record.id}-${avatar.name}`}
                          className="w-[58px] h-[58px] rounded-full overflow-hidden ring-2 ring-[var(--z-surface)] shrink-0"
                        >
                          <LadderAvatar
                            name={avatar.name}
                            avatarUrl={avatar.avatarUrl}
                            avatarZoom={avatar.avatarZoom}
                            size="full"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h3 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.03em] text-[var(--z-text)] leading-tight">
                        {record.championshipName}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px]">
                        <span className="font-semibold text-[var(--z-text)]">
                          {record.winnerName}
                        </span>
                        <span className="text-[var(--z-text-muted)]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[var(--z-text-secondary)]">
                          {record.finalResultSummary}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Preserved Historical Rank & Expand Bracket Control */}
                  <div className="flex items-center justify-between md:justify-end gap-3.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[var(--z-border)]">
                    <div className="flex items-center gap-2.5">
                      <div className="text-left md:text-right">
                        <p className="text-[11px] text-[var(--z-text-muted)] leading-none">
                          rank at event
                        </p>
                        <p className="text-[12.5px] font-medium text-[var(--z-text-secondary)] mt-1">
                          {record.winnerType === 'roster'
                            ? record.winnerAvatars
                                .map((a) => `${a.name} (${a.rankAtTime})`)
                                .join(' · ')
                            : `rank ${record.rankAtTime}`}
                        </p>
                      </div>
                      <CircularRankMark rank={record.rankAtTime} size="sm" />
                    </div>

                    <button
                      type="button"
                      data-testid={`championship-toggle-${record.id}`}
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedId((prev) => (prev === record.id ? null : record.id))
                      }
                      className="z-capsule z-capsule-interactive h-9 px-4 rounded-full text-[12.5px] font-medium text-[var(--z-text)] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>{toggleLabel}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[var(--z-text-muted)] transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                {/* Smooth In-Place Archived Tournament Bracket Inspection */}
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isExpanded
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    {isExpanded && (
                      <div
                        data-testid={`championship-bracket-${record.id}`}
                        className="pt-5 border-t border-[var(--z-border)]"
                      >
                        <TournamentBracketView
                          event={record.archivedEvent}
                          members={members}
                          currentMemberName={currentMemberName}
                          onInspectMember={onInspectMember}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
