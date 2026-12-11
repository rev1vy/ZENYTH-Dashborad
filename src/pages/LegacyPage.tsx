import { useEffect, useRef, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import {
  DEMO_LEGEND_INDUCTEES,
  LEGACY_TABS,
  type LegacySectionTab,
} from '../lib/community-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { HallOfLegendsSection } from '../components/legacy/HallOfLegendsSection';
import { ChampionshipRecordsSection } from '../components/legacy/ChampionshipRecordsSection';
import { HistoryTimelineSection } from '../components/legacy/HistoryTimelineSection';

/**
 * Legacy Page — Permanent Editorial Archive of Zenyth.
 * Opens directly into Hall of Legends, with continuous sliding transitions to
 * Championship Records and Zenyth History.
 */
export function LegacyPage() {
  const { members, currentMember, reducedMotion, navigate } = usePlatform();

  const [activeTab, setActiveTab] = useState<LegacySectionTab>('legends');
  const [renderedTab, setRenderedTab] = useState<LegacySectionTab>('legends');
  const [panelVisible, setPanelVisible] = useState(true);
  const swapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
    };
  }, []);

  const handleTabChange = (next: LegacySectionTab) => {
    if (next === activeTab) return;
    setActiveTab(next);

    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }

    if (reducedMotion) {
      setRenderedTab(next);
      setPanelVisible(true);
      return;
    }

    setPanelVisible(false);
    swapTimerRef.current = window.setTimeout(() => {
      setRenderedTab(next);
      setPanelVisible(true);
      swapTimerRef.current = null;
    }, 125);
  };

  return (
    <div
      data-testid="legacy-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Ceremonial Editorial Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="legacy-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            some names stay.
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            this is the part that lasts.
          </p>
        </div>

        <span className="font-mono-tabular text-[12.5px] text-[var(--z-text-muted)] whitespace-nowrap self-start sm:self-end pb-1">
          zenyth archive · est. 2024
        </span>
      </header>

      {/* Layer 2: Continuous Sliding Segmented Navigation */}
      <div className="max-w-full overflow-x-auto pb-0.5">
        <SlidingSegmentedCapsule
          ariaLabel="Legacy archive sections"
          options={LEGACY_TABS}
          value={activeTab}
          onChange={handleTabChange}
          reducedMotion={reducedMotion}
          testIdPrefix="legacy"
        />
      </div>

      {/* Layer 3: Active Editorial Archive Panel */}
      <section
        className={`transition-all duration-200 ${
          panelVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1.5'
        }`}
      >
        {renderedTab === 'legends' && (
          <HallOfLegendsSection
            inductees={DEMO_LEGEND_INDUCTEES}
            reducedMotion={reducedMotion}
          />
        )}

        {renderedTab === 'championships' && (
          <ChampionshipRecordsSection
            members={members}
            currentMemberName={currentMember.displayName}
            reducedMotion={reducedMotion}
            onInspectMember={() => navigate('members')}
          />
        )}

        {renderedTab === 'history' && (
          <HistoryTimelineSection reducedMotion={reducedMotion} />
        )}
      </section>
    </div>
  );
}
