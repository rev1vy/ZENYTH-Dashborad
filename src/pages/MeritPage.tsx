import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { MeritQuest } from '../types/zenyth';
import {
  getMissionCategoryCopy,
  MISSIONS_TABS,
  type MissionsMainTab,
} from '../lib/missions-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { MissionCard } from '../components/missions/MissionCard';
import { ContributionsSection } from '../components/missions/ContributionsSection';
import { ProofSubmissionSheet } from '../components/missions/ProofSubmissionSheet';
import { LeaveRequestSheet } from '../components/missions/LeaveRequestSheet';

export function MeritPage() {
  const {
    currentMember,
    members,
    meritQuests,
    meritSubmissions,
    evaluatedMissions,
    checkedInToday,
    memberXp,
    seasonXp,
    leaveRequests,
    reducedMotion,
    submitMeritProof,
    claimMissionReward,
    performDailyCheckIn,
    submitLeaveRequest,
    inspectMember,
    navigate,
  } = usePlatform();

  const [tab, setTab] = useState<MissionsMainTab>('daily');
  const [displayedTab, setDisplayedTab] = useState<MissionsMainTab>('daily');
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const [justClaimedIds, setJustClaimedIds] = useState<string[]>([]);
  const [activeProofQuest, setActiveProofQuest] = useState<MeritQuest | null>(null);
  const [leaveSheetOpen, setLeaveSheetOpen] = useState(false);

  const displayedTabRef = useRef<MissionsMainTab>('daily');
  const swapTimerRef = useRef<number | null>(null);
  const swapRafRef = useRef<number | null>(null);

  const memberSubmissions = useMemo(
    () => meritSubmissions.filter((s) => s.memberId === currentMember.id),
    [meritSubmissions, currentMember.id]
  );

  // Ref-tracked coordinated tab swap
  useEffect(() => {
    if (displayedTabRef.current === tab) return;

    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (swapRafRef.current !== null) {
      cancelAnimationFrame(swapRafRef.current);
      swapRafRef.current = null;
    }

    if (reducedMotion) {
      displayedTabRef.current = tab;
      setDisplayedTab(tab);
      setPhase('visible');
      return;
    }

    setPhase('exiting');
    swapTimerRef.current = window.setTimeout(() => {
      swapTimerRef.current = null;
      displayedTabRef.current = tab;
      setDisplayedTab(tab);
      setPhase('entering');
      swapRafRef.current = requestAnimationFrame(() => {
        swapRafRef.current = requestAnimationFrame(() => {
          swapRafRef.current = null;
          setPhase('visible');
        });
      });
    }, 85);
  }, [tab, reducedMotion]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (swapRafRef.current !== null) cancelAnimationFrame(swapRafRef.current);
    };
  }, []);

  const tabOptions = useMemo(
    () =>
      MISSIONS_TABS.map((t) => {
        if (t.key === 'contributions') {
          return { key: t.key, label: t.label, count: meritQuests.length };
        }
        const readyCount = evaluatedMissions.filter(
          (m) => m.category === t.key && m.state === 'Ready to claim'
        ).length;
        return {
          key: t.key,
          label: t.label,
          count: evaluatedMissions.filter((m) => m.category === t.key).length,
          accentDot: readyCount > 0,
        };
      }),
    [evaluatedMissions, meritQuests.length]
  );

  const visibleMissions = useMemo(() => {
    if (displayedTab === 'contributions') return [];
    return evaluatedMissions.filter((m) => m.category === displayedTab);
  }, [evaluatedMissions, displayedTab]);

  const categoryCopy = useMemo(
    () => getMissionCategoryCopy(visibleMissions),
    [visibleMissions]
  );

  const handleClaim = (missionId: string) => {
    claimMissionReward(missionId);
    setJustClaimedIds((prev) => (prev.includes(missionId) ? prev : [...prev, missionId]));
  };

  const listMotionClass = reducedMotion
    ? ''
    : phase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[85ms] ease-out'
      : phase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[190ms] [transition-timing-function:var(--ease-out-expo)]';

  return (
    <div
      data-testid="missions-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="missions-page-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            things to do.
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            surely we can be productive for once.
          </p>
        </div>

        <button
          type="button"
          data-testid="missions-checkin-btn"
          disabled={checkedInToday}
          onClick={performDailyCheckIn}
          className={`self-start sm:self-end h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium select-none whitespace-nowrap shrink-0 transition-transform duration-150 ${
            checkedInToday
              ? 'z-capsule text-[var(--z-text-muted)] cursor-default'
              : 'cursor-pointer active:scale-[0.97]'
          }`}
          style={
            checkedInToday
              ? undefined
              : {
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                  boxShadow:
                    '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                }
          }
        >
          <Check className="w-4 h-4" strokeWidth={2.1} aria-hidden="true" />
          <span>{checkedInToday ? 'checked in today' : 'daily check-in'}</span>
        </button>
      </header>

      {/* Layer 2: Strictly Separated Balances Strip (Merit · ZT · Permanent XP · Season XP) */}
      <section
        aria-label="Member progression balances"
        data-testid="missions-balances-bar"
        className="z-overview-surface rounded-[30px] px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-5"
      >
        <div>
          <p className="text-[12px] text-[var(--z-text-muted)]">merit</p>
          <p
            data-testid="missions-balance-merit"
            className="font-mono-tabular text-[22px] font-semibold tracking-[-0.025em] text-[var(--z-text)] mt-0.5"
          >
            {currentMember.meritBalance.toLocaleString()}
          </p>
        </div>

        <div>
          <p className="text-[12px] text-[var(--z-text-muted)]">zenyth tokens</p>
          <p
            data-testid="missions-balance-zt"
            className="font-mono-tabular text-[22px] font-semibold tracking-[-0.025em] text-[var(--z-text)] mt-0.5"
          >
            {(currentMember.tokenBalance ?? 0).toLocaleString()}{' '}
            <span className="text-[13px] font-normal text-[var(--z-text-muted)]">zt</span>
          </p>
        </div>

        <div>
          <p className="text-[12px] text-[var(--z-text-muted)]">permanent xp</p>
          <p
            data-testid="missions-balance-xp"
            className="font-mono-tabular text-[22px] font-semibold tracking-[-0.025em] text-[var(--z-text)] mt-0.5"
          >
            {memberXp.toLocaleString()}
          </p>
        </div>

        <div>
          <p className="text-[12px] text-[var(--z-text-muted)]">season xp</p>
          <p
            data-testid="missions-balance-sxp"
            className="font-mono-tabular text-[22px] font-semibold tracking-[-0.025em] text-[var(--z-text)] mt-0.5"
          >
            {seasonXp.toLocaleString()}
          </p>
        </div>
      </section>

      {/* Layer 3: Animated Segmented Capsule (daily · weekly · seasonal · contributions) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SlidingSegmentedCapsule
          ariaLabel="Mission categories"
          options={tabOptions}
          value={tab}
          onChange={setTab}
          reducedMotion={reducedMotion}
          testIdPrefix="missions-tab"
        />

        {displayedTab !== 'contributions' && categoryCopy.allCompleted && (
          <p
            data-testid="missions-all-done-copy"
            className="text-[13.5px] font-medium text-[var(--z-text-secondary)]"
          >
            alr go outside now.
          </p>
        )}
      </div>

      {/* Layer 4: Coordinated Content */}
      <section className={listMotionClass}>
        {displayedTab === 'contributions' ? (
          <ContributionsSection
            currentMember={currentMember}
            members={members}
            meritQuests={meritQuests}
            memberSubmissions={memberSubmissions}
            leaveRequests={leaveRequests}
            checkedInToday={checkedInToday}
            onOpenProofSheet={(quest) => setActiveProofQuest(quest)}
            onOpenLeaveSheet={() => setLeaveSheetOpen(true)}
            onCheckIn={performDailyCheckIn}
            onInspectMember={inspectMember}
          />
        ) : categoryCopy.isEmpty ? (
          <div
            data-testid="missions-empty-state"
            className="z-capsule rounded-[30px] px-6 py-12 text-center space-y-2"
          >
            <p className="text-[16px] font-semibold text-[var(--z-text)]">
              surprisingly, nothing to do.
            </p>
            <p className="text-[13.5px] text-[var(--z-text-muted)]">
              new objectives drop when the next cycle resets.
            </p>
          </div>
        ) : (
          <div
            data-testid="missions-grid"
            className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
          >
            {visibleMissions.map((mission) => (
              <MissionCard
                key={mission.id}
                mission={mission}
                justClaimed={justClaimedIds.includes(mission.id)}
                onClaim={handleClaim}
                onQuickAction={
                  mission.id === 'mis-d-checkin' && !checkedInToday
                    ? performDailyCheckIn
                    : mission.id === 'mis-s-veteran'
                      ? () => setTab('contributions')
                      : mission.id === 'mis-w-event'
                        ? () => navigate('events')
                        : undefined
                }
                quickActionLabel={
                  mission.id === 'mis-d-checkin' && !checkedInToday
                    ? 'check in'
                    : mission.id === 'mis-s-veteran'
                      ? 'open contributions'
                      : mission.id === 'mis-w-event'
                        ? 'open events'
                        : undefined
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Portal Sheets */}
      <ProofSubmissionSheet
        questTitle={activeProofQuest?.title ?? null}
        proofRequirement={activeProofQuest?.proofRequirement}
        reducedMotion={reducedMotion}
        onClose={() => setActiveProofQuest(null)}
        onSubmit={(questTitle, ref, notes) => {
          submitMeritProof(questTitle, ref, notes);
        }}
      />

      <LeaveRequestSheet
        open={leaveSheetOpen}
        reducedMotion={reducedMotion}
        onClose={() => setLeaveSheetOpen(false)}
        onSubmit={(start, end, reason) => {
          submitLeaveRequest(start, end, reason);
        }}
      />
    </div>
  );
}
