import type { EconomyProfileSnapshot } from './types';

function clampNonNegative(n: unknown, fallback = 0): number {
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

function uniqueSortedNumbers(values: unknown): number[] {
  if (!Array.isArray(values)) return [];
  const nums = values
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0)
    .map((v) => Math.round(v));
  return Array.from(new Set(nums)).sort((a, b) => a - b);
}

function uniqueStrings(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return Array.from(
    new Set(values.filter((v): v is string => typeof v === 'string' && v.trim().length > 0))
  );
}

/**
 * Pure normalizer guaranteeing server economy snapshots never introduce NaN,
 * negative balances, or duplicate claimed tiers/missions into React state.
 */
export function normalizeEconomySnapshot(
  raw: Partial<EconomyProfileSnapshot>,
  fallback: EconomyProfileSnapshot
): EconomyProfileSnapshot {
  const dailyStreak = clampNonNegative(raw.dailyStreak, fallback.dailyStreak);
  const dailyBestStreak = Math.max(
    dailyStreak,
    clampNonNegative(raw.dailyBestStreak, fallback.dailyBestStreak)
  );
  const memberXpTarget = Math.max(100, clampNonNegative(raw.memberXpTarget, fallback.memberXpTarget));

  return {
    memberId: typeof raw.memberId === 'string' && raw.memberId ? raw.memberId : fallback.memberId,
    tokenBalance: clampNonNegative(raw.tokenBalance, fallback.tokenBalance),
    memberLevel: Math.max(1, clampNonNegative(raw.memberLevel, fallback.memberLevel)),
    memberXp: clampNonNegative(raw.memberXp, fallback.memberXp),
    memberXpTarget,
    seasonXp: clampNonNegative(raw.seasonXp, fallback.seasonXp),
    battlePassPremiumUnlocked:
      typeof raw.battlePassPremiumUnlocked === 'boolean'
        ? raw.battlePassPremiumUnlocked
        : fallback.battlePassPremiumUnlocked,
    battlePassClaimedFreeTiers:
      raw.battlePassClaimedFreeTiers !== undefined
        ? uniqueSortedNumbers(raw.battlePassClaimedFreeTiers)
        : fallback.battlePassClaimedFreeTiers,
    battlePassClaimedPremiumTiers:
      raw.battlePassClaimedPremiumTiers !== undefined
        ? uniqueSortedNumbers(raw.battlePassClaimedPremiumTiers)
        : fallback.battlePassClaimedPremiumTiers,
    checkedInToday:
      typeof raw.checkedInToday === 'boolean' ? raw.checkedInToday : fallback.checkedInToday,
    dailyStreak,
    dailyBestStreak,
    claimedMilestoneDays:
      raw.claimedMilestoneDays !== undefined
        ? uniqueSortedNumbers(raw.claimedMilestoneDays)
        : fallback.claimedMilestoneDays,
    dailyClaimHistory: Array.isArray(raw.dailyClaimHistory)
      ? raw.dailyClaimHistory
      : fallback.dailyClaimHistory,
    claimedMissionIds:
      raw.claimedMissionIds !== undefined
        ? uniqueStrings(raw.claimedMissionIds)
        : fallback.claimedMissionIds,
    achievements: Array.isArray(raw.achievements) ? raw.achievements : fallback.achievements,
    tokenTransactions: Array.isArray(raw.tokenTransactions)
      ? raw.tokenTransactions
      : fallback.tokenTransactions,
    ownedCosmetics: Array.isArray(raw.ownedCosmetics)
      ? raw.ownedCosmetics
      : fallback.ownedCosmetics,
    equippedFrame:
      raw.equippedFrame !== undefined ? raw.equippedFrame : fallback.equippedFrame,
    equippedBackground:
      raw.equippedBackground !== undefined ? raw.equippedBackground : fallback.equippedBackground,
    equippedEffect:
      raw.equippedEffect !== undefined ? raw.equippedEffect : fallback.equippedEffect,
    selectedTitle:
      raw.selectedTitle !== undefined ? raw.selectedTitle : fallback.selectedTitle,
  };
}
