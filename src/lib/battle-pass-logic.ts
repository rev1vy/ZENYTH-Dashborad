export type BattlePassTrack = 'free' | 'premium';

export type BattlePassRewardKind = 'zt' | 'title' | 'frame' | 'background' | 'effect';

export type BattlePassTileState = 'claimed' | 'ready' | 'locked' | 'premium-preview';

export interface BattlePassRewardItem {
  id: string;
  tier: number;
  track: BattlePassTrack;
  kind: BattlePassRewardKind;
  name: string;
  subtitle: string;
  description: string;
  ztAmount?: number;
  cosmeticValue?: string;
  previewAccent?: string;
}

export interface BattlePassTier {
  tier: number;
  requiredSeasonXp: number;
  free: BattlePassRewardItem;
  premium: BattlePassRewardItem;
}

export interface BattlePassSeasonConfig {
  id: string;
  seasonNumber: number;
  name: string;
  cycleLabel: string;
  scheduleNote: string;
  xpPerTier: number;
  totalTiers: number;
  isDemoPreview: boolean;
}

export interface SeasonProgressSummary {
  currentTier: number;
  totalTiers: number;
  totalSeasonXp: number;
  xpIntoCurrentTier: number;
  xpPerTier: number;
  xpToNextTier: number;
  tierProgressPercent: number;
  overallProgressPercent: number;
  isMaxTier: boolean;
}

export const BATTLE_PASS_SEASON: BattlePassSeasonConfig = {
  id: 'season-01-winter-demo',
  seasonNumber: 1,
  name: 'winter cycle',
  cycleLabel: 'season 01 · winter cycle',
  scheduleNote: 'demo preview · live season dates sync from backend',
  xpPerTier: 500,
  totalTiers: 30,
  isDemoPreview: true,
};

const FREE_TRACK_BLUEPRINT: Array<{
  kind: BattlePassRewardKind;
  name: string;
  subtitle: string;
  description: string;
  ztAmount?: number;
  cosmeticValue?: string;
  previewAccent?: string;
}> = [
  {
    kind: 'zt',
    name: '100 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet. Strictly separate from Robux and Merit.',
    ztAmount: 100,
  },
  {
    kind: 'title',
    name: 'still warming up',
    subtitle: 'profile title',
    description: 'Equippable lowercase profile title displayed beneath your handle.',
    cosmeticValue: 'still warming up',
  },
  {
    kind: 'zt',
    name: '120 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 120,
  },
  {
    kind: 'title',
    name: 'quietly ranked',
    subtitle: 'profile title',
    description: 'Equippable member title for players climbing without announcing it in general.',
    cosmeticValue: 'quietly ranked',
  },
  {
    kind: 'zt',
    name: '180 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Season milestone token stipend credited directly to your wallet.',
    ztAmount: 180,
  },
  {
    kind: 'title',
    name: 'season regular',
    subtitle: 'profile title',
    description: 'Proof that you actually opened the platform more than twice this cycle.',
    cosmeticValue: 'season regular',
  },
  {
    kind: 'frame',
    name: 'hairline ivory ring',
    subtitle: 'avatar frame',
    description: 'Minimal warm-ivory circular border around your member avatar.',
    cosmeticValue: 'frame-hairline-ivory',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '150 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 150,
  },
  {
    kind: 'background',
    name: 'brushed obsidian',
    subtitle: 'profile background',
    description: 'Soft charcoal architectural wash for your member profile header.',
    cosmeticValue: 'bg-brushed-obsidian',
    previewAccent: 'obsidian',
  },
  {
    kind: 'zt',
    name: '250 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Tier 10 milestone token payout credited to your wallet.',
    ztAmount: 250,
  },
  {
    kind: 'title',
    name: 'no excuses',
    subtitle: 'profile title',
    description: 'Equippable profile title earned by staying consistent through mid-season.',
    cosmeticValue: 'no excuses',
  },
  {
    kind: 'zt',
    name: '160 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 160,
  },
  {
    kind: 'frame',
    name: 'double chamfer ring',
    subtitle: 'avatar frame',
    description: 'Dual concentric graphite rings with subtle specular balance.',
    cosmeticValue: 'frame-double-chamfer',
    previewAccent: 'slate',
  },
  {
    kind: 'zt',
    name: '180 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 180,
  },
  {
    kind: 'background',
    name: 'winter fog surface',
    subtitle: 'profile background',
    description: 'Restrained cool mist gradient tailored for Season 01.',
    cosmeticValue: 'bg-winter-fog',
    previewAccent: 'fog',
  },
  {
    kind: 'zt',
    name: '200 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 200,
  },
  {
    kind: 'title',
    name: 'halfway there',
    subtitle: 'profile title',
    description: 'Equippable profile title marking the back half of the seasonal track.',
    cosmeticValue: 'halfway there',
  },
  {
    kind: 'zt',
    name: '200 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 200,
  },
  {
    kind: 'effect',
    name: 'soft glass sheen',
    subtitle: 'cosmetic effect',
    description: 'Subtle specular hover glaze across your member credential card.',
    cosmeticValue: 'fx-soft-sheen',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '300 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Tier 20 milestone token stipend credited to your wallet.',
    ztAmount: 300,
  },
  {
    kind: 'frame',
    name: 'monolith bezel',
    subtitle: 'avatar frame',
    description: 'Architectural dark graphite bezel with a fine warm-ivory notch.',
    cosmeticValue: 'frame-monolith',
    previewAccent: 'obsidian',
  },
  {
    kind: 'zt',
    name: '220 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 220,
  },
  {
    kind: 'title',
    name: 'actually committed',
    subtitle: 'profile title',
    description: 'Equippable member title for players deep into the seasonal grind.',
    cosmeticValue: 'actually committed',
  },
  {
    kind: 'zt',
    name: '240 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 240,
  },
  {
    kind: 'background',
    name: 'warm alabaster mist',
    subtitle: 'profile background',
    description: 'Elevated warm neutral gradient inspired by Zenyth porcelain surfaces.',
    cosmeticValue: 'bg-alabaster-mist',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '260 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 260,
  },
  {
    kind: 'effect',
    name: 'parallax grain',
    subtitle: 'cosmetic effect',
    description: 'Fine matte tactile grain overlay for your member card preview.',
    cosmeticValue: 'fx-parallax-grain',
    previewAccent: 'slate',
  },
  {
    kind: 'zt',
    name: '300 zenyth tokens',
    subtitle: 'internal currency',
    description: 'Credited directly to your Zenyth Token wallet upon claim.',
    ztAmount: 300,
  },
  {
    kind: 'frame',
    name: 'solstice halo',
    subtitle: 'avatar frame',
    description: 'Clean continuous ivory halo reserved for late-season finishers.',
    cosmeticValue: 'frame-solstice-halo',
    previewAccent: 'ivory',
  },
  {
    kind: 'title',
    name: 'cycle 01 finisher',
    subtitle: 'capstone profile title',
    description: 'Final Season 01 free-track distinction. Purely cosmetic, permanently recorded.',
    cosmeticValue: 'cycle 01 finisher',
  },
];

const PREMIUM_TRACK_BLUEPRINT: Array<{
  kind: BattlePassRewardKind;
  name: string;
  subtitle: string;
  description: string;
  ztAmount?: number;
  cosmeticValue?: string;
  previewAccent?: string;
}> = [
  {
    kind: 'frame',
    name: 'winter crest frame',
    subtitle: 'cosmetic avatar frame',
    description: 'Purely cosmetic dual-tone ivory frame for Season 01 pass holders.',
    cosmeticValue: 'frame-winter-crest',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '150 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens strictly for cosmetics and profile customization.',
    ztAmount: 150,
  },
  {
    kind: 'background',
    name: 'midnight slate',
    subtitle: 'profile background',
    description: 'Deep monochrome studio slate backdrop for your profile header.',
    cosmeticValue: 'bg-midnight-slate',
    previewAccent: 'obsidian',
  },
  {
    kind: 'effect',
    name: 'ambient rim glow',
    subtitle: 'cosmetic effect',
    description: 'Restrained ivory edge illumination on your member card.',
    cosmeticValue: 'fx-ambient-rim',
    previewAccent: 'ivory',
  },
  {
    kind: 'frame',
    name: 'graphite halo',
    subtitle: 'cosmetic avatar frame',
    description: 'Precision matte graphite frame with balanced hairline contrast.',
    cosmeticValue: 'frame-graphite-halo',
    previewAccent: 'slate',
  },
  {
    kind: 'zt',
    name: '220 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens for future cosmetic shop unlocks.',
    ztAmount: 220,
  },
  {
    kind: 'title',
    name: 'cold precision',
    subtitle: 'profile title',
    description: 'Equippable Season 01 cosmetic title with zero gameplay advantage.',
    cosmeticValue: 'cold precision',
  },
  {
    kind: 'background',
    name: 'frosted glass panel',
    subtitle: 'profile background',
    description: 'Layered translucent graphite surface tuned for both themes.',
    cosmeticValue: 'bg-frosted-panel',
    previewAccent: 'fog',
  },
  {
    kind: 'zt',
    name: '240 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens credited directly to your wallet.',
    ztAmount: 240,
  },
  {
    kind: 'effect',
    name: 'ivory refraction',
    subtitle: 'cosmetic effect',
    description: 'Subtle visionOS-inspired light sweep across your credential card.',
    cosmeticValue: 'fx-ivory-refraction',
    previewAccent: 'ivory',
  },
  {
    kind: 'frame',
    name: 'precision caliper',
    subtitle: 'cosmetic avatar frame',
    description: 'Minimal notched circular frame crafted for clean avatars.',
    cosmeticValue: 'frame-caliper',
    previewAccent: 'ivory',
  },
  {
    kind: 'title',
    name: 'unbothered',
    subtitle: 'profile title',
    description: 'Understated lowercase profile title.',
    cosmeticValue: 'unbothered',
  },
  {
    kind: 'zt',
    name: '260 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens strictly for platform cosmetics.',
    ztAmount: 260,
  },
  {
    kind: 'background',
    name: 'charcoal weave',
    subtitle: 'profile background',
    description: 'Micro-textured graphite backdrop for your member page.',
    cosmeticValue: 'bg-charcoal-weave',
    previewAccent: 'obsidian',
  },
  {
    kind: 'frame',
    name: 'mid-season crest',
    subtitle: 'cosmetic avatar frame',
    description: 'Refined mid-cycle cosmetic avatar border.',
    cosmeticValue: 'frame-mid-crest',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '280 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens credited upon unlock.',
    ztAmount: 280,
  },
  {
    kind: 'effect',
    name: 'kinetic border',
    subtitle: 'cosmetic effect',
    description: 'Slow, restrained luminance drift along your profile surface edge.',
    cosmeticValue: 'fx-kinetic-border',
    previewAccent: 'fog',
  },
  {
    kind: 'title',
    name: 'rent free',
    subtitle: 'profile title',
    description: 'Equippable profile title for regular ladder challengers.',
    cosmeticValue: 'rent free',
  },
  {
    kind: 'zt',
    name: '300 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens credited upon unlock.',
    ztAmount: 300,
  },
  {
    kind: 'background',
    name: 'obsidian horizon',
    subtitle: 'profile background',
    description: 'Clean split-tone obsidian horizon backdrop for profile headers.',
    cosmeticValue: 'bg-obsidian-horizon',
    previewAccent: 'obsidian',
  },
  {
    kind: 'frame',
    name: 'porcelain trim',
    subtitle: 'cosmetic avatar frame',
    description: 'Warm porcelain circular frame with soft inner shadow.',
    cosmeticValue: 'frame-porcelain-trim',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '320 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens strictly for platform cosmetics.',
    ztAmount: 320,
  },
  {
    kind: 'effect',
    name: 'matte prism',
    subtitle: 'cosmetic effect',
    description: 'Subtle angled reflection on hover for your member credential.',
    cosmeticValue: 'fx-matte-prism',
    previewAccent: 'slate',
  },
  {
    kind: 'title',
    name: 'chronically online',
    subtitle: 'profile title',
    description: 'Self-aware cosmetic title for Tier 24 pass progression.',
    cosmeticValue: 'chronically online',
  },
  {
    kind: 'background',
    name: 'warm ivory studio',
    subtitle: 'profile background',
    description: 'Minimal daylight-inspired gradient tuned for subtle contrast.',
    cosmeticValue: 'bg-ivory-studio',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '350 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Internal Zenyth Tokens credited upon unlock.',
    ztAmount: 350,
  },
  {
    kind: 'frame',
    name: 'apex ring',
    subtitle: 'cosmetic avatar frame',
    description: 'Sculpted dual-band frame with warm-ivory accent arc.',
    cosmeticValue: 'frame-apex-ring',
    previewAccent: 'ivory',
  },
  {
    kind: 'zt',
    name: '400 zenyth tokens',
    subtitle: 'cosmetic stipend',
    description: 'Late-track cosmetic token stipend.',
    ztAmount: 400,
  },
  {
    kind: 'effect',
    name: 'glass bloom',
    subtitle: 'cosmetic effect',
    description: 'Soft diffused glass bloom behind your member avatar on inspect.',
    cosmeticValue: 'fx-glass-bloom',
    previewAccent: 'ivory',
  },
  {
    kind: 'background',
    name: 'zenyth solstice edition',
    subtitle: 'capstone profile background',
    description: 'Signature Season 01 capstone cosmetic backdrop. Zero competitive stats.',
    cosmeticValue: 'bg-solstice-capstone',
    previewAccent: 'ivory',
  },
];

export const BATTLE_PASS_TIERS: BattlePassTier[] = Array.from(
  { length: BATTLE_PASS_SEASON.totalTiers },
  (_, idx) => {
    const tier = idx + 1;
    const freeDef = FREE_TRACK_BLUEPRINT[idx];
    const premDef = PREMIUM_TRACK_BLUEPRINT[idx];
    return {
      tier,
      requiredSeasonXp: (tier - 1) * BATTLE_PASS_SEASON.xpPerTier,
      free: {
        id: `bp-s1-free-${tier}`,
        tier,
        track: 'free',
        ...freeDef,
      },
      premium: {
        id: `bp-s1-prem-${tier}`,
        tier,
        track: 'premium',
        ...premDef,
      },
    };
  }
);

export function computeSeasonProgress(
  totalSeasonXp: number,
  config: BattlePassSeasonConfig = BATTLE_PASS_SEASON
): SeasonProgressSummary {
  const safeXp = Math.max(0, Math.floor(totalSeasonXp));
  const rawTier = Math.floor(safeXp / config.xpPerTier) + 1;
  const currentTier = Math.min(config.totalTiers, Math.max(1, rawTier));
  const isMaxTier = currentTier >= config.totalTiers;

  const xpIntoCurrentTier = isMaxTier ? config.xpPerTier : safeXp % config.xpPerTier;
  const xpToNextTier = isMaxTier ? 0 : config.xpPerTier - xpIntoCurrentTier;
  const tierProgressPercent = isMaxTier
    ? 100
    : Math.min(100, Math.round((xpIntoCurrentTier / config.xpPerTier) * 100));

  const maxSeasonXp = (config.totalTiers - 1) * config.xpPerTier;
  const overallProgressPercent =
    maxSeasonXp <= 0 ? 100 : Math.min(100, Math.round((safeXp / maxSeasonXp) * 100));

  return {
    currentTier,
    totalTiers: config.totalTiers,
    totalSeasonXp: safeXp,
    xpIntoCurrentTier,
    xpPerTier: config.xpPerTier,
    xpToNextTier,
    tierProgressPercent,
    overallProgressPercent,
    isMaxTier,
  };
}

export function evaluateTrackTileState(params: {
  tier: number;
  track: BattlePassTrack;
  currentTier: number;
  claimedFreeTiers: number[];
  claimedPremiumTiers: number[];
  premiumUnlocked: boolean;
}): BattlePassTileState {
  const { tier, track, currentTier, claimedFreeTiers, claimedPremiumTiers, premiumUnlocked } =
    params;

  if (track === 'premium' && !premiumUnlocked) {
    return 'premium-preview';
  }

  const claimedList = track === 'free' ? claimedFreeTiers : claimedPremiumTiers;
  if (claimedList.includes(tier)) {
    return 'claimed';
  }

  if (tier <= currentTier) {
    return 'ready';
  }

  return 'locked';
}

export function findClaimableRewards(params: {
  tiers?: BattlePassTier[];
  currentTier: number;
  claimedFreeTiers: number[];
  claimedPremiumTiers: number[];
  premiumUnlocked: boolean;
}): BattlePassRewardItem[] {
  const {
    tiers = BATTLE_PASS_TIERS,
    currentTier,
    claimedFreeTiers,
    claimedPremiumTiers,
    premiumUnlocked,
  } = params;

  const ready: BattlePassRewardItem[] = [];
  for (const t of tiers) {
    if (
      evaluateTrackTileState({
        tier: t.tier,
        track: 'free',
        currentTier,
        claimedFreeTiers,
        claimedPremiumTiers,
        premiumUnlocked,
      }) === 'ready'
    ) {
      ready.push(t.free);
    }
    if (
      evaluateTrackTileState({
        tier: t.tier,
        track: 'premium',
        currentTier,
        claimedFreeTiers,
        claimedPremiumTiers,
        premiumUnlocked,
      }) === 'ready'
    ) {
      ready.push(t.premium);
    }
  }
  return ready;
}

export function getBattlePassMilestoneCopy(progress: SeasonProgressSummary): string {
  if (progress.isMaxTier) {
    return 'alr that was quite the commitment.';
  }
  if (progress.currentTier >= 15) {
    return 'did u even leave the house?';
  }
  if (progress.currentTier >= 2) {
    return 'another one down.';
  }
  return 'gotta start somewhere.';
}

export function formatRewardKindLabel(kind: BattlePassRewardKind): string {
  switch (kind) {
    case 'zt':
      return 'zenyth tokens';
    case 'title':
      return 'profile title';
    case 'frame':
      return 'avatar frame';
    case 'background':
      return 'profile background';
    case 'effect':
      return 'cosmetic effect';
  }
}
