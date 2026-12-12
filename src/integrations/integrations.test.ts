import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeHttpUrl,
  normalizeBaseUrl,
  resolveIntegrationConfig,
  sanitizeExternalUrl,
} from './core/config';
import {
  buildRequestUrl,
  clearInMemoryAuthToken,
  createHttpClient,
  createIdempotencyKey,
  setInMemoryAuthToken,
} from './core/http';
import {
  HttpRyujinAdapter,
  hasRyujinRoleAtLeast,
  mapRyujinApplication,
  mapRyujinEventToZenythEvent,
  mapRyujinMemberCardToRecord,
  mapRyujinPaginatedMember,
  mapRyujinQuestToMeritQuest,
} from './ryujin';
import {
  DEFAULT_PRESENCE_PRIVACY,
  sanitizeExternalIdentity,
  type MemberExternalIdentity,
} from './presence';
import {
  HttpEconomyAdapter,
  normalizeEconomySnapshot,
  type EconomyProfileSnapshot,
} from './economy';
import { createServiceRegistry, getIntegrationModes } from './core/registry';

test('URL and config helpers reject unsafe schemes and default cleanly to demo mode', () => {
  assert.equal(isSafeHttpUrl('https://ryujin.zenyth.gg/api/v1'), true);
  assert.equal(isSafeHttpUrl('http://localhost:8000/api/v1'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);

  assert.equal(normalizeBaseUrl('https://api.zenyth.gg/api/v1///'), 'https://api.zenyth.gg/api/v1');
  assert.equal(normalizeBaseUrl('javascript:void(0)'), null);

  assert.equal(sanitizeExternalUrl('/avatars/rev.png'), '/avatars/rev.png');
  assert.equal(sanitizeExternalUrl('//evil.example/a.png'), undefined);
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeExternalUrl('https://cdn.discordapp.com/avatars/1/abc.png'), 'https://cdn.discordapp.com/avatars/1/abc.png');

  const demoCfg = resolveIntegrationConfig({});
  assert.equal(demoCfg.ryujin.mode, 'demo');
  assert.equal(demoCfg.presence.mode, 'demo');
  assert.equal(demoCfg.economy.mode, 'demo');

  const liveCfg = resolveIntegrationConfig({
    VITE_RYUJIN_API_URL: 'https://ryujin.zenyth.gg/api/v1/',
    VITE_RYUJIN_GUILD_ID: '123456789012345678',
    VITE_PRESENCE_API_URL: 'https://presence.zenyth.gg/api',
    VITE_ECONOMY_API_URL: 'https://economy.zenyth.gg/api',
  });
  assert.equal(liveCfg.ryujin.mode, 'live');
  assert.equal(liveCfg.ryujin.guildId, '123456789012345678');
  assert.equal(liveCfg.presence.mode, 'live');
  assert.equal(liveCfg.economy.mode, 'live');

  const registry = createServiceRegistry(liveCfg);
  assert.deepEqual(getIntegrationModes(registry), {
    ryujin: 'live',
    presence: 'live',
    economy: 'live',
  });
});

test('HTTP client injects in-memory Bearer token and omits it for public endpoints', async () => {
  const captured: Array<{ url: string; headers: Record<string, string>; method?: string }> = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    captured.push({
      url: String(input),
      headers: (init?.headers as Record<string, string>) ?? {},
      method: init?.method,
    });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  setInMemoryAuthToken('secret-memory-jwt');
  const http = createHttpClient('https://ryujin.zenyth.gg/api/v1', { fetchImpl: fakeFetch });

  await http.request('/guilds/12345/quests');
  await http.request('/guilds/12345/recruitment/apply', { method: 'POST', body: { discord_tag: 'rev#0001' }, skipAuth: true });
  clearInMemoryAuthToken();

  assert.equal(captured.length, 2);
  assert.equal(captured[0].headers.Authorization, 'Bearer secret-memory-jwt');
  assert.equal(captured[1].headers.Authorization, undefined);
  assert.equal(buildRequestUrl('https://api.example.com', '/members', { page: 2, search: 'rev' }), 'https://api.example.com/members?page=2&search=rev');
  assert.match(createIdempotencyKey('daily-claim', ['mem-rev', '2026-12-12']), /^zyn-daily-claim-/);
});

test('Ryujin mappers & HttpRyujinAdapter align with ImpactG1/Ryujin REST API', async () => {
  const calls: Array<{ url: string; method?: string; auth?: string }> = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    const headers = (init?.headers as Record<string, string>) ?? {};
    calls.push({ url: String(input), method: init?.method, auth: headers.Authorization });
    return new Response(JSON.stringify({ id: 1, status: 'registered', event_id: 42 }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  setInMemoryAuthToken('ryujin-jwt');
  const adapter = new HttpRyujinAdapter({
    baseUrl: 'https://ryujin.zenyth.gg/api/v1',
    guildId: '999888777',
    httpClient: createHttpClient('https://ryujin.zenyth.gg/api/v1', { fetchImpl: fakeFetch }),
  });

  await adapter.getMemberCard('111222333');
  await adapter.registerForEvent(42);
  await adapter.submitPublicApplication({
    discord_tag: 'Ace#0001',
    email: 'ace@example.com',
    full_name: 'Ace',
    experience: 'Competitive player',
  });
  clearInMemoryAuthToken();

  assert.equal(calls[0].url, 'https://ryujin.zenyth.gg/api/v1/guilds/999888777/registry/me/111222333');
  assert.equal(calls[0].auth, 'Bearer ryujin-jwt');
  assert.equal(calls[1].url, 'https://ryujin.zenyth.gg/api/v1/events/42/register');
  assert.equal(calls[2].url, 'https://ryujin.zenyth.gg/api/v1/guilds/999888777/recruitment/apply');
  assert.equal(calls[2].auth, undefined);

  assert.equal(hasRyujinRoleAtLeast('officer', 'captain'), true);
  assert.equal(hasRyujinRoleAtLeast('guest', 'member'), false);

  const member = mapRyujinMemberCardToRecord({
    uid: 'ZYN-A1B2C3',
    numeric_id: '4821',
    role: 'officer',
    joined_roles: ['academy'],
    discord_user_id: '555',
    username: 'mayank',
    display_name: 'Mayank',
    status: 'active',
    is_active: true,
    website_linked: true,
    referred_by_user_id: null,
    current_streak: 8,
    longest_streak: 14,
    joined_at: '2026-03-01T10:00:00Z',
    protected_until: null,
    website_features: { directory: true },
  });
  assert.equal(member.uid, 'ZYN-A1B2C3');
  assert.equal(member.orgRole, 'Command Officer');
  assert.equal(member.verified, true);
  assert.equal(member.meritBalance, 0);
  assert.equal(member.internalProvostClearance, false);

  const paginated = mapRyujinPaginatedMember(
    {
      discord_user_id: '777',
      username: 'ghost',
      avatar_url: 'javascript:alert(1)',
      rank_tier: 'X',
      role: 'member',
    },
    0
  );
  assert.equal(paginated.avatarUrl, undefined);
  assert.equal(paginated.combatRank, 'X');
  assert.equal(paginated.combatRating, 0);

  const quest = mapRyujinQuestToMeritQuest({
    id: 5,
    title: 'Weekly Scrim Attendance',
    description: 'Attend two clan scrims.',
    criteria: 'Upload post-match screenshot.',
    reward_merit: 75,
    completion_limit: null,
  });
  assert.equal(quest.configuredValueLabel, '+75 Merit');
  assert.equal(quest.cadence, 'Weekly');

  const evt = mapRyujinEventToZenythEvent({
    id: 9,
    title: 'Friday 5v5 Cup',
    start_time: '2026-12-18T19:00:00Z',
    status: 'scheduled',
    signups_locked: false,
    participant_count: 14,
    max_participants: 32,
  });
  assert.equal(evt.id, 'ryujin-evt-9');
  assert.equal(evt.status, 'Registration Open');

  const app = mapRyujinApplication({
    id: 3,
    discord_tag: 'Ace#0001',
    email: '***@***',
    full_name: '***',
    experience: 'Semi-pro player',
    status: 'pending',
    created_at: '2026-12-10T00:00:00Z',
  });
  assert.equal(app.status, 'Pending');
});

test('Beastspace privacy sanitizer enforces user opt-outs, Roblox API visibility, URL safety, and Rank X redaction', () => {
  const sample: MemberExternalIdentity = {
    memberId: 'mem-1',
    isLive: true,
    updatedAt: '2026-12-12T00:00:00Z',
    privacy: {
      ...DEFAULT_PRESENCE_PRIVACY,
      showVoiceActivity: false,
      showCommunityStats: false,
    },
    discord: {
      linkStatus: 'linked',
      userId: '10001',
      username: 'beastspace',
      globalName: 'Beastspace',
      avatarUrl: 'https://cdn.discordapp.com/avatars/10001/hash.png',
      presenceLive: true,
      status: 'online',
      customStatus: { text: 'building discord bridge', emoji: '⚡' },
      voice: { inVoice: true, channelName: 'Private Scrim VC' },
      communityStats: { messagesThisWeek: 120, voiceMinutesThisWeek: 300 },
    },
    roblox: {
      linkStatus: 'linked',
      userId: '20002',
      username: 'beast_rblx',
      displayName: 'Beast',
      avatarUrl: 'javascript:alert(1)',
      profileUrl: 'https://www.roblox.com/users/20002/profile',
      presence: {
        visibilityPermitted: false,
        status: 'in_game',
        currentGameName: 'Secret Training Place',
        joinable: true,
      },
    },
  };

  const sanitized = sanitizeExternalIdentity(sample);
  assert.equal(sanitized.discord.status, 'online');
  assert.equal(sanitized.discord.customStatus?.text, 'building discord bridge');
  assert.equal(sanitized.discord.voice, null);
  assert.equal(sanitized.discord.communityStats, null);
  assert.equal(sanitized.roblox.avatarUrl, null);
  assert.equal(sanitized.roblox.profileUrl, 'https://www.roblox.com/users/20002/profile');
  // Roblox API visibilityPermitted === false must suppress current game details
  assert.equal(sanitized.roblox.presence?.currentGameName, null);
  assert.equal(sanitized.roblox.presence?.joinable, false);

  // Rank X members must have live presence and Roblox profile redacted
  const redactedRankX = sanitizeExternalIdentity(sample, { isClassifiedRankX: true });
  assert.equal(redactedRankX.discord.presenceLive, false);
  assert.equal(redactedRankX.discord.status, 'offline');
  assert.equal(redactedRankX.discord.customStatus, null);
  assert.equal(redactedRankX.roblox.linkStatus, 'unlinked');
});

test('Stupid economy normalizer & HttpEconomyAdapter enforce non-negative ledgers and Idempotency-Key headers', async () => {
  const fallback: EconomyProfileSnapshot = {
    memberId: 'mem-rev',
    tokenBalance: 1000,
    memberLevel: 10,
    memberXp: 500,
    memberXpTarget: 1600,
    seasonXp: 1200,
    battlePassPremiumUnlocked: false,
    battlePassClaimedFreeTiers: [1, 2],
    battlePassClaimedPremiumTiers: [],
    checkedInToday: false,
    dailyStreak: 4,
    dailyBestStreak: 9,
    claimedMilestoneDays: [],
    dailyClaimHistory: [],
    claimedMissionIds: [],
    achievements: [],
    tokenTransactions: [],
    ownedCosmetics: [],
    equippedFrame: null,
    equippedBackground: null,
    equippedEffect: null,
    selectedTitle: null,
  };

  const normalized = normalizeEconomySnapshot(
    {
      tokenBalance: -50,
      memberLevel: 0,
      dailyStreak: 12,
      dailyBestStreak: 5,
      battlePassClaimedFreeTiers: [3, 1, 3, -1],
      claimedMissionIds: ['m1', 'm1', ''],
    },
    fallback
  );
  assert.equal(normalized.tokenBalance, 1000); // negative rejected -> fallback
  assert.equal(normalized.memberLevel, 1);
  assert.equal(normalized.dailyBestStreak, 12); // never lower than current streak
  assert.deepEqual(normalized.battlePassClaimedFreeTiers, [1, 3]);
  assert.deepEqual(normalized.claimedMissionIds, ['m1']);

  const idempotencyHeaders: string[] = [];
  const fakeFetch: typeof fetch = async (_input, init) => {
    const headers = (init?.headers as Record<string, string>) ?? {};
    if (headers['Idempotency-Key']) idempotencyHeaders.push(headers['Idempotency-Key']);
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const economy = new HttpEconomyAdapter({
    baseUrl: 'https://economy.zenyth.gg/api',
    httpClient: createHttpClient('https://economy.zenyth.gg/api', { fetchImpl: fakeFetch }),
  });

  await economy.claimDailyReward('mem-rev', '2026-12-12');
  await economy.redeemCosmetic('mem-rev', 'frame-crimson');

  assert.equal(idempotencyHeaders.length, 2);
  assert.match(idempotencyHeaders[0], /^zyn-daily-claim-/);
  assert.match(idempotencyHeaders[1], /^zyn-shop-redeem-/);
});
