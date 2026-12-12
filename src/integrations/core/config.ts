/**
 * Shared public integration configuration for Zenyth frontend services.
 *
 * SECURITY:
 * - Only non-secret public endpoints and identifiers may be placed in `VITE_*` variables.
 * - Never store Discord bot tokens, OAuth client secrets, JWT signing secrets, or database
 *   credentials in frontend environment variables.
 * - Each developer's service independently runs in `'live'` mode when its base URL is
 *   configured, or safely falls back to `'demo'` mode so the site runs out of the box.
 */

export type ServiceMode = 'demo' | 'live';

export interface ServiceEndpointConfig {
  mode: ServiceMode;
  baseUrl: string | null;
}

export interface RyujinEndpointConfig extends ServiceEndpointConfig {
  guildId: string | null;
}

export interface PresenceEndpointConfig extends ServiceEndpointConfig {
  pollIntervalMs: number;
}

export interface ZenythIntegrationConfig {
  ryujin: RyujinEndpointConfig;
  presence: PresenceEndpointConfig;
  economy: ServiceEndpointConfig;
}

export interface RawIntegrationEnv {
  VITE_API_BASE_URL?: string;
  VITE_RYUJIN_API_URL?: string;
  VITE_RYUJIN_GUILD_ID?: string;
  VITE_PRESENCE_API_URL?: string;
  VITE_PRESENCE_POLL_MS?: string;
  VITE_ECONOMY_API_URL?: string;
}

/**
 * Validates that an external or configured URL uses an allowed web scheme
 * (`https:` or `http:`) and rejects dangerous schemes (`javascript:`, `data:`, `vbscript:`).
 */
export function isSafeHttpUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Normalizes an optional base URL by trimming whitespace and removing trailing slashes.
 * Returns `null` if missing or not a valid http(s) URL.
 */
export function normalizeBaseUrl(rawUrl: string | null | undefined): string | null {
  if (!isSafeHttpUrl(rawUrl)) return null;
  return rawUrl!.trim().replace(/\/+$/, '');
}

/**
 * Sanitizes a display/avatar/link URL for safe rendering in `<img src>` or `<a href>`.
 * Allows relative paths starting with `/` (local bundled assets) or valid `http(s):` URLs.
 */
export function sanitizeExternalUrl(rawUrl: string | null | undefined): string | undefined {
  if (!rawUrl || typeof rawUrl !== 'string') return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return isSafeHttpUrl(trimmed) ? trimmed : undefined;
}

function readImportMetaEnv(): RawIntegrationEnv {
  try {
    const metaEnv = (import.meta as unknown as { env?: RawIntegrationEnv }).env;
    return metaEnv ?? {};
  } catch {
    return {};
  }
}

export function resolveIntegrationConfig(env: RawIntegrationEnv = readImportMetaEnv()): ZenythIntegrationConfig {
  const sharedFallback = normalizeBaseUrl(env.VITE_API_BASE_URL);
  const ryujinBaseUrl = normalizeBaseUrl(env.VITE_RYUJIN_API_URL) ?? sharedFallback;
  const presenceBaseUrl = normalizeBaseUrl(env.VITE_PRESENCE_API_URL);
  const economyBaseUrl = normalizeBaseUrl(env.VITE_ECONOMY_API_URL);

  const rawGuildId = env.VITE_RYUJIN_GUILD_ID?.trim();
  const guildId = rawGuildId && /^\d{5,30}$/.test(rawGuildId) ? rawGuildId : null;

  const parsedPoll = Number(env.VITE_PRESENCE_POLL_MS);
  const pollIntervalMs =
    Number.isFinite(parsedPoll) && parsedPoll >= 5_000 && parsedPoll <= 300_000
      ? Math.round(parsedPoll)
      : 30_000;

  return {
    ryujin: {
      mode: ryujinBaseUrl ? 'live' : 'demo',
      baseUrl: ryujinBaseUrl,
      guildId,
    },
    presence: {
      mode: presenceBaseUrl ? 'live' : 'demo',
      baseUrl: presenceBaseUrl,
      pollIntervalMs,
    },
    economy: {
      mode: economyBaseUrl ? 'live' : 'demo',
      baseUrl: economyBaseUrl,
    },
  };
}
