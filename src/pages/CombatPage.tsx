import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import type { CombatTab } from '../lib/combat-logic';
import { CombatHeader } from '../components/combat/CombatHeader';
import { CompetitiveIdentityAndStats } from '../components/combat/CompetitiveIdentityAndStats';
import { RankHierarchyExplorer } from '../components/combat/RankHierarchyExplorer';
import { CombatSegmentedCapsule } from '../components/combat/CombatSegmentedCapsule';
import { CombatHistorySection } from '../components/combat/CombatHistorySection';
import { CombatMatchesSection } from '../components/combat/CombatMatchesSection';
import { CombatEvaluationsSection } from '../components/combat/CombatEvaluationsSection';

export function CombatPage({
  initialTab = 'overview',
}: { initialTab?: CombatTab } = {}) {
  const {
    currentMember,
    members,
    matches,
    evaluations,
    trainingSessions,
    reducedMotion,
    navigate,
  } = usePlatform();

  const [tab, setTab] = useState<CombatTab>(initialTab);
  const [displayedTab, setDisplayedTab] = useState<CombatTab>(initialTab);
  const [tabPhase, setTabPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');

  const displayedTabRef = useRef<CombatTab>(initialTab);
  const tabTimerRef = useRef<number | null>(null);
  const tabRafRef = useRef<number | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Coordinated tab content transition on a stable content origin (never remounts page)
  useEffect(() => {
    if (displayedTabRef.current === tab) return;

    if (tabTimerRef.current !== null) {
      window.clearTimeout(tabTimerRef.current);
      tabTimerRef.current = null;
    }
    if (tabRafRef.current !== null) {
      cancelAnimationFrame(tabRafRef.current);
      tabRafRef.current = null;
    }

    if (reducedMotion) {
      displayedTabRef.current = tab;
      setDisplayedTab(tab);
      setTabPhase('visible');
      return;
    }

    setTabPhase('exiting');
    tabTimerRef.current = window.setTimeout(() => {
      tabTimerRef.current = null;
      displayedTabRef.current = tab;
      setDisplayedTab(tab);
      setTabPhase('entering');
      tabRafRef.current = requestAnimationFrame(() => {
        tabRafRef.current = requestAnimationFrame(() => {
          tabRafRef.current = null;
          setTabPhase('visible');
        });
      });
    }, 100);
  }, [tab, reducedMotion]);

  useEffect(() => {
    return () => {
      if (tabTimerRef.current !== null) window.clearTimeout(tabTimerRef.current);
      if (tabRafRef.current !== null) cancelAnimationFrame(tabRafRef.current);
    };
  }, []);

  const myEvaluations = useMemo(
    () => evaluations.filter((e) => e.memberId === currentMember.id),
    [evaluations, currentMember.id]
  );

  const enrolledTraining = useMemo(
    () => trainingSessions.filter((s) => s.enrolled),
    [trainingSessions]
  );

  const tabCounts = useMemo(
    () => ({
      matches: matches.length,
      evaluations: myEvaluations.length,
    }),
    [matches.length, myEvaluations.length]
  );

  const tabContentMotionClass = reducedMotion
    ? ''
    : tabPhase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[100ms] ease-out'
      : tabPhase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[200ms] [transition-timing-function:var(--ease-out-expo)]';

  return (
    <div
      data-testid="combat-page"
      className="z-overview-apple-type max-w-[1120px] mx-auto space-y-7 sm:space-y-8 pb-10"
    >
      {/* Layer 1: Minimal Apple-inspired Header + Ladder / Rankings Pills */}
      <CombatHeader onNavigate={navigate} />

      {/* Layer 2: Competitive Identity Surface + Personal Statistic Capsules */}
      <CompetitiveIdentityAndStats member={currentMember} />

      {/* Layer 3: Continuous Interactive Rank Ladder (D -> X) */}
      <RankHierarchyExplorer
        currentRank={currentMember.combatRank}
        reducedMotion={reducedMotion}
      />

      {/* Layer 4: Floating Segmented Navigation + Stable Tab Content Origin */}
      <section aria-label="Combat details" className="space-y-6 pt-1">
        <CombatSegmentedCapsule
          activeTab={tab}
          onSelectTab={setTab}
          counts={tabCounts}
          reducedMotion={reducedMotion}
        />

        <div
          data-testid="combat-tab-content-origin"
          className={tabContentMotionClass}
        >
          {displayedTab === 'overview' && (
            <CombatHistorySection
              enrolledTraining={enrolledTraining}
              members={members}
              onNavigate={navigate}
            />
          )}

          {displayedTab === 'matches' && (
            <CombatMatchesSection
              matches={matches}
              members={members}
              reducedMotion={reducedMotion}
            />
          )}

          {displayedTab === 'evaluations' && (
            <CombatEvaluationsSection
              evaluations={myEvaluations}
              members={members}
              reducedMotion={reducedMotion}
            />
          )}
        </div>
      </section>
    </div>
  );
}
