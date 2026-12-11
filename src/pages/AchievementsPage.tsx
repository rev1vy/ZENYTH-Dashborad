import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useFlipList } from '../hooks/useMotionPrimitives';
import {
  ACHIEVEMENT_TABS,
  buildAchievementCatalog,
  computeCollectionSummary,
  filterAchievementsByCategory,
  type AchievementCategoryKey,
  type PublicAchievementItem,
} from '../lib/achievements-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { CollectionOverviewBar } from '../components/achievements/CollectionOverviewBar';
import { AchievementTile } from '../components/achievements/AchievementTile';
import { AchievementDetailSheet } from '../components/achievements/AchievementDetailSheet';

export function AchievementsPage() {
  const {
    currentMember,
    matches,
    ladderStandings,
    dailyStreak,
    dailyBestStreak,
    events,
    meritSubmissions,
    seasonXp,
    reducedMotion,
    equipMemberTitle,
    navigate,
  } = usePlatform();

  const [category, setCategory] = useState<AchievementCategoryKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const catalog = useMemo(
    () =>
      buildAchievementCatalog({
        currentMember,
        matches,
        ladderStandings,
        dailyStreak,
        dailyBestStreak,
        events,
        meritSubmissions,
        seasonXp,
      }),
    [
      currentMember,
      matches,
      ladderStandings,
      dailyStreak,
      dailyBestStreak,
      events,
      meritSubmissions,
      seasonXp,
    ]
  );

  const summary = useMemo(() => computeCollectionSummary(catalog), [catalog]);

  const tabOptions = useMemo(
    () =>
      ACHIEVEMENT_TABS.map((tab) => ({
        key: tab.key,
        label: tab.label,
        count:
          tab.key === 'all'
            ? catalog.length
            : catalog.filter((a) => a.category === tab.key).length,
      })),
    [catalog]
  );

  const visibleItems = useMemo(
    () => filterAchievementsByCategory(catalog, category),
    [catalog, category]
  );

  const flipSignature = useMemo(
    () => visibleItems.map((item) => item.id).join('|'),
    [visibleItems]
  );
  useFlipList(gridRef, flipSignature, reducedMotion);

  const selectedAchievement: PublicAchievementItem | null = useMemo(
    () => (selectedId ? catalog.find((a) => a.id === selectedId) ?? null : null),
    [catalog, selectedId]
  );

  return (
    <div
      data-testid="achievements-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="achievements-page-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            u actually did something.
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            here's the evidence.
          </p>
        </div>

        <button
          type="button"
          data-testid="achievements-profile-title-pill"
          onClick={() => navigate('profile')}
          className="z-capsule z-capsule-interactive self-start sm:self-end h-11 px-4 rounded-full inline-flex items-center gap-2 text-[13px] font-medium text-[var(--z-text)] whitespace-nowrap shrink-0 cursor-pointer max-w-[260px]"
        >
          <span className="text-[var(--z-text-muted)] shrink-0">title:</span>
          <span className="truncate">
            {(currentMember.selectedTitle ?? 'none').toLowerCase()}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
        </button>
      </header>

      {/* Layer 2: Collection Overview Bar */}
      <CollectionOverviewBar
        summary={summary}
        onInspectRecent={(item) => setSelectedId(item.id)}
      />

      {/* Layer 3: Animated Segmented Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SlidingSegmentedCapsule
          ariaLabel="Achievement categories"
          options={tabOptions}
          value={category}
          onChange={setCategory}
          reducedMotion={reducedMotion}
          testIdPrefix="achievements-tab"
        />
      </div>

      {/* Layer 4: Minimal Achievement Collection Grid */}
      <section>
        <div
          ref={gridRef}
          data-testid="achievements-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
        >
          {visibleItems.map((achievement) => (
            <AchievementTile
              key={achievement.id}
              achievement={achievement}
              isEquippedTitle={
                Boolean(achievement.rewardTitle) &&
                (currentMember.selectedTitle ?? '').toLowerCase() ===
                  achievement.rewardTitle!.toLowerCase()
              }
              onSelect={(item) => setSelectedId(item.id)}
            />
          ))}
        </div>
      </section>

      {/* Contextual Detail Portal Sheet (Preserves Collection Scroll Position) */}
      <AchievementDetailSheet
        achievement={selectedAchievement}
        currentSelectedTitle={currentMember.selectedTitle ?? ''}
        reducedMotion={reducedMotion}
        onEquipTitle={equipMemberTitle}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
