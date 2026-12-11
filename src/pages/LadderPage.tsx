import React, { useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import {
  evaluateDuelEligibility,
  findNextOpponent,
  type LadderDuelFormat,
  type LadderEntry,
} from '../lib/ladder-logic';
import { LadderHeader } from '../components/ladder/LadderHeader';
import { LadderPersonalMatchup } from '../components/ladder/LadderPersonalMatchup';
import { LadderActiveDuelsSection } from '../components/ladder/LadderActiveDuelsSection';
import { LadderRankExplorer } from '../components/ladder/LadderRankExplorer';
import { LadderDuelSheet } from '../components/ladder/LadderDuelSheet';

export function LadderPage() {
  const {
    currentMember,
    ladderStandings,
    ladderDuels,
    ladderPolicy,
    reducedMotion,
    initiateLadderDuel,
    respondToLadderDuel,
    recordLadderDuelOutcome,
    disputeLadderDuel,
    cancelLadderDuel,
    inspectMember,
    navigate,
  } = usePlatform();

  const [pendingOpponent, setPendingOpponent] = useState<LadderEntry | null>(null);
  const [duelFormat, setDuelFormat] = useState<LadderDuelFormat>('Best of 3');
  const [scheduledWindow, setScheduledWindow] = useState('');
  const [duelNote, setDuelNote] = useState('');

  const ownRankEntries = useMemo(
    () =>
      [...(ladderStandings[currentMember.combatRank] ?? [])].sort(
        (a, b) => a.position - b.position
      ),
    [ladderStandings, currentMember.combatRank]
  );

  const currentEntry = useMemo(
    () =>
      ownRankEntries.find(
        (e) =>
          e.memberId === currentMember.id ||
          e.displayName.toLowerCase() === currentMember.displayName.toLowerCase()
      ) ?? null,
    [ownRankEntries, currentMember.id, currentMember.displayName]
  );

  const nextOpponent = useMemo(() => {
    if (!currentEntry) return null;
    return findNextOpponent(ownRankEntries, currentEntry.id);
  }, [ownRankEntries, currentEntry]);

  const challengerBelow = useMemo(() => {
    if (!currentEntry) return null;
    return ownRankEntries.find((e) => e.position === currentEntry.position + 1) ?? null;
  }, [ownRankEntries, currentEntry]);

  const activeMatchupDuel = useMemo(() => {
    if (!currentEntry || !nextOpponent) return null;
    return (
      ladderDuels.find(
        (d) =>
          (d.status === 'Pending' || d.status === 'Scheduled' || d.status === 'Disputed') &&
          d.rank === currentMember.combatRank &&
          d.challengerId === currentEntry.id &&
          d.defenderId === nextOpponent.id
      ) ?? null
    );
  }, [ladderDuels, currentEntry, nextOpponent, currentMember.combatRank]);

  const matchupEligibility = useMemo(() => {
    if (!currentEntry || !nextOpponent) return null;
    return evaluateDuelEligibility({
      entries: ownRankEntries,
      challengerId: currentEntry.id,
      targetId: nextOpponent.id,
      activeDuels: ladderDuels,
      policy: ladderPolicy,
    });
  }, [ownRankEntries, currentEntry, nextOpponent, ladderDuels, ladderPolicy]);

  const openDuelConfirmation = (opponent: LadderEntry) => {
    setPendingOpponent(opponent);
    setDuelFormat('Best of 3');
    setScheduledWindow('');
    setDuelNote('');
  };

  const closeDuelConfirmation = () => {
    setPendingOpponent(null);
  };

  const handleConfirmDuel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingOpponent) return;
    initiateLadderDuel(
      pendingOpponent.id,
      duelFormat,
      scheduledWindow.trim() || undefined,
      duelNote.trim() || undefined
    );
    setPendingOpponent(null);
  };

  return (
    <div
      data-testid="ladder-page"
      className="z-overview-apple-type max-w-[1120px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Dynamic State-Aware Page Header */}
      <LadderHeader
        currentRank={currentMember.combatRank}
        currentPosition={currentEntry?.position ?? null}
        onNavigate={navigate}
      />

      {/* Layer 2: Personal Matchup Focal Feature Surface */}
      <LadderPersonalMatchup
        currentRank={currentMember.combatRank}
        currentEntry={currentEntry}
        nextOpponent={nextOpponent}
        challengerBelow={challengerBelow}
        eligibility={matchupEligibility}
        activeMatchupDuel={activeMatchupDuel}
        onInitiateDuel={openDuelConfirmation}
        onRecordDuelOutcome={recordLadderDuelOutcome}
        onDisputeDuel={disputeLadderDuel}
        onCancelDuel={cancelLadderDuel}
        onInspectMember={inspectMember}
        onNavigate={navigate}
      />

      {/* Layer 3: Incoming Defending Duels (only shown when active) */}
      <LadderActiveDuelsSection
        duels={ladderDuels}
        currentEntryId={currentEntry?.id ?? null}
        allEntries={ownRankEntries}
        reducedMotion={reducedMotion}
        onRespondToDuel={respondToLadderDuel}
        onRecordOutcome={recordLadderDuelOutcome}
        onDisputeDuel={disputeLadderDuel}
      />

      {/* Layer 4: Personal Ladder Surroundings & D -> X Rank Exploration */}
      <LadderRankExplorer
        currentRank={currentMember.combatRank}
        currentEntryId={currentEntry?.id ?? null}
        standings={ladderStandings}
        duels={ladderDuels}
        policy={ladderPolicy}
        reducedMotion={reducedMotion}
        onInitiateDuel={openDuelConfirmation}
        onInspectMember={inspectMember}
      />

      {/* Confirmation Sheet — always required before locking in a ladder duel */}
      <LadderDuelSheet
        open={Boolean(pendingOpponent)}
        challenger={currentEntry}
        opponent={pendingOpponent}
        format={duelFormat}
        scheduledWindow={scheduledWindow}
        note={duelNote}
        policy={ladderPolicy}
        reducedMotion={reducedMotion}
        onFormatChange={setDuelFormat}
        onScheduledWindowChange={setScheduledWindow}
        onNoteChange={setDuelNote}
        onClose={closeDuelConfirmation}
        onConfirm={handleConfirmDuel}
      />
    </div>
  );
}
