import type { BattlePassTrack } from '../../lib/battle-pass-logic';
import type { DailyClaimRecord } from '../../lib/daily-rewards-service';
import type {
  CosmeticCatalogItem,
  CosmeticCategory,
  OwnedCosmeticRecord,
  TokenTransaction,
} from '../../lib/economy-logic';
import type { AchievementItem, RewardRecord } from '../../types/zenyth';

/**
 * Economy & Progression Service DTOs.
 *
 * Owner: Stupid (Economy & Rewards)
 *
 * Enforces Zenyth's strict multi-ledger separation:
 * - Zenyth Tokens (ZT) — internal shop/wallet currency
 * - Permanent XP & Member Levels — lifetime account progression
 * - Seasonal XP — Battle Pass track progression (resets each season)
 * - Merit Points — owned by Ryujin (Mayank), read-only reference here
 * - External Competitive Rewards (Robux / Payouts) — strictly separate from ZT
 */

export interface EconomyProfileSnapshot {
  memberId: string;
  /** Zenyth Tokens (ZT) balance */
  tokenBalance: number;
  /** Lifetime Permanent XP */
  memberLevel: number;
  memberXp: number;
  memberXpTarget: number;
  /** Current Season Battle Pass XP */
  seasonXp: number;
  battlePassPremiumUnlocked: boolean;
  battlePassClaimedFreeTiers: number[];
  battlePassClaimedPremiumTiers: number[];
  /** Daily Rewards & Streaks */
  checkedInToday: boolean;
  dailyStreak: number;
  dailyBestStreak: number;
  claimedMilestoneDays: number[];
  dailyClaimHistory: DailyClaimRecord[];
  /** Missions & Achievements */
  claimedMissionIds: string[];
  achievements: AchievementItem[];
  /** Shop, Wallet & Inventory */
  tokenTransactions: TokenTransaction[];
  ownedCosmetics: OwnedCosmeticRecord[];
  equippedFrame: string | null;
  equippedBackground: string | null;
  equippedEffect: string | null;
  selectedTitle: string | null;
}

export interface DailyClaimResult {
  ok: boolean;
  alreadyClaimed?: boolean;
  tokensAwarded: number;
  xpAwarded: number;
  newTokenBalance: number;
  newStreak: number;
  bestStreak: number;
  claimRecord?: DailyClaimRecord;
  message?: string;
}

export interface StreakMilestoneClaimResult {
  ok: boolean;
  requiredDays: number;
  tokensAwarded: number;
  xpAwarded: number;
  newTokenBalance: number;
  message?: string;
}

export interface MissionClaimResult {
  ok: boolean;
  missionId: string;
  tokensAwarded: number;
  xpAwarded: number;
  seasonXpAwarded: number;
  newTokenBalance: number;
  message?: string;
}

export interface BattlePassClaimResult {
  ok: boolean;
  tier: number;
  track: BattlePassTrack;
  tokensAwarded: number;
  xpAwarded: number;
  unlockedCosmeticId?: string | null;
  newTokenBalance: number;
  message?: string;
}

export interface ShopRedeemResult {
  ok: boolean;
  itemId: string;
  tokensSpent: number;
  newTokenBalance: number;
  ownedRecord?: OwnedCosmeticRecord;
  transaction?: TokenTransaction;
  message?: string;
}

export interface CosmeticLoadoutUpdate {
  equippedFrame?: string | null;
  equippedBackground?: string | null;
  equippedEffect?: string | null;
  selectedTitle?: string | null;
}

export interface EconomyCatalogResponse {
  items: CosmeticCatalogItem[];
}

export interface RewardsLedgerResponse {
  records: RewardRecord[];
}
