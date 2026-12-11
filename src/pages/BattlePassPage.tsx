import { useMemo, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { useSharedTransition } from '../context/SharedTransitionContext';
import { ZenythTokenIcon } from '../components/navigation/NavIcons';
import {
  BATTLE_PASS_SEASON,
  BATTLE_PASS_TIERS,
  computeSeasonProgress,
  evaluateTrackTileState,
  findClaimableRewards,
  type BattlePassRewardItem,
} from '../lib/battle-pass-logic';
import { SeasonOverviewSurface } from '../components/battlepass/SeasonOverviewSurface';
import { RewardTrackCarousel } from '../components/battlepass/RewardTrackCarousel';
import { RewardInspectionPanel } from '../components/battlepass/RewardInspectionPanel';

export function BattlePassPage() {
  const {
    currentMember,
    seasonXp,
    battlePassClaimedFreeTiers,
    battlePassClaimedPremiumTiers,
    battlePassPremiumUnlocked,
    ownedCosmetics,
    equippedFrame,
    equippedBackground,
    equippedEffect,
    reducedMotion,
    claimBattlePassReward,
    equipCosmeticItem,
    navigate,
  } = usePlatform();
  const { startSharedTransition } = useSharedTransition();

  const progress = useMemo(
    () => computeSeasonProgress(seasonXp, BATTLE_PASS_SEASON),
    [seasonXp]
  );

  const claimableRewards = useMemo(
    () =>
      findClaimableRewards({
        tiers: BATTLE_PASS_TIERS,
        currentTier: progress.currentTier,
        claimedFreeTiers: battlePassClaimedFreeTiers,
        claimedPremiumTiers: battlePassClaimedPremiumTiers,
        premiumUnlocked: battlePassPremiumUnlocked,
      }),
    [
      progress.currentTier,
      battlePassClaimedFreeTiers,
      battlePassClaimedPremiumTiers,
      battlePassPremiumUnlocked,
    ]
  );

  const defaultSelected = useMemo(() => {
    if (claimableRewards.length > 0) return claimableRewards[0];
    const currentTierObj = BATTLE_PASS_TIERS[progress.currentTier - 1] ?? BATTLE_PASS_TIERS[0];
    return currentTierObj.free;
  }, []);

  const [selectedReward, setSelectedReward] = useState<BattlePassRewardItem>(defaultSelected);
  const [scrollTargetTier, setScrollTargetTier] = useState<number | null>(null);

  const selectedTileState = useMemo(
    () =>
      evaluateTrackTileState({
        tier: selectedReward.tier,
        track: selectedReward.track,
        currentTier: progress.currentTier,
        claimedFreeTiers: battlePassClaimedFreeTiers,
        claimedPremiumTiers: battlePassClaimedPremiumTiers,
        premiumUnlocked: battlePassPremiumUnlocked,
      }),
    [
      selectedReward.tier,
      selectedReward.track,
      progress.currentTier,
      battlePassClaimedFreeTiers,
      battlePassClaimedPremiumTiers,
      battlePassPremiumUnlocked,
    ]
  );

  const handleJumpToClaimable = () => {
    if (claimableRewards.length === 0) return;
    const first = claimableRewards[0];
    setSelectedReward(first);
    setScrollTargetTier(first.tier);
  };

  const handleJumpToCurrentTier = () => {
    const currentTierObj = BATTLE_PASS_TIERS[progress.currentTier - 1];
    if (currentTierObj) {
      setSelectedReward(currentTierObj.free);
    }
    setScrollTargetTier(progress.currentTier);
  };

  return (
    <div
      data-testid="battle-pass-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="bp-page-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            the seasonal grind.
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            there goes whatever free time u had.
          </p>
        </div>

        <button
          type="button"
          data-testid="bp-wallet-pill"
          data-shared-id="economy-balance-zt"
          onClick={() =>
            startSharedTransition({
              toRoute: 'vault',
              keys: ['economy-balance-zt'],
            })
          }
          className="z-capsule z-capsule-interactive self-start sm:self-end h-11 px-4 rounded-full inline-flex items-center gap-2.5 text-[13.5px] font-medium text-[var(--z-text)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span
            className="w-6 h-6 rounded-full inline-flex items-center justify-center"
            style={{ backgroundColor: 'var(--z-capsule-well)' }}
          >
            <ZenythTokenIcon className="w-3.5 h-3.5 text-[var(--z-text)]" />
          </span>
          <span className="font-mono-tabular">
            {(currentMember.tokenBalance ?? 0).toLocaleString()} zt
          </span>
        </button>
      </header>

      {/* Layer 2: Season Overview Surface */}
      <SeasonOverviewSurface
        season={BATTLE_PASS_SEASON}
        progress={progress}
        claimableCount={claimableRewards.length}
        onJumpToClaimable={handleJumpToClaimable}
        onOpenMissions={() => navigate('merit')}
      />

      {/* Layer 3: Signature Horizontal Reward Track */}
      <RewardTrackCarousel
        tiers={BATTLE_PASS_TIERS}
        progress={progress}
        claimedFreeTiers={battlePassClaimedFreeTiers}
        claimedPremiumTiers={battlePassClaimedPremiumTiers}
        premiumUnlocked={battlePassPremiumUnlocked}
        selectedId={selectedReward.id}
        scrollTargetTier={scrollTargetTier}
        reducedMotion={reducedMotion}
        onSelectReward={(item) => setSelectedReward(item)}
        onJumpToCurrentTier={handleJumpToCurrentTier}
        onScrollHandled={() => setScrollTargetTier(null)}
      />

      {/* Layer 4: Contextual Reward Inspection Panel */}
      <RewardInspectionPanel
        reward={selectedReward}
        tileState={selectedTileState}
        currentMember={currentMember}
        currentTier={progress.currentTier}
        ownedCosmetics={ownedCosmetics}
        equippedFrame={equippedFrame}
        equippedBackground={equippedBackground}
        equippedEffect={equippedEffect}
        onClaim={claimBattlePassReward}
        onEquip={(item) => {
          if (item.cosmeticValue) {
            equipCosmeticItem(item.kind, item.cosmeticValue, item.name);
          }
        }}
      />

      {/* Quiet Policy Note: Cosmetic Only & Separate Progression */}
      <p className="text-[12.5px] text-[var(--z-text-muted)] px-1 leading-relaxed">
        season xp advances this track independently of combat rank, permanent xp, merit, and robux payouts. all battle pass rewards are purely cosmetic or internal zenyth tokens — no gameplay advantages.
      </p>
    </div>
  );
}
