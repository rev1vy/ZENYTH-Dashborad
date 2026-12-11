import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { formatAcademyDate, type AcademyTab } from '../lib/academy-logic';
import { AcademyHeader } from '../components/academy/AcademyHeader';
import { AcademySegmentedCapsule } from '../components/academy/AcademySegmentedCapsule';
import { AcademySessionsSection } from '../components/academy/AcademySessionsSection';
import { AcademyTrainersSection } from '../components/academy/AcademyTrainersSection';
import { AcademyRequestsSection } from '../components/academy/AcademyRequestsSection';
import { AcademyResourcesSection } from '../components/academy/AcademyResourcesSection';
import { TrainingRequestSheet } from '../components/academy/TrainingRequestSheet';

export function AcademyPage() {
  const {
    currentMember,
    members,
    trainingSessions,
    trainers,
    trainingRequests,
    permissions,
    reducedMotion,
    toggleTrainingEnrollment,
    submitTrainingRequest,
    inspectMember,
  } = usePlatform();

  const [tab, setTab] = useState<AcademyTab>('sessions');
  const [displayedTab, setDisplayedTab] = useState<AcademyTab>('sessions');
  const [tabPhase, setTabPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');

  const displayedTabRef = useRef<AcademyTab>('sessions');
  const tabTimerRef = useRef<number | null>(null);
  const tabRafRef = useRef<number | null>(null);

  const [requestOpen, setRequestOpen] = useState(false);
  const [focusArea, setFocusArea] = useState('');
  const [preferredTrainer, setPreferredTrainer] = useState(
    trainers[0]?.name ?? 'Any available'
  );
  const [notes, setNotes] = useState('');
  const [reqError, setReqError] = useState<string | null>(null);

  // If trainer role preview turns off while viewing trainer-desk, return cleanly to sessions
  useEffect(() => {
    if (tab === 'trainer-desk' && !permissions.canManageAcademy) {
      setTab('sessions');
    }
  }, [tab, permissions.canManageAcademy]);

  // Ref-tracked coordinated tab swap on a stable content origin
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

  const tabCounts = useMemo(
    () => ({
      sessions: trainingSessions.length,
      trainers: trainers.length,
      requests: trainingRequests.length,
    }),
    [trainingSessions.length, trainers.length, trainingRequests.length]
  );

  const handleOpenRequestWithTrainer = (trainerName?: string) => {
    if (trainerName) setPreferredTrainer(trainerName);
    setReqError(null);
    setRequestOpen(true);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!focusArea.trim()) {
      setReqError('let us know what u want to work on first.');
      return;
    }
    try {
      setReqError(null);
      submitTrainingRequest(focusArea, preferredTrainer, notes);
      setFocusArea('');
      setNotes('');
      setRequestOpen(false);
      setTab('requests');
    } catch {
      setReqError("alr that's on us.");
    }
  };

  const tabContentMotionClass = reducedMotion
    ? ''
    : tabPhase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[100ms] ease-out'
      : tabPhase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[200ms] [transition-timing-function:var(--ease-out-expo)]';

  return (
    <div
      data-testid="academy-page"
      className="z-overview-apple-type max-w-[1120px] mx-auto space-y-7 sm:space-y-8 pb-10"
    >
      {/* Layer 1: Minimal Apple-inspired Header + Warm-Ivory Request Training Pill */}
      <AcademyHeader onOpenRequest={() => handleOpenRequestWithTrainer()} />

      {/* Layer 2: Floating Segmented Navigation Capsule */}
      <AcademySegmentedCapsule
        activeTab={tab}
        onSelectTab={setTab}
        counts={tabCounts}
        includeTrainerDesk={permissions.canManageAcademy}
        reducedMotion={reducedMotion}
      />

      {/* Layer 3: Stable Content Origin */}
      <div
        data-testid="academy-tab-content-origin"
        className={tabContentMotionClass}
      >
        {displayedTab === 'sessions' && (
          <AcademySessionsSection
            sessions={trainingSessions}
            trainers={trainers}
            members={members}
            currentRank={currentMember.combatRank}
            reducedMotion={reducedMotion}
            onToggleEnrollment={toggleTrainingEnrollment}
          />
        )}

        {displayedTab === 'trainers' && (
          <AcademyTrainersSection
            trainers={trainers}
            sessions={trainingSessions}
            members={members}
            reducedMotion={reducedMotion}
            onRequestWithTrainer={(name) => handleOpenRequestWithTrainer(name)}
            onInspectMember={(memberId) => inspectMember(memberId)}
          />
        )}

        {displayedTab === 'requests' && (
          <AcademyRequestsSection
            requests={trainingRequests}
            trainers={trainers}
            members={members}
            onOpenRequest={() => handleOpenRequestWithTrainer()}
          />
        )}

        {displayedTab === 'resources' && (
          <AcademyResourcesSection reducedMotion={reducedMotion} />
        )}

        {/* Preserved role-gated Trainer Desk when previewed as Academy Trainer */}
        {displayedTab === 'trainer-desk' && permissions.canManageAcademy && (
          <section
            data-testid="academy-trainer-desk"
            className="z-overview-surface rounded-[32px] p-6 sm:p-7 space-y-5"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text)]">
                <GraduationCap className="w-4.5 h-4.5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
                  trainer operations queue
                </h2>
                <p className="text-[13px] text-[var(--z-text-muted)]">
                  review incoming coaching requests and attendance once connected.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {trainingRequests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-[22px] z-capsule-well px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13.5px]"
                >
                  <div>
                    <p className="font-semibold text-[var(--z-text)]">
                      {r.memberName} — {r.focusArea}
                    </p>
                    <p className="text-[12.5px] text-[var(--z-text-muted)] mt-0.5">
                      requested: {r.preferredTrainer} · {formatAcademyDate(r.submittedAt)}
                    </p>
                  </div>
                  <span className="inline-flex items-center h-7 px-3 rounded-full z-capsule text-[12px] font-medium text-[var(--z-text-secondary)]">
                    {r.status.toLowerCase()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Rounded Floating Training Request Sheet */}
      <TrainingRequestSheet
        open={requestOpen}
        trainers={trainers}
        focusArea={focusArea}
        preferredTrainer={preferredTrainer}
        notes={notes}
        error={reqError}
        reducedMotion={reducedMotion}
        onFocusAreaChange={setFocusArea}
        onPreferredTrainerChange={setPreferredTrainer}
        onNotesChange={setNotes}
        onClose={() => setRequestOpen(false)}
        onSubmit={handleRequestSubmit}
      />
    </div>
  );
}
