import type { CombatRank, RewardRecord } from '../types/zenyth';
import { RANK_ORDER } from './zenyth-logic';

export type CosmeticCategory = 'frames' | 'titles' | 'themes' | 'effects';
export type ShopCategoryFilter = 'all' | CosmeticCategory;

export interface CosmeticCatalogItem {
  id: string;
  name: string;
  category: CosmeticCategory;
  /** Exact Zenyth Token price (configured via backend in production; demo fixture here) */
  price: number;
  summary: string;
  /** Equippable value synced with member profile appearance */
  value: string;
  /** Visual token key consumed by CSS/SVG demonstration renderer */
  styleKey: string;
  /** Optional temporary duration label (undefined = permanent ownership) */
  durationLabel?: string;
  /** Optional minimum combat rank required to redeem */
  requiredRank?: CombatRank;
  /** True when item is demo-only frontend visual representation */
  isDemoCosmetic: boolean;
}

export interface OwnedCosmeticRecord {
  itemId: string;
  acquiredAt: string;
  source: 'Shop' | 'Battle Pass' | 'Achievement';
  expiresAt?: string;
  expired?: boolean;
}

export interface TokenTransaction {
  id: string;
  referenceId: string;
  direction: 'earned' | 'spent';
  source: 'Daily Check-In' | 'Mission' | 'Battle Pass' | 'Shop Redemption' | 'Streak Milestone';
  description: string;
  amount: number;
  dateIso: string;
  timeLabel: string;
  status: 'Confirmed';
  associatedItem?: string;
}

export type WalletFilterTab = 'all' | 'earned' | 'spent';
export type RewardFilterTab = 'all' | 'pending' | 'approved' | 'paid';

export interface RedemptionEvaluation {
  ok: boolean;
  code:
    | 'eligible'
    | 'not-found'
    | 'already-owned'
    | 'insufficient-balance'
    | 'requirement-unmet'
    | 'duplicate-request';
  message: string;
  price: number;
  currentBalance: number;
  remainingBalance: number;
}

export interface EquipEvaluation {
  ok: boolean;
  code: 'eligible' | 'not-found' | 'not-owned' | 'expired';
  message: string;
}

export const SHOP_CATEGORY_TABS: Array<{ key: ShopCategoryFilter; label: string }> = [
  { key: 'all', label: 'all' },
  { key: 'frames', label: 'frames' },
  { key: 'titles', label: 'titles' },
  { key: 'themes', label: 'themes' },
  { key: 'effects', label: 'effects' },
];

export const WALLET_FILTER_TABS: Array<{ key: WalletFilterTab; label: string }> = [
  { key: 'all', label: 'all' },
  { key: 'earned', label: 'earned' },
  { key: 'spent', label: 'spent' },
];

export const REWARD_FILTER_TABS: Array<{ key: RewardFilterTab; label: string }> = [
  { key: 'all', label: 'all' },
  { key: 'pending', label: 'pending' },
  { key: 'approved', label: 'approved' },
  { key: 'paid', label: 'paid' },
];

/**
 * Configurable cosmetic catalog (frontend demonstration fixtures).
 * Production prices, stock, and ownership rules are authoritative server-side.
 */
export const DEMO_COSMETIC_CATALOG: CosmeticCatalogItem[] = [
  // Frames
  {
    id: 'cos-frame-obsidian-halo',
    name: 'obsidian halo',
    category: 'frames',
    price: 450,
    summary: 'Dual hairline charcoal ring with a crisp warm-ivory rim around your avatar.',
    value: 'frame-obsidian-halo',
    styleKey: 'obsidian-halo',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-frame-porcelain-arc',
    name: 'porcelain arc',
    category: 'frames',
    price: 680,
    summary: 'Soft warm-ivory orbital bezel balanced for both dark and light surfaces.',
    value: 'frame-porcelain-arc',
    styleKey: 'porcelain-arc',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-frame-apex-caliper',
    name: 'apex caliper',
    category: 'frames',
    price: 1100,
    summary: 'Precision four-notch circular compass frame for verified upper-tier contenders.',
    value: 'frame-apex-caliper',
    styleKey: 'apex-caliper',
    requiredRank: 'A',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-frame-monolith-veil',
    name: 'monolith veil',
    category: 'frames',
    price: 320,
    summary: 'Matte chamfered graphite border active for a single 30-day cycle.',
    value: 'frame-monolith-veil',
    styleKey: 'monolith-veil',
    durationLabel: '30 days',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-frame-solstice-rim',
    name: 'solstice rim',
    category: 'frames',
    price: 3200,
    summary: 'Sculpted architectural halo reserved for long-term Zenyth Token savers.',
    value: 'frame-solstice-rim',
    styleKey: 'solstice-rim',
    isDemoCosmetic: true,
  },

  // Titles
  {
    id: 'cos-title-quietly-ranked',
    name: 'quietly ranked',
    category: 'titles',
    price: 300,
    summary: 'Understated profile title for members climbing without announcing it.',
    value: 'quietly ranked',
    styleKey: 'title-minimal',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-title-still-warming-up',
    name: 'still warming up',
    category: 'titles',
    price: 250,
    summary: 'Plausible deniability displayed neatly under your handle.',
    value: 'still warming up',
    styleKey: 'title-minimal',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-title-not-trying-yet',
    name: 'not trying yet',
    category: 'titles',
    price: 380,
    summary: 'Equippable lowercase profile title for casual ladder runs.',
    value: 'not trying yet',
    styleKey: 'title-minimal',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-title-overdressed',
    name: 'overdressed',
    category: 'titles',
    price: 520,
    summary: 'For people who spend more time in Inventory than the Arena.',
    value: 'overdressed',
    styleKey: 'title-minimal',
    isDemoCosmetic: true,
  },

  // Themes (Profile backgrounds & credential themes)
  {
    id: 'cos-theme-brushed-graphite',
    name: 'brushed graphite',
    category: 'themes',
    price: 550,
    summary: 'Soft architectural graphite gradient wash for your Zenyth profile card.',
    value: 'theme-brushed-graphite',
    styleKey: 'brushed-graphite',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-theme-warm-alabaster',
    name: 'warm alabaster',
    category: 'themes',
    price: 740,
    summary: 'Luminous diffused warm-ivory atmosphere tuned for crisp contrast.',
    value: 'theme-warm-alabaster',
    styleKey: 'warm-alabaster',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-theme-midnight-horizon',
    name: 'midnight horizon',
    category: 'themes',
    price: 890,
    summary: 'Deep studio split-tone obsidian horizon for your member identity surface.',
    value: 'theme-midnight-horizon',
    styleKey: 'midnight-horizon',
    isDemoCosmetic: true,
  },

  // Effects
  {
    id: 'cos-effect-soft-refraction',
    name: 'soft refraction',
    category: 'effects',
    price: 620,
    summary: 'Subtle diagonal glass light sweep across your member profile surface.',
    value: 'effect-soft-refraction',
    styleKey: 'soft-refraction',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-effect-matte-grain',
    name: 'matte studio grain',
    category: 'effects',
    price: 480,
    summary: 'Restrained tactile micro-grain finish inspired by machined aluminum.',
    value: 'effect-matte-grain',
    styleKey: 'matte-grain',
    isDemoCosmetic: true,
  },
  {
    id: 'cos-effect-rim-luminance',
    name: 'rim luminance',
    category: 'effects',
    price: 840,
    summary: 'Delicate top-edge warm-ivory specular highlight on your profile card.',
    value: 'effect-rim-luminance',
    styleKey: 'rim-luminance',
    isDemoCosmetic: true,
  },
];

export const INITIAL_OWNED_COSMETICS: OwnedCosmeticRecord[] = [
  {
    itemId: 'cos-title-quietly-ranked',
    acquiredAt: '2026-12-04',
    source: 'Battle Pass',
  },
  {
    itemId: 'cos-title-still-warming-up',
    acquiredAt: '2026-11-28',
    source: 'Battle Pass',
  },
  {
    itemId: 'cos-theme-brushed-graphite',
    acquiredAt: '2026-12-06',
    source: 'Shop',
  },
];

export const INITIAL_TOKEN_TRANSACTIONS: TokenTransaction[] = [
  {
    id: 'txn-001',
    referenceId: 'ZT-2026-1209-441',
    direction: 'earned',
    source: 'Daily Check-In',
    description: 'Daily check-in · day 4 streak',
    amount: 110,
    dateIso: '2026-12-09',
    timeLabel: '19:14 UTC',
    status: 'Confirmed',
    associatedItem: 'Day 4 Daily Cycle',
  },
  {
    id: 'txn-002',
    referenceId: 'ZT-2026-1208-389',
    direction: 'earned',
    source: 'Mission',
    description: 'Mission claimed · academy warm-up drill',
    amount: 80,
    dateIso: '2026-12-08',
    timeLabel: '21:05 UTC',
    status: 'Confirmed',
    associatedItem: 'Academy Warm-Up Drill',
  },
  {
    id: 'txn-003',
    referenceId: 'ZT-2026-1208-212',
    direction: 'earned',
    source: 'Daily Check-In',
    description: 'Daily check-in · day 3 streak',
    amount: 100,
    dateIso: '2026-12-08',
    timeLabel: '16:42 UTC',
    status: 'Confirmed',
    associatedItem: 'Day 3 Daily Cycle',
  },
  {
    id: 'txn-004',
    referenceId: 'ZT-2026-1206-118',
    direction: 'spent',
    source: 'Shop Redemption',
    description: 'Redeemed brushed graphite theme',
    amount: 550,
    dateIso: '2026-12-06',
    timeLabel: '22:30 UTC',
    status: 'Confirmed',
    associatedItem: 'brushed graphite (theme)',
  },
  {
    id: 'txn-005',
    referenceId: 'ZT-2026-1205-094',
    direction: 'earned',
    source: 'Battle Pass',
    description: 'Battle pass · tier 3 token stipend',
    amount: 120,
    dateIso: '2026-12-05',
    timeLabel: '18:10 UTC',
    status: 'Confirmed',
    associatedItem: 'Season 01 · Tier 3',
  },
];

export function filterShopCatalog(
  catalog: CosmeticCatalogItem[],
  category: ShopCategoryFilter
): CosmeticCatalogItem[] {
  if (category === 'all') return catalog;
  return catalog.filter((item) => item.category === category);
}

export function meetsRankRequirement(
  memberRank: CombatRank,
  requiredRank?: CombatRank
): boolean {
  if (!requiredRank) return true;
  return RANK_ORDER.indexOf(memberRank) >= RANK_ORDER.indexOf(requiredRank);
}

export function evaluateRedemption(params: {
  item: CosmeticCatalogItem | undefined;
  currentBalance: number;
  ownedRecords: OwnedCosmeticRecord[];
  memberRank: CombatRank;
  inFlightKeys?: Set<string>;
  idempotencyKey?: string;
}): RedemptionEvaluation {
  const { item, currentBalance, ownedRecords, memberRank, inFlightKeys, idempotencyKey } =
    params;

  if (!item) {
    return {
      ok: false,
      code: 'not-found',
      message: "alr that's on us.",
      price: 0,
      currentBalance,
      remainingBalance: currentBalance,
    };
  }

  if (idempotencyKey && inFlightKeys?.has(idempotencyKey)) {
    return {
      ok: false,
      code: 'duplicate-request',
      message: 'hold on, still processing that.',
      price: item.price,
      currentBalance,
      remainingBalance: currentBalance,
    };
  }

  const activeOwned = ownedRecords.find((r) => r.itemId === item.id && !r.expired);
  if (activeOwned) {
    return {
      ok: false,
      code: 'already-owned',
      message: 'u already have this btw.',
      price: item.price,
      currentBalance,
      remainingBalance: currentBalance,
    };
  }

  if (!meetsRankRequirement(memberRank, item.requiredRank)) {
    return {
      ok: false,
      code: 'requirement-unmet',
      message: `requires verified rank ${item.requiredRank} or higher.`,
      price: item.price,
      currentBalance,
      remainingBalance: currentBalance,
    };
  }

  if (currentBalance < item.price) {
    return {
      ok: false,
      code: 'insufficient-balance',
      message: 'a little out of budget rn.',
      price: item.price,
      currentBalance,
      remainingBalance: currentBalance - item.price,
    };
  }

  return {
    ok: true,
    code: 'eligible',
    message: 'this would look good on u actually.',
    price: item.price,
    currentBalance,
    remainingBalance: currentBalance - item.price,
  };
}

export function evaluateEquipEligibility(params: {
  itemId: string;
  catalog: CosmeticCatalogItem[];
  ownedRecords: OwnedCosmeticRecord[];
}): EquipEvaluation {
  const { itemId, catalog, ownedRecords } = params;
  const item = catalog.find((c) => c.id === itemId);
  if (!item) {
    return { ok: false, code: 'not-found', message: "alr that's on us." };
  }
  const owned = ownedRecords.find((r) => r.itemId === itemId);
  if (!owned) {
    return { ok: false, code: 'not-owned', message: 'redeem this in shop first.' };
  }
  if (owned.expired) {
    return { ok: false, code: 'expired', message: 'it was nice while it lasted.' };
  }
  return { ok: true, code: 'eligible', message: 'looking good actually.' };
}

export function filterTransactions(
  transactions: TokenTransaction[],
  filter: WalletFilterTab
): TokenTransaction[] {
  if (filter === 'all') return transactions;
  return transactions.filter((t) => t.direction === filter);
}

export function groupTransactionsByDate(
  transactions: TokenTransaction[]
): Array<{ dateIso: string; dateLabel: string; items: TokenTransaction[] }> {
  const groups = new Map<string, TokenTransaction[]>();
  for (const txn of transactions) {
    const list = groups.get(txn.dateIso) ?? [];
    list.push(txn);
    groups.set(txn.dateIso, list);
  }
  return Array.from(groups.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([dateIso, items]) => ({
      dateIso,
      dateLabel: formatEconomyDate(dateIso),
      items,
    }));
}

export function formatEconomyDate(isoDate?: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate.toLowerCase();
  const months = [
    'jan',
    'feb',
    'mar',
    'apr',
    'may',
    'jun',
    'jul',
    'aug',
    'sep',
    'oct',
    'nov',
    'dec',
  ];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const year = parts[0];
  if (monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) return isoDate.toLowerCase();
  return `${months[monthIdx]} ${day}, ${year}`;
}

export function filterRewardsByTab(
  rewards: RewardRecord[],
  filter: RewardFilterTab
): RewardRecord[] {
  if (filter === 'all') return rewards;
  const statusMap: Record<Exclude<RewardFilterTab, 'all'>, RewardRecord['status']> = {
    pending: 'Pending',
    approved: 'Approved',
    paid: 'Paid',
  };
  return rewards.filter((r) => r.status === statusMap[filter]);
}

export function getRewardStatusCopy(status: RewardRecord['status']): string {
  switch (status) {
    case 'Approved':
      return 'well, that worked out.';
    case 'Paid':
      return 'would u look at that.';
    case 'Pending':
      return 'now we wait.';
  }
}

export function getRewardPayoutGuidance(record: RewardRecord): string {
  if (record.status === 'Paid') {
    return `Disbursement confirmed and logged${record.paidAt ? ` on ${formatEconomyDate(record.paidAt)}` : ''}. Keep reference ${record.referenceCode} for your records.`;
  }
  if (record.status === 'Approved') {
    return 'Allocation verified by Zenyth staff and queued for scheduled Roblox group payout. Ensure your linked Roblox account remains in the official Zenyth group.';
  }
  return 'Awaiting event coordinator or officer verification. Pending allocations are not confirmed until reviewed and approved by authorized staff.';
}

export function formatCosmeticCategoryLabel(category: CosmeticCategory): string {
  switch (category) {
    case 'frames':
      return 'avatar frame';
    case 'titles':
      return 'profile title';
    case 'themes':
      return 'profile theme';
    case 'effects':
      return 'profile effect';
  }
}
