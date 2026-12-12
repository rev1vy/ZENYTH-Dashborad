import { resolveIntegrationConfig, type ServiceMode, type ZenythIntegrationConfig } from './config';
import { createRyujinService, type RyujinService } from '../ryujin/client';
import { createPresenceService, type PresenceService } from '../presence/client';
import { createEconomyService, type EconomyService } from '../economy/client';

/**
 * Unified Zenyth Service Registry.
 *
 * Each developer owns their respective domain service independently:
 * - `ryujin`   -> Mayank (Membership, Registry, Member Cards, Merit, Events, Recruitment)
 * - `presence` -> Beastspace (Discord & Roblox identity, avatars, live presence, privacy)
 * - `economy`  -> Stupid (Daily Rewards, Zenyth Tokens, XP/Levels, Missions, Achievements, Battle Pass, Shop)
 */
export interface ZenythServiceRegistry {
  readonly config: ZenythIntegrationConfig;
  readonly ryujin: RyujinService;
  readonly presence: PresenceService;
  readonly economy: EconomyService;
}

export interface IntegrationModesSummary {
  ryujin: ServiceMode;
  presence: ServiceMode;
  economy: ServiceMode;
}

export function createServiceRegistry(
  config: ZenythIntegrationConfig = resolveIntegrationConfig()
): ZenythServiceRegistry {
  return {
    config,
    ryujin: createRyujinService(config.ryujin),
    presence: createPresenceService(config.presence),
    economy: createEconomyService(config.economy),
  };
}

export function getIntegrationModes(registry: ZenythServiceRegistry): IntegrationModesSummary {
  return {
    ryujin: registry.ryujin.mode,
    presence: registry.presence.mode,
    economy: registry.economy.mode,
  };
}
