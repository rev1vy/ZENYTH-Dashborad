import type { BattlePassTrack } from '../../lib/battle-pass-logic';
import type { CosmeticCategory } from '../../lib/economy-logic';
import type { ServiceEndpointConfig, ServiceMode } from '../core/config';
import { createHttpClient, createIdempotencyKey, type HttpClient } from '../core/http';
import type {
  BattlePassClaimResult,
  CosmeticLoadoutUpdate,
  DailyClaimResult,
  EconomyCatalogResponse,
  EconomyProfileSnapshot,
  MissionClaimResult,
  RewardsLedgerResponse,
  ShopRedeemResult,
  StreakMilestoneClaimResult,
} from './types';

/**
 * Economy & Progression Service Contract (Stupid's Integration Surface).
 *
 * All claiming/redemption mutations send deterministic `Idempotency-Key` headers
 * so double-clicks or network retries cannot double-grant rewards or double-spend ZT.
 */
export interface EconomyService {
  readonly mode: ServiceMode;

  getProfileSnapshot(memberId: string, signal?: AbortSignal): Promise<Partial<EconomyProfileSnapshot> | null>;
  getShopCatalog(signal?: AbortSignal): Promise<EconomyCatalogResponse | null>;
  getRewardsLedger(memberId: string, signal?: AbortSignal): Promise<RewardsLedgerResponse | null>;

  claimDailyReward(memberId: string, cycleKey: string): Promise<DailyClaimResult>;
  claimStreakMilestone(memberId: string, requiredDays: number): Promise<StreakMilestoneClaimResult>;
  claimMission(memberId: string, missionId: string): Promise<MissionClaimResult>;
  claimBattlePassTier(
    memberId: string,
    tier: number,
    track: BattlePassTrack
  ): Promise<BattlePassClaimResult>;

  redeemCosmetic(memberId: string, itemId: string): Promise<ShopRedeemResult>;
  equipCosmetic(memberId: string, itemId: string): Promise<CosmeticLoadoutUpdate>;
  unequipCosmeticSlot(memberId: string, slot: CosmeticCategory): Promise<CosmeticLoadoutUpdate>;
  resetCosmeticLoadout(memberId: string): Promise<CosmeticLoadoutUpdate>;
  equipTitle(memberId: string, title: string): Promise<{ selectedTitle: string }>;
}

/**
 * Live HTTP adapter for Stupid's Economy & Rewards backend (`VITE_ECONOMY_API_URL`).
 */
export class HttpEconomyAdapter implements EconomyService {
  readonly mode: ServiceMode = 'live';
  private readonly http: HttpClient;

  constructor(config: { baseUrl: string; httpClient?: HttpClient }) {
    this.http = config.httpClient ?? createHttpClient(config.baseUrl);
  }

  getProfileSnapshot(memberId: string, signal?: AbortSignal) {
    return this.http.request<Partial<EconomyProfileSnapshot>>(
      `/economy/members/${encodeURIComponent(memberId)}/snapshot`,
      { signal }
    );
  }

  getShopCatalog(signal?: AbortSignal) {
    return this.http.request<EconomyCatalogResponse>('/economy/shop/catalog', { signal });
  }

  getRewardsLedger(memberId: string, signal?: AbortSignal) {
    return this.http.request<RewardsLedgerResponse>(
      `/economy/members/${encodeURIComponent(memberId)}/rewards`,
      { signal }
    );
  }

  claimDailyReward(memberId: string, cycleKey: string) {
    return this.http.request<DailyClaimResult>('/economy/daily/claim', {
      method: 'POST',
      body: { memberId, cycleKey },
      idempotencyKey: createIdempotencyKey('daily-claim', [memberId, cycleKey]),
    });
  }

  claimStreakMilestone(memberId: string, requiredDays: number) {
    return this.http.request<StreakMilestoneClaimResult>('/economy/daily/milestones/claim', {
      method: 'POST',
      body: { memberId, requiredDays },
      idempotencyKey: createIdempotencyKey('streak-milestone', [memberId, requiredDays]),
    });
  }

  claimMission(memberId: string, missionId: string) {
    return this.http.request<MissionClaimResult>('/economy/missions/claim', {
      method: 'POST',
      body: { memberId, missionId },
      idempotencyKey: createIdempotencyKey('mission-claim', [memberId, missionId]),
    });
  }

  claimBattlePassTier(memberId: string, tier: number, track: BattlePassTrack) {
    return this.http.request<BattlePassClaimResult>('/economy/battle-pass/claim', {
      method: 'POST',
      body: { memberId, tier, track },
      idempotencyKey: createIdempotencyKey('bp-claim', [memberId, track, tier]),
    });
  }

  redeemCosmetic(memberId: string, itemId: string) {
    return this.http.request<ShopRedeemResult>('/economy/shop/redeem', {
      method: 'POST',
      body: { memberId, itemId },
      idempotencyKey: createIdempotencyKey('shop-redeem', [memberId, itemId]),
    });
  }

  equipCosmetic(memberId: string, itemId: string) {
    return this.http.request<CosmeticLoadoutUpdate>(
      `/economy/members/${encodeURIComponent(memberId)}/inventory/equip`,
      { method: 'POST', body: { itemId } }
    );
  }

  unequipCosmeticSlot(memberId: string, slot: CosmeticCategory) {
    return this.http.request<CosmeticLoadoutUpdate>(
      `/economy/members/${encodeURIComponent(memberId)}/inventory/unequip`,
      { method: 'POST', body: { slot } }
    );
  }

  resetCosmeticLoadout(memberId: string) {
    return this.http.request<CosmeticLoadoutUpdate>(
      `/economy/members/${encodeURIComponent(memberId)}/inventory/reset`,
      { method: 'POST' }
    );
  }

  equipTitle(memberId: string, title: string) {
    return this.http.request<{ selectedTitle: string }>(
      `/economy/members/${encodeURIComponent(memberId)}/title`,
      { method: 'PATCH', body: { title } }
    );
  }
}

/**
 * Local demo fallback adapter used when `VITE_ECONOMY_API_URL` is unset.
 * PlatformContext executes existing deterministic local economy rules seamlessly.
 */
export class DemoEconomyAdapter implements EconomyService {
  readonly mode: ServiceMode = 'demo';

  async getProfileSnapshot() {
    return null;
  }

  async getShopCatalog() {
    return null;
  }

  async getRewardsLedger() {
    return null;
  }

  async claimDailyReward(): Promise<DailyClaimResult> {
    return {
      ok: true,
      tokensAwarded: 0,
      xpAwarded: 0,
      newTokenBalance: 0,
      newStreak: 0,
      bestStreak: 0,
      message: 'Handled by local demo engine.',
    };
  }

  async claimStreakMilestone(_memberId: string, requiredDays: number): Promise<StreakMilestoneClaimResult> {
    return {
      ok: true,
      requiredDays,
      tokensAwarded: 0,
      xpAwarded: 0,
      newTokenBalance: 0,
    };
  }

  async claimMission(_memberId: string, missionId: string): Promise<MissionClaimResult> {
    return {
      ok: true,
      missionId,
      tokensAwarded: 0,
      xpAwarded: 0,
      seasonXpAwarded: 0,
      newTokenBalance: 0,
    };
  }

  async claimBattlePassTier(
    _memberId: string,
    tier: number,
    track: BattlePassTrack
  ): Promise<BattlePassClaimResult> {
    return {
      ok: true,
      tier,
      track,
      tokensAwarded: 0,
      xpAwarded: 0,
      newTokenBalance: 0,
    };
  }

  async redeemCosmetic(_memberId: string, itemId: string): Promise<ShopRedeemResult> {
    return {
      ok: true,
      itemId,
      tokensSpent: 0,
      newTokenBalance: 0,
    };
  }

  async equipCosmetic(): Promise<CosmeticLoadoutUpdate> {
    return {};
  }

  async unequipCosmeticSlot(): Promise<CosmeticLoadoutUpdate> {
    return {};
  }

  async resetCosmeticLoadout(): Promise<CosmeticLoadoutUpdate> {
    return { equippedFrame: null, equippedBackground: null, equippedEffect: null };
  }

  async equipTitle(_memberId: string, title: string) {
    return { selectedTitle: title };
  }
}

export function createEconomyService(config: ServiceEndpointConfig): EconomyService {
  if (config.mode === 'live' && config.baseUrl) {
    return new HttpEconomyAdapter({ baseUrl: config.baseUrl });
  }
  return new DemoEconomyAdapter();
}
