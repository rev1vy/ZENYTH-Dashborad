import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RANK_ORDER,
  canAccessRoute,
  compareRanks,
  createAuditLogEntry,
  filterCommandPaletteItems,
  filterPublicMembers,
  getVisibleNavGroups,
  NAV_ITEMS,
  sortLeaderboard,
  summarizeRewards,
  validateSensitiveActionReason,
} from './zenyth-logic';
import {
  computeFlipItemDelta,
  computeGeniePopoverGeometry,
  computeOriginSurfaceDelta,
  isRectVisibleInViewport,
  MOTION_TOKENS,
} from './motion-system';
import type { AnnouncementItem, MemberRecord, RewardRecord } from '../types/zenyth';
import {
  filterAnnouncementsByTab,
  formatAnnouncementDate,
  getAnnouncementStatusCopy,
  isSafeDiscordMessageUrl,
  parseDiscordMarkdown,
  resolveAnnouncementAuthor,
} from './announcements-logic';
import {
  classifyChallenges,
  formatCombatDate,
  getCompetitiveIdentityCopy,
  getExploredRankRelationship,
  getXRankWhisper,
  resolveCombatPerson,
} from './combat-logic';
import {
  evaluateSessionEligibility,
  formatAcademyDate,
  isRankEligibleForSession,
  partitionAcademySessions,
  resolveTrainerIdentity,
} from './academy-logic';
import {
  applyVerifiedDuelOutcome,
  buildInitialRankLadders,
  buildNearbyLadderSlice,
  DEFAULT_LADDER_POLICY,
  evaluateDuelEligibility,
  findNextOpponent,
  getLadderHeaderCopy,
} from './ladder-logic';
import { DEMO_EVENTS, DEMO_MEMBERS } from '../data/demo-fixtures';
import {
  buildClanRankings,
  extractTopThree,
  filterClanRankings,
} from './rankings-logic';
import {
  computeCapacityPercent,
  doesBracketMatchIncludeMember,
  filterEventsByTab,
  getEventFormatKind,
  getEventPersonalityCopy,
  resolveEventParticipant,
} from './events-logic';
import {
  evaluateMissions,
  formatMissionReward,
  getMissionCategoryCopy,
  MISSION_DEFINITIONS,
} from './missions-logic';
import {
  CLAN_RULES_SECTIONS,
  computeFlipDelta,
  DEMO_CHAMPIONSHIP_RECORDS,
  DEMO_LEGEND_INDUCTEES,
  filterChampionshipsBySeason,
  filterDirectoryMembers,
  filterHistoryByEra,
  getDirectoryEmptyCopy,
  HOW_THINGS_WORK_ITEMS,
  isNewDirectoryMember,
  ORG_STRUCTURE_NODES,
  resolveHallOfLegendsState,
  resolveMemberPublicCosmetics,
  ZENYTH_HISTORY_MILESTONES,
} from './community-logic';
import {
  buildRestrainedAtmosphere,
  extractAtmosphereFromRgbaBuffer,
  NEUTRAL_GRAPHITE_ATMOSPHERE,
  resolveMemberArtComposition,
} from './avatar-palette';
import {
  BATTLE_PASS_SEASON,
  BATTLE_PASS_TIERS,
  computeSeasonProgress,
  evaluateTrackTileState,
  findClaimableRewards,
  getBattlePassMilestoneCopy,
} from './battle-pass-logic';
import {
  buildAchievementCatalog,
  computeCollectionSummary,
  filterAchievementsByCategory,
  formatAchievementDate,
} from './achievements-logic';
import {
  DEMO_COSMETIC_CATALOG,
  evaluateEquipEligibility,
  evaluateRedemption,
  filterRewardsByTab,
  filterShopCatalog,
  filterTransactions,
  getRewardStatusCopy,
  groupTransactionsByDate,
  INITIAL_OWNED_COSMETICS,
  INITIAL_TOKEN_TRANSACTIONS,
} from './economy-logic';
import {
  computeDockIndicators,
  getCategoryForRoute,
  getPathForRoute,
  getVisibleCategories,
  resolveCategoryTargetRoute,
  resolveRouteFromPath,
} from './navigation-config';
import {
  computeClampedPanelTop,
  computeSliderStretch,
  getDistanceAdaptedIndicatorSpring,
  SPRING_GENIE_CLOSE,
  SPRING_GENIE_OPEN,
  SPRING_INDICATOR,
  SPRING_WING_CLOSE,
  SPRING_WING_OPEN,
  stepSpring,
} from './spring-physics';
import {
  buildUnifiedCapsulePath,
  computeClampedWingTop,
  computeIndicatorOverlap,
  mixRgbColor,
} from './dock-geometry';
import {
  buildGeniePanelShape,
  computeClipSliceForButton,
} from './genie-geometry';
import {
  buildDailyRewardTrack,
  buildUpNextItems,
  computeTrackProgressPercent,
  filterUpNextItems,
  selectContextualGreeting,
  selectRecentUpdates,
} from './overview-logic';
import {
  computeSharedElementFlight,
  resolveOverviewEntrancePolicy,
} from './shared-transition';
import {
  canClaimDailyCycle,
  DAILY_REWARD_SCHEDULE,
  evaluateStreakMilestones,
  formatTimeUntilUtcReset,
  getDailySupportingMessage,
} from './daily-rewards-service';

const SAMPLE_MEMBERS: MemberRecord[] = [
  {
    id: 'm1',
    uid: 'ZYN-0042',
    displayName: 'rev',
    robloxHandle: 'rev_znth',
    discordHandle: 'rev#0042',
    combatRank: 'S',
    leaderboardPosition: 4,
    orgRole: 'Vanguard Member',
    membershipStatus: 'Active',
    verified: true,
    joinedDate: '2025-02-14',
    meritBalance: 1420,
    combatRating: 2140,
    matchesPlayed: 48,
    winRate: 68.8,
    region: 'NA-East',
    achievements: [],
    internalProvostClearance: true,
  },
  {
    id: 'm2',
    uid: 'ZYN-0011',
    displayName: 'kestrel',
    robloxHandle: 'kestrel_zn',
    discordHandle: 'kestrel',
    combatRank: 'SSS',
    leaderboardPosition: 1,
    orgRole: 'Lead Tactician',
    membershipStatus: 'Active',
    verified: true,
    joinedDate: '2024-09-03',
    meritBalance: 2680,
    combatRating: 2490,
    matchesPlayed: 72,
    winRate: 79.2,
    region: 'EU-West',
    achievements: [],
  },
  {
    id: 'm3',
    uid: 'ZYN-0001',
    displayName: 'vexis',
    robloxHandle: 'vexis_x',
    discordHandle: 'vexis',
    combatRank: 'X',
    leaderboardPosition: 2,
    orgRole: 'Senior Member',
    membershipStatus: 'Active',
    verified: true,
    joinedDate: '2024-06-01',
    meritBalance: 3100,
    combatRating: 2450,
    matchesPlayed: 64,
    winRate: 84.4,
    region: 'NA-West',
    achievements: [],
  },
];

test('combat rank hierarchy preserves exact D -> C -> B -> A -> S -> SS -> SSS -> X ordering', () => {
  assert.deepEqual(RANK_ORDER, ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'X']);
  assert.ok(compareRanks('D', 'C') < 0);
  assert.ok(compareRanks('S', 'SS') < 0);
  assert.ok(compareRanks('SSS', 'X') < 0);
  assert.equal(compareRanks('A', 'A'), 0);
});

test('navigation contains zero entries for discontinued Divisions system', () => {
  const hasDivisions = NAV_ITEMS.some(
    (item) =>
      item.label.toLowerCase().includes('division') ||
      item.keywords.some((k) => k.toLowerCase().includes('division'))
  );
  assert.equal(hasDivisions, false);
});

test('permission-aware navigation hides Management and Provost from ordinary members', () => {
  assert.equal(canAccessRoute('member', 'overview'), true);
  assert.equal(canAccessRoute('member', 'mgmt-overview'), false);
  assert.equal(canAccessRoute('member', 'mgmt-members'), false);
  assert.equal(canAccessRoute('member', 'provost'), false);

  const memberGroups = getVisibleNavGroups('member').map((g) => g.id);
  assert.equal(memberGroups.includes('management'), false);
  assert.equal(memberGroups.includes('restricted'), false);

  assert.equal(canAccessRoute('officer', 'mgmt-members'), true);
  assert.equal(canAccessRoute('officer', 'provost'), false);

  assert.equal(canAccessRoute('provost', 'provost'), true);
  assert.equal(canAccessRoute('provost', 'mgmt-members'), false);

  assert.equal(canAccessRoute('founder', 'mgmt-audit'), true);
  assert.equal(canAccessRoute('founder', 'provost'), true);
});

test('public member search strips confidential Provost clearance and blocks Provost lookup', () => {
  const results = filterPublicMembers(SAMPLE_MEMBERS, 'rev', 'ALL', 'ALL');
  assert.equal(results.length, 1);
  assert.equal('internalProvostClearance' in results[0], false);

  const provostQuery = filterPublicMembers(SAMPLE_MEMBERS, 'provost', 'ALL', 'ALL');
  assert.equal(provostQuery.length, 0);
});

test('leaderboard distinguishes combat rank ordering from leaderboard position', () => {
  const byPosition = sortLeaderboard(SAMPLE_MEMBERS, 'position', 'asc');
  assert.equal(byPosition[0].displayName, 'kestrel'); // #1 position, SSS rank
  assert.equal(byPosition[1].displayName, 'vexis'); // #2 position, X rank

  const byRankDesc = sortLeaderboard(SAMPLE_MEMBERS, 'rank', 'desc');
  assert.equal(byRankDesc[0].displayName, 'vexis'); // X rank outranks SSS
  assert.equal(byRankDesc[1].displayName, 'kestrel');
});

test('command palette respects role permissions', () => {
  const memberAuditSearch = filterCommandPaletteItems('member', SAMPLE_MEMBERS, 'audit');
  assert.equal(memberAuditSearch.some((r) => r.route === 'mgmt-audit'), false);

  const officerAuditSearch = filterCommandPaletteItems('officer', SAMPLE_MEMBERS, 'audit');
  assert.equal(officerAuditSearch.some((r) => r.route === 'mgmt-audit'), true);
});

test('sensitive action validation rejects empty or too-short reasons and builds audit entries', () => {
  assert.equal(validateSensitiveActionReason('').valid, false);
  assert.equal(validateSensitiveActionReason('short').valid, false);
  assert.equal(validateSensitiveActionReason('Verified promotion trial 3-1 win').valid, true);

  const entry = createAuditLogEntry({
    actorName: 'soren',
    actorRole: 'Officer',
    action: 'Rank Updated',
    targetName: 'rev',
    summary: 'Combat rank changed from S to SS',
    reason: '  Passed official SS evaluation bout  ',
    severity: 'Sensitive',
  });
  assert.equal(entry.reason, 'Passed official SS evaluation bout');
  assert.equal(entry.severity, 'Sensitive');
});

test('reward summary separates pending, approved, and paid without mixing states', () => {
  const rewards: RewardRecord[] = [
    {
      id: 'r1',
      title: 'Trial Placement',
      source: 'Weekly Trial #14',
      category: 'Event Placement',
      amountLabel: '500 R$ (Configured)',
      numericEstimate: 500,
      status: 'Pending',
      recordedAt: '2026-12-01',
      referenceCode: 'RWD-101',
    },
    {
      id: 'r2',
      title: 'Championship Semifinalist',
      source: 'Autumn Cup',
      category: 'Event Placement',
      amountLabel: '1,200 R$ (Configured)',
      numericEstimate: 1200,
      status: 'Approved',
      recordedAt: '2026-11-20',
      referenceCode: 'RWD-099',
    },
    {
      id: 'r3',
      title: 'Distinction Grant',
      source: 'Season Record',
      category: 'Authorized Grant',
      amountLabel: '800 R$ (Configured)',
      numericEstimate: 800,
      status: 'Paid',
      recordedAt: '2026-10-15',
      paidAt: '2026-10-18',
      referenceCode: 'RWD-084',
    },
  ];
  const summary = summarizeRewards(rewards);
  assert.equal(summary.pendingEstimate, 500);
  assert.equal(summary.approvedEstimate, 1200);
  assert.equal(summary.paidEstimate, 800);
  assert.equal(summary.pendingCount, 1);
  assert.equal(summary.approvedCount, 1);
  assert.equal(summary.paidCount, 1);
});

test('adaptive dock enforces 5 primary destinations and independent Command/Provost visibility', () => {
  // Ordinary member: strictly 5 primary destinations + settings (zero restricted items)
  const memberCats = getVisibleCategories('member');
  assert.deepEqual(
    memberCats.map((c) => c.id),
    ['home', 'arena', 'progression', 'market', 'community', 'settings']
  );

  // Officer: sees Command ONLY (no Provost Directorate)
  const officerCats = getVisibleCategories('officer').map((c) => c.id);
  assert.equal(officerCats.includes('command'), true);
  assert.equal(officerCats.includes('provost'), false);

  // Provost: sees Provost Directorate ONLY (no Command)
  const provostCats = getVisibleCategories('provost').map((c) => c.id);
  assert.equal(provostCats.includes('provost'), true);
  assert.equal(provostCats.includes('command'), false);

  // Founder: sees both Command and Provost independently
  const founderCats = getVisibleCategories('founder').map((c) => c.id);
  assert.equal(founderCats.includes('command'), true);
  assert.equal(founderCats.includes('provost'), true);
});

test('adaptive dock resolves canonical URLs, legacy aliases, and category last-visited memory', () => {
  assert.equal(resolveRouteFromPath('/combat'), 'combat');
  assert.equal(resolveRouteFromPath('/arena'), 'combat');
  assert.equal(resolveRouteFromPath('/rankings'), 'rankings');
  assert.equal(resolveRouteFromPath('/ladder'), 'ladder');
  assert.equal(resolveRouteFromPath('/challenges'), 'ladder');
  assert.equal(resolveRouteFromPath('/wallet'), 'vault');
  assert.equal(resolveRouteFromPath('/vault'), 'vault');
  assert.equal(resolveRouteFromPath('/inventory'), 'inventory');
  assert.equal(resolveRouteFromPath('/clan-info'), 'clan-info');
  assert.equal(resolveRouteFromPath('/command/audit'), 'mgmt-audit');
  assert.equal(getPathForRoute('combat'), '/combat');
  assert.equal(getPathForRoute('vault'), '/wallet');
  assert.equal(getCategoryForRoute('mgmt-members'), 'command');
  assert.equal(getCategoryForRoute('provost'), 'provost');
  assert.equal(getCategoryForRoute('vault'), 'market');

  // Restores last visited page in category when allowed
  const targetArena = resolveCategoryTargetRoute('arena', 'member', {
    arena: 'events',
  });
  assert.equal(targetArena, 'events');

  // Returns null for unauthorized category
  assert.equal(resolveCategoryTargetRoute('provost', 'officer', {}), null);
});

test('context-aware dock indicators reflect real application state and clear dynamically', () => {
  const initial = computeDockIndicators({
    checkedInToday: false,
    challenges: [
      {
        id: 'c1',
        challengerName: 'vale',
        targetName: 'rev',
        targetRank: 'S',
        format: 'Best of 3',
        createdAt: '2026-12-08',
        status: 'Open',
      },
    ],
    meritSubmissions: [
      {
        id: 'm1',
        memberId: 'mem-rev',
        memberName: 'rev',
        questTitle: 'Trial',
        proofReference: 'ref',
        notes: '',
        submittedAt: '2026-12-08',
        status: 'Returned',
      },
    ],
    rewards: [],
    announcements: [
      {
        id: 'a1',
        title: 'Notice',
        category: 'Governance',
        author: 'soren',
        publishedAt: '2026-12-08',
        pinned: true,
        read: false,
        excerpt: '',
        body: '',
        discordChannelRef: '#announcements',
      },
    ],
    currentMemberId: 'mem-rev',
  });
  assert.ok(initial.categories.home);
  assert.ok(initial.categories.arena);
  assert.ok(initial.categories.progression);
  assert.equal(initial.categories.community, undefined);
  assert.equal(initial.categories.market, undefined);

  const cleared = computeDockIndicators({
    checkedInToday: true,
    challenges: [],
    meritSubmissions: [],
    rewards: [],
    announcements: [],
    currentMemberId: 'mem-rev',
  });
  assert.equal(Object.keys(cleared.categories).length, 0);
});

test('spring physics converges cleanly and contextual panel clamping prevents viewport clipping', () => {
  let value = 0;
  let velocity = 0;
  let settled = false;
  for (let i = 0; i < 120; i++) {
    const res = stepSpring(value, velocity, 240, 1 / 60, SPRING_INDICATOR);
    value = res.value;
    velocity = res.velocity;
    if (res.settled) {
      settled = true;
      break;
    }
  }
  assert.equal(settled, true);
  assert.equal(value, 240);

  // Short viewport (580px) with origin near bottom (520px) and tall panel (320px)
  const clamped = computeClampedPanelTop(520, 320, 580, 16);
  assert.ok(clamped.top >= 16);
  assert.ok(clamped.top + 320 <= 580 - 16);
  assert.ok(clamped.originOffsetY >= 22 && clamped.originOffsetY <= 320 - 22);
});

test('unified morphing capsule geometry produces valid single closed SVG paths across all alignments', () => {
  const cases = [
    // Resting (no wing)
    { dockW: 76, dockH: 300, dockR: 26, wingW: 0, wingTop: 40, wingH: 200, wingR: 24 },
    // Early opening frame (tiny wingW must not pinch or NaN)
    { dockW: 76, dockH: 300, dockR: 26, wingW: 4, wingTop: 60, wingH: 180, wingR: 24 },
    // Interior wing (wingTop > 0 and wingBottom < dockH)
    { dockW: 76, dockH: 300, dockR: 26, wingW: 244, wingTop: 44, wingH: 200, wingR: 24 },
    // Flush top and flush bottom
    { dockW: 76, dockH: 220, dockR: 26, wingW: 244, wingTop: 0, wingH: 220, wingR: 24 },
    // Rising above dock top (e.g. Member Identity Hub on bottom Group 3 capsule)
    { dockW: 76, dockH: 196, dockR: 26, wingW: 274, wingTop: -230, wingH: 426, wingR: 26 },
    // Extending below dock bottom
    { dockW: 76, dockH: 180, dockR: 26, wingW: 244, wingTop: 90, wingH: 210, wingR: 24 },
  ];

  for (const geo of cases) {
    const path = buildUnifiedCapsulePath(geo);
    assert.ok(path.startsWith('M '), 'path must start with M command');
    assert.ok(path.endsWith(' Z'), 'path must end with Z closed command');
    assert.equal(path.includes('NaN'), false, 'path must contain no NaN');
    assert.equal(path.includes('Infinity'), false, 'path must contain no Infinity');
    assert.equal(path.includes('undefined'), false, 'path must contain no undefined');
    if (geo.wingW > 1) {
      assert.ok(path.includes(String(geo.dockW + geo.wingW)), 'wing must reach dockW + wingW');
    }
  }

  // Opening and closing wing springs must converge cleanly without divergence
  for (const cfg of [SPRING_WING_OPEN, SPRING_WING_CLOSE]) {
    let v = 0;
    let vel = 0;
    let settled = false;
    for (let i = 0; i < 160; i++) {
      const step = stepSpring(v, vel, 244, 1 / 60, cfg);
      v = step.value;
      vel = step.velocity;
      if (step.settled) {
        settled = true;
        break;
      }
    }
    assert.equal(settled, true);
    assert.equal(v, 244);
  }
});

test('viewport wing clamping and synchronized indicator overlap math remain bounded and monotonic', () => {
  // Short 600px viewport with bottom capsule at y=410 and tall 360px wing
  const relTop = computeClampedWingTop({
    capsuleTopY: 410,
    originCenterY: 560,
    wingHeight: 360,
    viewportHeight: 600,
    edgeMargin: 16,
  });
  const viewportTop = 410 + relTop;
  assert.ok(viewportTop >= 16);
  assert.ok(viewportTop + 360 <= 600 - 16);

  // Indicator overlap: 1 at exact center, 0 far away, monotonic in between
  const exact = computeIndicatorOverlap(120, 120, 52);
  const partial = computeIndicatorOverlap(138, 120, 52);
  const far = computeIndicatorOverlap(240, 120, 52);
  assert.equal(exact, 1);
  assert.ok(partial > 0 && partial < 1);
  assert.equal(far, 0);

  // RGB interpolation respects bounds and endpoints
  assert.equal(mixRgbColor([200, 200, 200], [16, 16, 18], 0), 'rgb(200, 200, 200)');
  assert.equal(mixRgbColor([200, 200, 200], [16, 16, 18], 1), 'rgb(16, 16, 18)');
  assert.equal(mixRgbColor([100, 100, 100], [200, 200, 200], 0.5), 'rgb(150, 150, 150)');
});

test('horizontal macOS Genie geometry produces genuine curved funnel deformation and resolves into separated floating island', () => {
  const baseInput = {
    originX: 68, // inside dock icon
    originCenterY: 280,
    panelLeft: 106, // dockRight (92) + 14px separation gap
    panelTop: 220,
    panelWidth: 244,
    panelHeight: 280,
    panelRadius: 26,
  };

  // Absorbed (p = 0)
  const absorbed = buildGeniePanelShape({ ...baseInput, progress: 0 });
  assert.equal(absorbed.pathD, '');
  assert.equal(absorbed.contentOpacity, 0);
  assert.equal(absorbed.shadowStrength, 0);

  // Mid-Genie funnel (p = 0.48): left neck must be dramatically narrower than right unfolded bell
  const mid = buildGeniePanelShape({ ...baseInput, progress: 0.48 });
  assert.ok(mid.pathD.startsWith('M ') && mid.pathD.endsWith(' Z'));
  assert.equal(mid.pathD.includes('NaN'), false);
  assert.equal(mid.pathD.includes('Infinity'), false);
  const leftHeight = mid.leftBotY - mid.leftTopY;
  const rightHeight = mid.rightBotY - mid.rightTopY;
  assert.ok(leftHeight > 12 && rightHeight > leftHeight * 1.6, 'Genie funnel must pinch left neck relative to unfolded right bell');
  assert.ok(mid.leftX < baseInput.panelLeft, 'During funnel emergence, tail reaches back toward dock icon');
  assert.equal(mid.isSettledIsland, false);

  // Settled separate floating island (p = 1.0)
  const settled = buildGeniePanelShape({ ...baseInput, progress: 1 });
  assert.equal(settled.isSettledIsland, true);
  assert.equal(settled.leftX, 106);
  assert.equal(settled.rightX, 350);
  assert.equal(settled.contentOpacity, 1);
  assert.equal(settled.shadowStrength, 1);
  assert.ok(settled.shadowStrength >= mid.shadowStrength);

  // Also test bottom-anchored Member Identity Hub origin (e.g. avatar at y=836, panel top at y=504)
  for (const p of [0.2, 0.45, 0.72, 1.0]) {
    const idShape = buildGeniePanelShape({
      progress: p,
      originX: 68,
      originCenterY: 836,
      panelLeft: 106,
      panelTop: 504,
      panelWidth: 292,
      panelHeight: 360,
    });
    assert.ok(idShape.pathD.startsWith('M ') && idShape.pathD.endsWith(' Z'));
    assert.equal(idShape.pathD.includes('NaN'), false);
    assert.ok(idShape.leftBotY > idShape.leftTopY);
    assert.ok(idShape.rightBotY > idShape.rightTopY);
  }

  // Genie springs converge cleanly
  for (const cfg of [SPRING_GENIE_OPEN, SPRING_GENIE_CLOSE]) {
    let v = 0;
    let vel = 0;
    let done = false;
    for (let i = 0; i < 180; i++) {
      const r = stepSpring(v, vel, 1, 1 / 60, cfg);
      v = r.value;
      vel = r.velocity;
      if (r.settled) {
        done = true;
        break;
      }
    }
    assert.equal(done, true);
    assert.equal(v, 1);
  }
});

test('sliding indicator clip-path slices intermediate icons pixel-accurately and applies bounded directional stretch', () => {
  // Completely outside button
  const miss = computeClipSliceForButton(100, 52, 220, 52);
  assert.equal(miss.visible, false);

  // Halfway entering intermediate button [158..210] from above (indicator at [132..184])
  const entering = computeClipSliceForButton(132, 52, 158, 52);
  assert.equal(entering.visible, true);
  assert.equal(entering.topInset, 0);
  assert.equal(entering.bottomInset, 26);

  // Perfectly aligned on active button
  const exact = computeClipSliceForButton(158, 52, 158, 52);
  assert.equal(exact.visible, true);
  assert.equal(exact.topInset, 0);
  assert.equal(exact.bottomInset, 0);

  // Distance-sensitive spring & bounded stretch
  const shortSpring = getDistanceAdaptedIndicatorSpring(58);
  const longSpring = getDistanceAdaptedIndicatorSpring(240);
  assert.ok(longSpring.stiffness < shortSpring.stiffness);

  const restStretch = computeSliderStretch(0, 52);
  assert.equal(restStretch.height, 52);
  assert.equal(restStretch.scaleX, 1);

  const fastStretch = computeSliderStretch(1400, 52);
  assert.ok(fastStretch.height > 55 && fastStretch.height <= 61);
  assert.ok(fastStretch.scaleX < 1 && fastStretch.scaleX >= 0.95);
});

test('overview contextual greeting selects deterministically from visit and competitive signals', () => {
  const inactive = selectContextualGreeting({
    hour: 15,
    daysSinceLastVisit: 9,
    minutesSinceLastVisit: 9 * 1440,
    hasActiveCompetitiveItem: true,
  });
  assert.equal(inactive.key, 'inactivity');
  assert.equal(inactive.headline, "you're alive?");

  const frequent = selectContextualGreeting({
    hour: 15,
    daysSinceLastVisit: 0,
    minutesSinceLastVisit: 4,
    hasActiveCompetitiveItem: true,
  });
  assert.equal(frequent.key, 'frequent');
  assert.equal(frequent.headline, 'not you again.');

  const lateNight = selectContextualGreeting({
    hour: 2,
    daysSinceLastVisit: 1,
    minutesSinceLastVisit: 1440,
    hasActiveCompetitiveItem: true,
  });
  assert.equal(lateNight.key, 'late-night');
  assert.equal(lateNight.headline, 'still awake?');

  const duel = selectContextualGreeting({
    hour: 18,
    daysSinceLastVisit: null,
    minutesSinceLastVisit: null,
    hasActiveCompetitiveItem: true,
  });
  assert.equal(duel.key, 'competitive');
  assert.equal(duel.headline, 'another day, another duel.');

  const fallback = selectContextualGreeting({
    hour: 14,
    daysSinceLastVisit: null,
    minutesSinceLastVisit: null,
    hasActiveCompetitiveItem: false,
  });
  assert.equal(fallback.key, 'default');
  assert.equal(fallback.headline, "look who's back.");
});

test('daily reward track models 7-day cycle cleanly before and after confirmed claim', () => {
  const before = buildDailyRewardTrack(4, false);
  assert.equal(before.currentDay, 5);
  assert.equal(before.slots.filter((s) => s.status === 'claimed').length, 4);
  assert.equal(before.slots[4].status, 'today');
  assert.equal(before.todayReward.tokens, 120);
  assert.equal(before.todayReward.xp, 60);

  const after = buildDailyRewardTrack(5, true);
  assert.equal(after.currentDay, 5);
  assert.equal(after.slots.filter((s) => s.status === 'claimed').length, 5);
  assert.equal(after.slots.some((s) => s.status === 'today'), false);
  assert.equal(after.milestoneNote, 'a surprisingly consistent individual.');
});

test('overview Up Next prioritizes incoming challenges, evaluations, and upcoming events without overflow', () => {
  const items = buildUpNextItems({
    memberId: 'mem-rev',
    memberName: 'rev',
    challenges: [
      {
        id: 'c1',
        challengerName: 'vale',
        targetName: 'rev',
        targetRank: 'S',
        format: 'Best of 3',
        createdAt: '2026-12-08',
        status: 'Open',
      },
    ],
    evaluations: [
      {
        id: 'e1',
        memberId: 'mem-rev',
        memberName: 'rev',
        currentRank: 'S',
        targetRank: 'SS',
        testerName: 'mira',
        scheduledAt: '2026-12-14 · 19:00 UTC',
        status: 'Scheduled',
        notes: '',
      },
    ],
    events: [
      {
        id: 'ev1',
        title: 'Zenyth Winter Invitational (Demo Fixture)',
        type: 'Monthly Championship',
        status: 'Registration Open',
        dateLabel: 'Provisional',
        format: 'Best of 5',
        summary: '',
        participantsCount: 14,
        maxParticipants: 16,
        registered: true,
        participants: ['rev'],
      },
    ],
    trainingSessions: [],
    limit: 3,
  });

  assert.equal(items.length, 3);
  assert.equal(items[0].title, 'vale wants a ladder duel.');
  assert.equal(items[0].route, 'ladder');
  assert.equal(items[1].title, 'your next evaluation');
  assert.equal(items[2].title, 'winter invitational');

  const empty = buildUpNextItems({
    memberId: 'mem-rev',
    memberName: 'rev',
    challenges: [],
    evaluations: [],
    events: [],
    trainingSessions: [],
  });
  assert.equal(empty.length, 0);
});

test('overview recent updates preserve official announcement titles verbatim and track unread state', () => {
  const updates = selectRecentUpdates({
    announcements: [
      {
        id: 'a1',
        title: 'Rank Evaluation Scheduling Window — December Cycle',
        category: 'Competitive',
        author: 'mira',
        publishedAt: '2026-12-05',
        pinned: true,
        read: false,
        excerpt: 'Official excerpt',
        body: 'Official body',
        discordChannelRef: '#combat-notices',
      },
    ],
    meritSubmissions: [],
    currentMemberId: 'mem-rev',
  });
  assert.equal(updates.length, 1);
  assert.equal(updates[0].title, 'Rank Evaluation Scheduling Window — December Cycle');
  assert.equal(updates[0].unread, true);
  assert.equal(updates[0].timestamp, 'dec 5');
});

test('daily rewards service blocks duplicate claims across Discord and web for the same UTC cycle', () => {
  const discordClaimed = canClaimDailyCycle({
    cycleKey: '2026-12-10',
    checkedInToday: false,
    claimHistory: [
      {
        id: 'clm-1',
        cycleKey: '2026-12-10',
        dateLabel: 'dec 10',
        dayInCycle: 5,
        tokens: 120,
        xp: 60,
        status: 'confirmed',
        source: 'discord',
      },
    ],
  });
  assert.equal(discordClaimed.eligible, false);
  assert.equal(discordClaimed.claimedVia, 'discord');

  const openCycle = canClaimDailyCycle({
    cycleKey: '2026-12-10',
    checkedInToday: false,
    claimHistory: [],
  });
  assert.equal(openCycle.eligible, true);
  assert.equal(DAILY_REWARD_SCHEDULE.length, 7);
});

test('streak milestones evaluate locked, claimable, and completed states accurately', () => {
  const initial = evaluateStreakMilestones({
    currentStreak: 4,
    bestStreak: 9,
    claimedMilestoneDays: [],
  });
  assert.equal(initial.find((m) => m.requiredDays === 7)?.state, 'claimable');
  assert.equal(initial.find((m) => m.requiredDays === 14)?.state, 'locked');
  assert.equal(initial.find((m) => m.requiredDays === 14)?.progressDays, 4);

  const afterClaim = evaluateStreakMilestones({
    currentStreak: 5,
    bestStreak: 9,
    claimedMilestoneDays: [7],
  });
  assert.equal(afterClaim.find((m) => m.requiredDays === 7)?.state, 'completed');
});

test('daily supporting copy and UTC reset timer return exact contextual outputs', () => {
  assert.equal(
    getDailySupportingMessage({
      streakDays: 1,
      bestStreak: 1,
      claimedToday: true,
      claimPhase: 'confirmed',
      justClaimed: true,
    }),
    "well that's a start."
  );
  assert.equal(
    getDailySupportingMessage({
      streakDays: 7,
      bestStreak: 7,
      claimedToday: true,
      claimPhase: 'confirmed',
      justClaimed: true,
    }),
    'an entire week. impressive actually.'
  );
  assert.equal(
    getDailySupportingMessage({
      streakDays: 100,
      bestStreak: 100,
      claimedToday: true,
      claimPhase: 'confirmed',
      justClaimed: true,
    }),
    'at this point u deserve the clan.'
  );
  assert.equal(
    getDailySupportingMessage({
      streakDays: 0,
      bestStreak: 5,
      claimedToday: false,
      claimPhase: 'idle',
    }),
    "we don't talk about that."
  );
  assert.equal(
    getDailySupportingMessage({
      streakDays: 4,
      bestStreak: 9,
      claimedToday: false,
      claimPhase: 'error',
    }),
    "alr that's on us."
  );
  assert.equal(
    formatTimeUntilUtcReset(new Date('2026-12-10T15:36:00Z')),
    '08h 24m'
  );
});

test('announcements filtering maps general to Governance/Community without altering underlying categories', () => {
  const items: AnnouncementItem[] = [
    {
      id: 'a1',
      title: 'Season IV Standard Operating Charter',
      category: 'Governance',
      author: 'Zenyth Leadership',
      publishedAt: '2025-12-08',
      pinned: true,
      read: false,
      excerpt: '',
      body: 'Charter body.',
      discordChannelRef: '#announcements',
    },
    {
      id: 'a2',
      title: 'December S-Rank Evaluation Window',
      category: 'Competitive',
      author: 'mira · Evaluation Panel',
      publishedAt: '2025-12-07',
      pinned: true,
      read: false,
      excerpt: '',
      body: 'Evaluation body.',
      discordChannelRef: '#combat-notices',
    },
    {
      id: 'a3',
      title: 'Academy Mid-Season Syllabus Update',
      category: 'Academy',
      author: 'soren · Academy',
      publishedAt: '2025-12-04',
      pinned: false,
      read: true,
      excerpt: '',
      body: 'Academy body.',
      discordChannelRef: '#academy-board',
    },
    {
      id: 'a4',
      title: 'Community Movie Night Poll',
      category: 'Community',
      author: 'Zenyth Community',
      publishedAt: '2025-12-09',
      pinned: false,
      read: true,
      excerpt: '',
      body: 'Community body.',
      discordChannelRef: '#community',
    },
  ];

  // All: pinned first (newest pinned first), then unpinned newest first
  const all = filterAnnouncementsByTab(items, 'all');
  assert.deepEqual(
    all.map((i) => i.id),
    ['a1', 'a2', 'a4', 'a3']
  );

  // general -> Governance + Community without changing item.category
  const general = filterAnnouncementsByTab(items, 'general');
  assert.deepEqual(
    general.map((i) => i.id),
    ['a1', 'a4']
  );
  assert.equal(general[0].category, 'Governance');
  assert.equal(general[1].category, 'Community');

  assert.deepEqual(
    filterAnnouncementsByTab(items, 'competitive').map((i) => i.id),
    ['a2']
  );
  assert.deepEqual(
    filterAnnouncementsByTab(items, 'academy').map((i) => i.id),
    ['a3']
  );
  assert.equal(formatAnnouncementDate('2025-12-08'), 'dec 8');
});

test('announcements status copy returns exact personality states and safe Discord URL validation rejects unsafe links', () => {
  assert.equal(
    getAnnouncementStatusCopy({ totalCount: 3, filteredCount: 3, unreadCount: 0 }).allReadWhisper,
    'look at u actually reading things.'
  );
  assert.equal(
    getAnnouncementStatusCopy({ totalCount: 0, filteredCount: 0, unreadCount: 0 }).listEmptyCopy,
    'surprisingly, nothing happened.'
  );
  assert.equal(
    getAnnouncementStatusCopy({ totalCount: 3, filteredCount: 0, unreadCount: 1 }).listEmptyCopy,
    'nothing here rn.'
  );
  assert.equal(
    getAnnouncementStatusCopy({ totalCount: 0, filteredCount: 0, unreadCount: 0, loading: true })
      .listEmptyCopy,
    'hold on.'
  );
  assert.equal(
    getAnnouncementStatusCopy({
      totalCount: 0,
      filteredCount: 0,
      unreadCount: 0,
      error: 'timeout',
    }).listEmptyCopy,
    "alr that's on us."
  );

  assert.equal(
    isSafeDiscordMessageUrl('https://discord.com/channels/12345/67890/11111'),
    true
  );
  assert.equal(isSafeDiscordMessageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeDiscordMessageUrl('https://evil.example/channels/1/2/3'), false);
  assert.equal(isSafeDiscordMessageUrl(undefined), false);
});

test('safe Discord markdown parser renders headings, lists, formatting, mentions, and blocks unsafe link protocols without altering author text', () => {
  const sample = [
    '## Season IV Notes',
    'All **competitive** members in #combat-notices must check @EvaluationPanel and `ready` status.',
    '- Submit replays via https://zenyth.gg/replays.',
    '- Ignore [bad link](javascript:alert(1)) and keep [docs](https://zenyth.gg/docs).',
  ].join('\n');

  const blocks = parseDiscordMarkdown(sample);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'list');

  if (blocks[1].type === 'paragraph') {
    assert.ok(blocks[1].tokens.some((t) => t.type === 'bold' && t.value === 'competitive'));
    assert.ok(
      blocks[1].tokens.some(
        (t) => t.type === 'mention' && t.kind === 'channel' && t.value === '#combat-notices'
      )
    );
    assert.ok(
      blocks[1].tokens.some(
        (t) => t.type === 'mention' && t.kind === 'user' && t.value === '@EvaluationPanel'
      )
    );
    assert.ok(blocks[1].tokens.some((t) => t.type === 'code' && t.value === 'ready'));
  }

  if (blocks[2].type === 'list') {
    assert.equal(blocks[2].items.length, 2);
    assert.ok(
      blocks[2].items[0].some(
        (t) => t.type === 'link' && t.href === 'https://zenyth.gg/replays'
      )
    );
    // Unsafe javascript: protocol must never parse as a link
    assert.equal(
      blocks[2].items[1].some((t) => t.type === 'link' && t.href.startsWith('javascript:')),
      false
    );
    assert.ok(
      blocks[2].items[1].some(
        (t) => t.type === 'link' && t.label === 'docs' && t.href === 'https://zenyth.gg/docs'
      )
    );
  }

  // Author resolution matches real existing member avatars without inventing ones for unmatched authors
  const mockMembers = [
    {
      id: 'mem-soren',
      displayName: 'soren',
      discordHandle: 'soren',
      avatarUrl: '/assets/soren.png',
    },
  ] as MemberRecord[];

  const matched = resolveAnnouncementAuthor(
    {
      id: 'a3',
      title: 'T',
      category: 'Academy',
      author: 'soren · Academy',
      publishedAt: '2025-12-04',
      pinned: false,
      read: true,
      excerpt: '',
      body: '',
      discordChannelRef: '#academy-board',
    },
    mockMembers
  );
  assert.equal(matched.displayName, 'soren');
  assert.equal(matched.roleSuffix, 'Academy');
  assert.equal(matched.avatarUrl, '/assets/soren.png');

  const unmatched = resolveAnnouncementAuthor(
    {
      id: 'a1',
      title: 'T',
      category: 'Governance',
      author: 'Zenyth Leadership',
      publishedAt: '2025-12-08',
      pinned: true,
      read: false,
      excerpt: '',
      body: '',
      discordChannelRef: '#announcements',
    },
    mockMembers
  );
  assert.equal(unmatched.avatarUrl, undefined);
  assert.equal(unmatched.initials, 'ZL');
});

test('combat rank identity copy, explored rank relationships, and X-rank whispers stay accurate without altering standing', () => {
  assert.equal(getCompetitiveIdentityCopy('S'), 'not bad actually.');
  assert.equal(getCompetitiveIdentityCopy('X'), 'redacted.');

  assert.deepEqual(getExploredRankRelationship('S', 'S'), {
    relation: 'current',
    label: 'your rank',
  });
  assert.deepEqual(getExploredRankRelationship('B', 'S'), {
    relation: 'attained',
    label: 'passed',
  });
  assert.deepEqual(getExploredRankRelationship('SS', 'S'), {
    relation: 'above',
    label: 'ahead',
  });
  assert.deepEqual(getExploredRankRelationship('X', 'S'), {
    relation: 'classified',
    label: 'classified',
  });

  assert.equal(getXRankWhisper(0), 'what are u looking for?');
  assert.notEqual(getXRankWhisper(1), getXRankWhisper(0));
  assert.equal(formatCombatDate('2026-12-06'), 'dec 6');
  assert.equal(formatCombatDate('2026-09-18', true), 'sep 18, 2026');
});

test('combat challenge classification and avatar resolution separate incoming, outgoing, scheduled, and completed bouts cleanly', () => {
  const result = classifyChallenges(
    [
      {
        id: 'c1',
        challengerName: 'vale',
        targetName: 'rev',
        targetRank: 'S',
        format: 'Best of 3',
        createdAt: '2026-12-08',
        status: 'Open',
      },
      {
        id: 'c2',
        challengerName: 'rev',
        targetName: 'soren',
        targetRank: 'SS',
        format: 'Best of 5',
        createdAt: '2026-12-07',
        status: 'Open',
      },
      {
        id: 'c3',
        challengerName: 'mira',
        targetName: 'rev',
        targetRank: 'S',
        format: 'Best of 3',
        createdAt: '2026-12-05',
        status: 'Accepted',
      },
      {
        id: 'c4',
        challengerName: 'kael',
        targetName: 'rev',
        targetRank: 'S',
        format: 'Best of 3',
        createdAt: '2026-12-01',
        status: 'Completed',
      },
    ],
    'rev'
  );

  assert.deepEqual(result.incomingOpen.map((c) => c.id), ['c1']);
  assert.deepEqual(result.outgoingOpen.map((c) => c.id), ['c2']);
  assert.deepEqual(result.scheduled.map((c) => c.id), ['c3']);
  assert.deepEqual(result.completed.map((c) => c.id), ['c4']);

  const mockMembers = [
    {
      id: 'mem-soren',
      displayName: 'soren',
      discordHandle: 'soren.ac',
      avatarUrl: '/assets/soren.jpg',
      combatRank: 'SS',
    },
  ] as MemberRecord[];

  const matched = resolveCombatPerson('soren', mockMembers);
  assert.equal(matched.avatarUrl, '/assets/soren.jpg');
  assert.equal(matched.rank, 'SS');

  const unmatched = resolveCombatPerson('vale', mockMembers);
  assert.equal(unmatched.avatarUrl, undefined);
  assert.equal(unmatched.initials, 'VA');
});

test('academy rank eligibility, session partitioning, and full/ineligible states enforce accurate booking rules', () => {
  assert.equal(isRankEligibleForSession('B – S', 'S'), true);
  assert.equal(isRankEligibleForSession('D – B', 'S'), false);
  assert.equal(isRankEligibleForSession('D – B', 'C'), true);
  assert.equal(isRankEligibleForSession('A – SSS', 'S'), true);

  const booked = {
    id: 'ses-1',
    title: 'Mid-Round Tempo',
    focus: 'Tempo',
    trainerName: 'soren',
    trainerRank: 'SS' as const,
    scheduledAt: 'Thu',
    durationMinutes: 60,
    seatsTaken: 5,
    seatLimit: 8,
    recommendedRanks: 'B – S',
    enrolled: true,
  };
  const ineligible = {
    id: 'ses-2',
    title: 'Fundamentals',
    focus: 'Spacing',
    trainerName: 'mira',
    trainerRank: 'A' as const,
    scheduledAt: 'Sat',
    durationMinutes: 45,
    seatsTaken: 4,
    seatLimit: 10,
    recommendedRanks: 'D – B',
    enrolled: false,
  };
  const full = {
    id: 'ses-3',
    title: 'Championship VOD',
    focus: 'Counterplay',
    trainerName: 'kestrel',
    trainerRank: 'SSS' as const,
    scheduledAt: 'Sun',
    durationMinutes: 75,
    seatsTaken: 6,
    seatLimit: 6,
    recommendedRanks: 'A – SSS',
    enrolled: false,
  };

  assert.equal(evaluateSessionEligibility(booked, 'S').state, 'reserved');
  assert.equal(evaluateSessionEligibility(ineligible, 'S').state, 'ineligible');
  assert.equal(evaluateSessionEligibility(ineligible, 'S').eligible, false);
  assert.equal(evaluateSessionEligibility(ineligible, 'C').state, 'available');

  const fullState = evaluateSessionEligibility(full, 'S');
  assert.equal(fullState.state, 'full');
  assert.equal(fullState.helperCopy, 'apparently everyone has a skill issue.');

  const partitioned = partitionAcademySessions([ineligible, booked, full]);
  assert.equal(partitioned.bookedFeatured?.id, 'ses-1');
  assert.deepEqual(
    partitioned.moreSessions.map((s) => s.id),
    ['ses-2', 'ses-3']
  );

  const identity = resolveTrainerIdentity(
    'soren',
    [
      {
        id: 'tr-1',
        name: 'soren',
        rank: 'SS',
        specialty: 'Spacing',
        avatarUrl: '/assets/soren.jpg',
        availability: 'Accepting Requests',
        sessionsHosted: 24,
      },
    ],
    [
      {
        id: 'mem-soren',
        displayName: 'soren',
        discordHandle: 'soren.ac',
        orgRole: 'Academy Trainer',
        combatRank: 'SS',
      } as MemberRecord,
    ]
  );
  assert.equal(identity.memberId, 'mem-soren');
  assert.equal(identity.avatarUrl, '/assets/soren.jpg');
  assert.equal(formatAcademyDate('2026-12-05'), 'dec 5');
});

test('Arena navigation replaces Challenges with Ladder and preserves exact 5-item order', () => {
  const memberCats = getVisibleCategories('member');
  const arena = memberCats.find((c) => c.id === 'arena');
  assert.ok(arena);
  assert.deepEqual(
    arena.items.map((item) => item.label),
    ['Combat', 'Academy', 'Rankings', 'Ladder', 'Events']
  );
  assert.equal(getPathForRoute('ladder'), '/ladder');
  assert.equal(resolveRouteFromPath('/ladder'), 'ladder');
  assert.equal(resolveRouteFromPath('/challenges'), 'ladder');
  assert.equal(resolveRouteFromPath('/rankings'), 'rankings');
});

test('ladder header copy responds accurately to default, first-place, and unplaced states', () => {
  const normal = getLadderHeaderCopy(4, 'S');
  assert.equal(normal.state, 'default');
  assert.equal(normal.heading, "someone's in ur way.");
  assert.equal(normal.subtitle, 'might wanna do something about that.');

  const champion = getLadderHeaderCopy(1, 'S');
  assert.equal(champion.state, 'first-place');
  assert.equal(champion.heading, 'well, now what?');
  assert.equal(champion.subtitle, "everyone's looking at u now.");

  const unplaced = getLadderHeaderCopy(null, 'S');
  assert.equal(unplaced.state, 'unplaced');
  assert.equal(unplaced.heading, 'somewhere to start.');
  assert.match(unplaced.subtitle, /placement/i);
});

test('ladder eligibility enforces adjacent rank duels, approved absences, cooldowns, and configurable reach', () => {
  const standings = buildInitialRankLadders(DEMO_MEMBERS);
  const rankS = standings.S;
  const rev = rankS.find((e) => e.memberId === 'mem-rev');
  const nyx = rankS.find((e) => e.position === 3);
  const ren = rankS.find((e) => e.position === 2);
  const veyra = rankS.find((e) => e.availability === 'on-leave');
  assert.ok(rev && nyx && ren && veyra);
  assert.equal(rev.position, 4);

  const direct = evaluateDuelEligibility({
    entries: rankS,
    challengerId: rev.id,
    targetId: nyx.id,
    activeDuels: [],
  });
  assert.equal(direct.eligible, true);

  const tooFar = evaluateDuelEligibility({
    entries: rankS,
    challengerId: rev.id,
    targetId: ren.id,
    activeDuels: [],
  });
  assert.equal(tooFar.eligible, false);
  assert.equal(tooFar.code, 'out-of-reach');

  const widened = evaluateDuelEligibility({
    entries: rankS,
    challengerId: rev.id,
    targetId: ren.id,
    activeDuels: [],
    policy: { ...DEFAULT_LADDER_POLICY, maxChallengeReach: 2 },
  });
  assert.equal(widened.eligible, true);

  const onLeaveCheck = evaluateDuelEligibility({
    entries: rankS,
    challengerId: 'lad-s-8',
    targetId: veyra.id,
    activeDuels: [],
  });
  assert.equal(onLeaveCheck.eligible, false);
  assert.equal(onLeaveCheck.code, 'target-on-leave');

  const duplicate = evaluateDuelEligibility({
    entries: rankS,
    challengerId: rev.id,
    targetId: nyx.id,
    activeDuels: [
      {
        id: 'ld-active',
        rank: 'S',
        challengerId: rev.id,
        challengerName: rev.displayName,
        challengerPosition: 4,
        defenderId: nyx.id,
        defenderName: nyx.displayName,
        defenderPosition: 3,
        format: 'Best of 3',
        createdAt: '2026-12-10',
        status: 'Scheduled',
      },
    ],
  });
  assert.equal(duplicate.eligible, false);
  assert.equal(duplicate.code, 'active-duel-exists');
});

test('verified ladder victory exchanges positions without changing combat rank, while defeat preserves standings', () => {
  const standings = buildInitialRankLadders(DEMO_MEMBERS);
  const rev = standings.S.find((e) => e.memberId === 'mem-rev')!;
  const nyx = findNextOpponent(standings.S, rev.id)!;
  assert.equal(rev.position, 4);
  assert.equal(nyx.position, 3);

  const duel = {
    id: 'ld-swap',
    rank: 'S' as const,
    challengerId: rev.id,
    challengerName: rev.displayName,
    challengerPosition: 4,
    defenderId: nyx.id,
    defenderName: nyx.displayName,
    defenderPosition: 3,
    format: 'Best of 3' as const,
    createdAt: '2026-12-10',
    status: 'Scheduled' as const,
  };

  const afterDefeat = applyVerifiedDuelOutcome({
    standings,
    duel,
    winnerId: nyx.id,
  });
  assert.equal(afterDefeat.S.find((e) => e.id === rev.id)?.position, 4);
  assert.equal(afterDefeat.S.find((e) => e.id === nyx.id)?.position, 3);

  const afterWin = applyVerifiedDuelOutcome({
    standings,
    duel,
    winnerId: rev.id,
  });
  const newRev = afterWin.S.find((e) => e.id === rev.id)!;
  const newNyx = afterWin.S.find((e) => e.id === nyx.id)!;
  assert.equal(newRev.position, 3);
  assert.equal(newRev.rank, 'S');
  assert.equal(newRev.movementDelta, 1);
  assert.equal(newNyx.position, 4);
  assert.equal(newNyx.movementDelta, -1);

  const nearby = buildNearbyLadderSlice({
    rankEntries: standings.S,
    currentEntryId: rev.id,
    expanded: false,
  });
  assert.equal(nearby.spotsFromFirst, 3);
  assert.equal(nearby.leaderEntry?.position, 1);
  assert.equal(nearby.hasHiddenEntries, true);

  const full = buildNearbyLadderSlice({
    rankEntries: standings.S,
    currentEntryId: rev.id,
    expanded: true,
  });
  assert.equal(full.entries.length, standings.S.length);
  assert.equal(full.hasHiddenEntries, false);
});

test('clan-wide rankings order by combat rank then rank-ladder placement, preserve overall positions on filter, and redact Rank X', () => {
  const standings = buildInitialRankLadders(DEMO_MEMBERS);
  const rows = buildClanRankings({
    members: DEMO_MEMBERS,
    ladderStandings: standings,
    currentMemberId: 'mem-rev',
  });

  // Highest combat rank first: X -> SSS -> SS -> S -> A -> A -> B -> C -> D
  assert.equal(rows[0].combatRank, 'X');
  assert.equal(rows[0].overallPosition, 1);
  assert.equal(rows[0].isClassified, true);
  assert.equal(rows[0].winRate, undefined);
  assert.equal(rows[0].rankLadderPosition, null);

  assert.equal(rows[1].combatRank, 'SSS');
  assert.equal(rows[1].overallPosition, 2);

  const revRow = rows.find((r) => r.memberId === 'mem-rev')!;
  assert.equal(revRow.isCurrentMember, true);
  assert.equal(revRow.combatRank, 'S');
  assert.equal(revRow.overallPosition, 4);
  assert.equal(revRow.rankLadderPosition, 4);

  // Filtering by Rank S preserves rev's authoritative overall position (#4)
  const filteredS = filterClanRankings(rows, 'S', '');
  assert.equal(filteredS.length, 1);
  assert.equal(filteredS[0].overallPosition, 4);

  // Searching blocks confidential provost lookup
  assert.equal(filterClanRankings(rows, 'ALL', 'provost').length, 0);

  // Top three extraction
  const top3 = extractTopThree(rows);
  assert.equal(top3.length, 3);
  assert.deepEqual(
    top3.map((r) => r.overallPosition),
    [1, 2, 3]
  );
});

test('events filtering, personality copy, capacity math, bracket member path, and non-elimination formats stay accurate', () => {
  assert.equal(getEventPersonalityCopy('Monthly Championship'), 'friendships may not survive the brackets.');
  assert.equal(getEventPersonalityCopy('Weekly Trial'), "let's see if all that training did anything.");
  assert.equal(getEventPersonalityCopy('Clan War'), 'alr boys, lock in.');

  assert.equal(filterEventsByTab(DEMO_EVENTS, 'all').length, 4);
  assert.equal(filterEventsByTab(DEMO_EVENTS, 'upcoming').length, 3);
  assert.equal(filterEventsByTab(DEMO_EVENTS, 'ongoing').length, 0);
  assert.equal(filterEventsByTab(DEMO_EVENTS, 'completed').length, 1);

  assert.equal(computeCapacityPercent(14, 16), 88);
  assert.equal(computeCapacityPercent(0, 0), 0);

  const championship = DEMO_EVENTS[0];
  assert.equal(getEventFormatKind(championship), 'single-elim');
  assert.equal(getEventFormatKind(DEMO_EVENTS[1]), 'swiss');
  assert.equal(getEventFormatKind(DEMO_EVENTS[2]), 'relay');

  assert.equal(doesBracketMatchIncludeMember(championship.bracket![1], 'rev'), true);
  assert.equal(doesBracketMatchIncludeMember(championship.bracket![0], 'rev'), false);

  const resolved = resolveEventParticipant('kestrel (SSS)', DEMO_MEMBERS);
  assert.equal(resolved.memberId, 'mem-kestrel');
  assert.ok(resolved.avatarUrl);
});

test('missions evaluation separates Ready to claim, Claimed, In progress, and Awaiting verification states cleanly', () => {
  const evaluated = evaluateMissions({
    definitions: MISSION_DEFINITIONS,
    claimedMissionIds: ['mis-d-drill'],
    checkedInToday: false,
    dailyStreak: 4,
    matches: [
      {
        id: 'm1',
        date: '2026-12-06',
        opponentName: 'vale',
        opponentRank: 'A',
        mode: 'Weekly Trial',
        result: 'Win',
        score: '3 - 1',
        verifiedBy: 'mira',
      },
    ],
    matchesPlayedTotal: 48,
    trainingSessions: [],
    events: DEMO_EVENTS,
    memberSubmissions: [
      {
        id: 's1',
        memberId: 'mem-rev',
        memberName: 'rev',
        questTitle: 'Mentorship',
        proofReference: 'ref-1',
        notes: '',
        submittedAt: '2026-12-09',
        status: 'Pending Review',
      },
    ],
  });

  assert.equal(evaluated.find((m) => m.id === 'mis-d-checkin')?.state, 'Available');
  assert.equal(evaluated.find((m) => m.id === 'mis-d-spar')?.state, 'Ready to claim');
  assert.equal(evaluated.find((m) => m.id === 'mis-d-drill')?.state, 'Claimed');
  assert.equal(evaluated.find((m) => m.id === 'mis-w-streak')?.state, 'In progress');
  assert.equal(evaluated.find((m) => m.id === 'mis-s-veteran')?.state, 'Awaiting verification');

  assert.equal(
    formatMissionReward(MISSION_DEFINITIONS[0]),
    '+60 zt · +150 season xp'
  );

  assert.equal(getMissionCategoryCopy([]).bannerCopy, 'surprisingly, nothing to do.');
  assert.equal(
    getMissionCategoryCopy([
      { ...MISSION_DEFINITIONS[0], progress: 1, state: 'Claimed' },
    ]).bannerCopy,
    'alr go outside now.'
  );
});

test('battle pass season XP progression, free/premium tile states, claimable queue, and milestone copy behave accurately', () => {
  assert.equal(BATTLE_PASS_TIERS.length, BATTLE_PASS_SEASON.totalTiers);

  // 2850 Season XP at 500 XP/tier -> Level 6, 350/500 XP into Level 6, 150 XP to Level 7
  const prog = computeSeasonProgress(2850);
  assert.equal(prog.currentTier, 6);
  assert.equal(prog.xpIntoCurrentTier, 350);
  assert.equal(prog.xpToNextTier, 150);
  assert.equal(prog.tierProgressPercent, 70);
  assert.equal(prog.isMaxTier, false);
  assert.equal(getBattlePassMilestoneCopy(prog), 'another one down.');

  // Mid-season & max-tier copy
  const mid = computeSeasonProgress(7500);
  assert.equal(mid.currentTier, 16);
  assert.equal(getBattlePassMilestoneCopy(mid), 'did u even leave the house?');

  const max = computeSeasonProgress(20000);
  assert.equal(max.currentTier, 30);
  assert.equal(max.isMaxTier, true);
  assert.equal(getBattlePassMilestoneCopy(max), 'alr that was quite the commitment.');

  // Tile states with tiers 1..4 claimed on Free, Premium not unlocked
  assert.equal(
    evaluateTrackTileState({
      tier: 4,
      track: 'free',
      currentTier: 6,
      claimedFreeTiers: [1, 2, 3, 4],
      claimedPremiumTiers: [],
      premiumUnlocked: false,
    }),
    'claimed'
  );
  assert.equal(
    evaluateTrackTileState({
      tier: 5,
      track: 'free',
      currentTier: 6,
      claimedFreeTiers: [1, 2, 3, 4],
      claimedPremiumTiers: [],
      premiumUnlocked: false,
    }),
    'ready'
  );
  assert.equal(
    evaluateTrackTileState({
      tier: 7,
      track: 'free',
      currentTier: 6,
      claimedFreeTiers: [1, 2, 3, 4],
      claimedPremiumTiers: [],
      premiumUnlocked: false,
    }),
    'locked'
  );
  assert.equal(
    evaluateTrackTileState({
      tier: 5,
      track: 'premium',
      currentTier: 6,
      claimedFreeTiers: [1, 2, 3, 4],
      claimedPremiumTiers: [],
      premiumUnlocked: false,
    }),
    'premium-preview'
  );

  const ready = findClaimableRewards({
    currentTier: 6,
    claimedFreeTiers: [1, 2, 3, 4],
    claimedPremiumTiers: [],
    premiumUnlocked: false,
  });
  assert.deepEqual(
    ready.map((r) => r.tier),
    [5, 6]
  );
});

test('achievements catalog reflects real member progression, filters cleanly, and sanitizes hidden entries without leaking requirements', () => {
  const standings = buildInitialRankLadders(DEMO_MEMBERS);
  const rev = DEMO_MEMBERS[0];
  const catalog = buildAchievementCatalog({
    currentMember: rev,
    matches: [
      {
        id: 'm1',
        date: '2026-12-06',
        opponentName: 'vale',
        opponentRank: 'A',
        mode: 'Weekly Trial',
        result: 'Win',
        score: '3 - 1',
        verifiedBy: 'mira',
      },
    ],
    ladderStandings: standings,
    dailyStreak: 4,
    dailyBestStreak: 9,
    events: DEMO_EVENTS,
    meritSubmissions: [],
    seasonXp: 2850,
  });

  assert.equal(catalog.find((a) => a.id === 'ach-first-blood')?.unlocked, true);
  assert.equal(catalog.find((a) => a.id === 'ach-the-climb')?.unlocked, true);
  assert.equal(catalog.find((a) => a.id === 'ach-consistent-ig')?.unlocked, true);
  assert.equal(catalog.find((a) => a.id === 'ach-the-throne')?.unlocked, false);
  assert.equal(catalog.find((a) => a.id === 'ach-built-different')?.unlocked, false);
  assert.equal(catalog.find((a) => a.id === 'ach-built-different')?.progress, 6);

  // Hidden locked entries expose strictly '???' and "wouldn't u like to know."
  const hiddenLocked = catalog.filter((a) => a.hidden && !a.unlocked);
  assert.ok(hiddenLocked.length >= 2);
  for (const h of hiddenLocked) {
    assert.equal(h.title, '???');
    assert.equal(h.requirement, "wouldn't u like to know.");
    assert.equal(h.rewardTitle, undefined);
  }

  const combatOnly = filterAchievementsByCategory(catalog, 'combat');
  assert.ok(combatOnly.every((a) => a.category === 'combat'));
  // Unlocked come before locked and hidden
  assert.equal(combatOnly[0].unlocked, true);
  assert.equal(combatOnly[combatOnly.length - 1].hidden, true);

  const summary = computeCollectionSummary(catalog);
  assert.equal(summary.totalCount, catalog.length);
  assert.ok(summary.unlockedCount >= 5);
  assert.ok(summary.mostRecent?.unlocked);
  assert.equal(formatAchievementDate('2026-11-01'), 'nov 1, 2026');
});

test('personal economy logic enforces redemption eligibility, duplicate protection, equip guards, wallet grouping, and reward filtering', () => {
  const halo = DEMO_COSMETIC_CATALOG.find((c) => c.id === 'cos-frame-obsidian-halo')!;
  const solstice = DEMO_COSMETIC_CATALOG.find((c) => c.id === 'cos-frame-solstice-rim')!;
  const apexCaliper = DEMO_COSMETIC_CATALOG.find((c) => c.id === 'cos-frame-apex-caliper')!;
  const ownedTheme = DEMO_COSMETIC_CATALOG.find((c) => c.id === 'cos-theme-brushed-graphite')!;

  // Eligible redemption
  const okRes = evaluateRedemption({
    item: halo,
    currentBalance: 2450,
    ownedRecords: INITIAL_OWNED_COSMETICS,
    memberRank: 'S',
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.remainingBalance, 2000);
  assert.equal(okRes.message, 'this would look good on u actually.');

  // Insufficient balance
  const brokeRes = evaluateRedemption({
    item: solstice,
    currentBalance: 2450,
    ownedRecords: INITIAL_OWNED_COSMETICS,
    memberRank: 'S',
  });
  assert.equal(brokeRes.ok, false);
  assert.equal(brokeRes.code, 'insufficient-balance');
  assert.equal(brokeRes.message, 'a little out of budget rn.');

  // Already owned
  const ownedRes = evaluateRedemption({
    item: ownedTheme,
    currentBalance: 2450,
    ownedRecords: INITIAL_OWNED_COSMETICS,
    memberRank: 'S',
  });
  assert.equal(ownedRes.ok, false);
  assert.equal(ownedRes.code, 'already-owned');
  assert.equal(ownedRes.message, 'u already have this btw.');

  // Rank requirement check
  const lowRankRes = evaluateRedemption({
    item: apexCaliper,
    currentBalance: 2450,
    ownedRecords: INITIAL_OWNED_COSMETICS,
    memberRank: 'C',
  });
  assert.equal(lowRankRes.ok, false);
  assert.equal(lowRankRes.code, 'requirement-unmet');

  // Duplicate in-flight idempotency key protection
  const inFlight = new Set(['redeem:mem-rev:cos-frame-obsidian-halo']);
  const dupRes = evaluateRedemption({
    item: halo,
    currentBalance: 2450,
    ownedRecords: INITIAL_OWNED_COSMETICS,
    memberRank: 'S',
    inFlightKeys: inFlight,
    idempotencyKey: 'redeem:mem-rev:cos-frame-obsidian-halo',
  });
  assert.equal(dupRes.ok, false);
  assert.equal(dupRes.code, 'duplicate-request');

  // Equip guards block unowned and expired cosmetics
  assert.equal(
    evaluateEquipEligibility({
      itemId: halo.id,
      catalog: DEMO_COSMETIC_CATALOG,
      ownedRecords: INITIAL_OWNED_COSMETICS,
    }).code,
    'not-owned'
  );
  assert.equal(
    evaluateEquipEligibility({
      itemId: ownedTheme.id,
      catalog: DEMO_COSMETIC_CATALOG,
      ownedRecords: INITIAL_OWNED_COSMETICS,
    }).ok,
    true
  );
  assert.equal(
    evaluateEquipEligibility({
      itemId: halo.id,
      catalog: DEMO_COSMETIC_CATALOG,
      ownedRecords: [{ itemId: halo.id, acquiredAt: '2026-10-01', source: 'Shop', expired: true }],
    }).code,
    'expired'
  );

  // Catalog filter, transaction filter & date grouping, reward filter
  assert.ok(filterShopCatalog(DEMO_COSMETIC_CATALOG, 'frames').every((i) => i.category === 'frames'));
  assert.ok(filterTransactions(INITIAL_TOKEN_TRANSACTIONS, 'spent').every((t) => t.direction === 'spent'));
  const grouped = groupTransactionsByDate(INITIAL_TOKEN_TRANSACTIONS);
  assert.ok(grouped.length >= 3);
  assert.ok(grouped[0].dateIso >= grouped[1].dateIso);
  assert.equal(getRewardStatusCopy('Approved'), 'well, that worked out.');
  assert.equal(getRewardStatusCopy('Paid'), 'would u look at that.');
  assert.equal(getRewardStatusCopy('Pending'), 'now we wait.');
  assert.equal(
    filterRewardsByTab(
      [
        {
          id: 'r1',
          title: 'T',
          source: 'S',
          category: 'Event Placement',
          amountLabel: '500 R$',
          numericEstimate: 500,
          status: 'Pending',
          recordedAt: '2026-12-01',
          referenceCode: 'R-1',
        },
      ],
      'pending'
    ).length,
    1
  );
});

test('community and legacy logic enforces privacy, directory cosmetics, FLIP geometry, and archive states', () => {
  // Clan Info: verified structure has no discontinued Divisions and all 7 system guides point to real routes
  assert.ok(ORG_STRUCTURE_NODES.some((n) => n.id === 'provost-directorate'));
  assert.equal(
    ORG_STRUCTURE_NODES.some((n) => n.title.toLowerCase().includes('division')),
    false
  );
  assert.equal(HOW_THINGS_WORK_ITEMS.length, 7);
  assert.ok(CLAN_RULES_SECTIONS.length >= 4);

  // Member Directory: blocks provost queries, strips confidential flags, orders by rank desc
  const provostSearch = filterDirectoryMembers({
    members: DEMO_MEMBERS,
    query: 'provost',
    rankFilter: 'ALL',
    roleFilter: 'ALL',
    standingFilter: 'ALL',
  });
  assert.equal(provostSearch.length, 0);

  const allPublic = filterDirectoryMembers({
    members: DEMO_MEMBERS,
    query: '',
    rankFilter: 'ALL',
    roleFilter: 'ALL',
    standingFilter: 'ALL',
  });
  assert.equal(allPublic.length, DEMO_MEMBERS.length);
  assert.equal(allPublic[0].combatRank, 'X');
  assert.equal(allPublic[1].combatRank, 'SSS');

  // Empty copy distinguishes search miss vs empty filter category
  assert.equal(
    getDirectoryEmptyCopy({ query: 'nobody123', hasActiveFilters: false }).heading,
    "bro doesn't exist."
  );
  assert.equal(
    getDirectoryEmptyCopy({ query: '', hasActiveFilters: true }).heading,
    'nobody here rn.'
  );

  // New member detection flags probationary / recent joins
  const orion = DEMO_MEMBERS.find((m) => m.id === 'mem-orion')!;
  const kestrel = DEMO_MEMBERS.find((m) => m.id === 'mem-kestrel')!;
  assert.equal(isNewDirectoryMember(orion, '2026-12-11'), true);
  assert.equal(isNewDirectoryMember(kestrel, '2026-12-11'), false);

  // Live cosmetic sync for current member & privacy redaction for Rank X
  const rev = DEMO_MEMBERS.find((m) => m.id === 'mem-rev')!;
  const vexis = DEMO_MEMBERS.find((m) => m.id === 'mem-vexis')!;
  const revCos = resolveMemberPublicCosmetics({
    member: rev,
    currentMemberId: rev.id,
    currentEquipped: {
      frame: 'frame-obsidian-halo',
      title: 'quietly ranked',
      background: 'theme-brushed-graphite',
      effect: 'effect-rim-luminance',
    },
  });
  assert.equal(revCos.frameValue, 'frame-obsidian-halo');
  assert.equal(revCos.titleValue, 'quietly ranked');
  const vexisCos = resolveMemberPublicCosmetics({
    member: vexis,
    currentMemberId: rev.id,
    currentEquipped: { frame: null, title: null, background: null, effect: null },
  });
  assert.equal(vexisCos.titleValue, null);

  // FLIP geometry delta math handles valid & degenerate rects safely
  const validFlip = computeFlipDelta(
    { left: 100, top: 200, width: 200, height: 100 },
    { left: 300, top: 100, width: 400, height: 200 }
  );
  assert.equal(validFlip.valid, true);
  assert.equal(validFlip.dx, -300);
  assert.equal(validFlip.dy, 50);
  assert.equal(validFlip.scaleX, 0.5);
  assert.equal(validFlip.scaleY, 0.5);
  assert.equal(
    computeFlipDelta({ left: 0, top: 0, width: 0, height: 10 }, { left: 0, top: 0, width: 10, height: 10 }).valid,
    false
  );

  // Hall of Legends empty state vs populated demo archive
  const emptyHall = resolveHallOfLegendsState([]);
  assert.equal(emptyHall.isEmpty, true);
  assert.equal(emptyHall.emptyHeading, 'history is still being written.');
  assert.equal(emptyHall.emptySubtext, 'nothing to put here until someone earns it.');
  assert.equal(resolveHallOfLegendsState(DEMO_LEGEND_INDUCTEES).isEmpty, false);
  assert.ok(DEMO_LEGEND_INDUCTEES.every((l) => l.isDemoArchive));

  // Championship season filtering & History era filtering
  assert.ok(filterChampionshipsBySeason(DEMO_CHAMPIONSHIP_RECORDS, '2026').every((c) => c.seasonYear === '2026'));
  assert.ok(filterChampionshipsBySeason(DEMO_CHAMPIONSHIP_RECORDS, '2025').every((c) => c.seasonYear === '2025'));
  assert.ok(filterHistoryByEra(ZENYTH_HISTORY_MILESTONES, 'academy').every((m) => m.era === 'academy'));
});

test('artistic member directory extracts restrained avatar atmospheres, falls back to neutral graphite, and assigns motifs selectively', () => {
  // Empty / pure-white buffer falls back cleanly to neutral graphite (never arbitrary rainbow)
  assert.deepEqual(extractAtmosphereFromRgbaBuffer([]), NEUTRAL_GRAPHITE_ATMOSPHERE);
  const pureWhite = new Uint8ClampedArray([255, 255, 255, 255, 252, 252, 252, 255]);
  assert.equal(extractAtmosphereFromRgbaBuffer(pureWhite).isExtracted, false);

  // Mixed teal/slate portrait pixels with white margin extract teal hue while ignoring white borders
  const tealWithWhiteMargin = new Uint8ClampedArray([
    255, 255, 255, 255,
    255, 255, 255, 255,
    34, 96, 108, 255,
    38, 104, 118, 255,
    42, 88, 96, 255,
  ]);
  const extracted = extractAtmosphereFromRgbaBuffer(tealWithWhiteMargin);
  assert.equal(extracted.isExtracted, true);
  assert.ok(extracted.hue !== null && extracted.hue >= 170 && extracted.hue <= 210);
  assert.ok(extracted.dark.baseWash.includes('hsla('));
  assert.ok(extracted.light.baseWash.includes('hsla('));

  // Even a hyper-saturated input is clamped into dark desaturated graphite-compatible ranges
  const clamped = buildRestrainedAtmosphere({ h: 12, s: 100, l: 55 });
  assert.ok(clamped.dark.baseWash.includes('28%'));
  assert.ok(clamped.light.baseWash.includes('20%'));

  // Selective art composition does not stamp every decorative technique onto every card
  const kestrelArt = resolveMemberArtComposition({
    member: { combatRank: 'SSS', orgRole: 'Lead Tactician', avatarUrl: '/avatar.jpg' },
    cosmetics: { frameValue: 'frame-solstice-rim', titleValue: 'zenith', themeValue: null, effectValue: null },
    hasExtractedAtmosphere: true,
  });
  assert.equal(kestrelArt.showConcentricRings, true);
  assert.equal(kestrelArt.showRankWatermark, false);

  const revArt = resolveMemberArtComposition({
    member: { combatRank: 'S', orgRole: 'Core Member', avatarUrl: '/rev.jpg' },
    cosmetics: { frameValue: null, titleValue: 'trial', themeValue: null, effectValue: null },
    hasExtractedAtmosphere: true,
  });
  assert.equal(revArt.showRankWatermark, true);
  assert.equal(revArt.showConcentricRings, false);

  const vexisArt = resolveMemberArtComposition({
    member: { combatRank: 'X', orgRole: 'Senior Member' },
    cosmetics: { frameValue: null, titleValue: null, themeValue: null, effectValue: null },
    hasExtractedAtmosphere: false,
  });
  assert.equal(vexisArt.isClassifiedMonolith, true);
});

test('connected overview computes shared FLIP flights, suppresses Overview entrance on return, advances daily track on confirmed claims, and filters Up Next cleanly', () => {
  // Circular avatar flight preserves uniform aspect ratio
  const avatarFlight = computeSharedElementFlight(
    { left: 40, top: 80, width: 72, height: 72, borderRadius: '9999px' },
    { left: 160, top: 200, width: 96, height: 96, borderRadius: '9999px' },
    { preserveAspect: true }
  );
  assert.equal(avatarFlight.shouldAnimate, true);
  assert.equal(avatarFlight.scaleX, avatarFlight.scaleY);
  assert.ok(avatarFlight.dx < 0 && avatarFlight.dy < 0);

  // Zero-size / stationary rects do not trigger invalid flights
  assert.equal(
    computeSharedElementFlight(
      { left: 0, top: 0, width: 0, height: 0, borderRadius: '0px' },
      { left: 10, top: 10, width: 100, height: 100, borderRadius: '0px' }
    ).shouldAnimate,
    false
  );

  // Returning to Overview NEVER replays entrance animation
  assert.deepEqual(
    resolveOverviewEntrancePolicy({
      fromRoute: 'profile',
      toRoute: 'overview',
      hasVisitedOverview: true,
      hasSharedMatch: false,
      reducedMotion: false,
    }),
    { animateEntrance: false, direction: 'none' }
  );
  // Shared match suppresses generic page pop-in
  assert.deepEqual(
    resolveOverviewEntrancePolicy({
      fromRoute: 'overview',
      toRoute: 'daily-rewards',
      hasVisitedOverview: true,
      hasSharedMatch: true,
      reducedMotion: false,
    }),
    { animateEntrance: false, direction: 'none' }
  );
  // Unmatched forward navigation uses restrained directional entrance
  assert.deepEqual(
    resolveOverviewEntrancePolicy({
      fromRoute: 'overview',
      toRoute: 'shop',
      hasVisitedOverview: true,
      hasSharedMatch: false,
      reducedMotion: false,
    }),
    { animateEntrance: true, direction: 'forward' }
  );

  // Daily progression bar advances strictly on confirmed claim (4 days claimed -> 3/6 = 0.5; after day 5 claim -> 4/6 = 0.666...)
  const beforeClaim = buildDailyRewardTrack(4, false);
  const afterClaim = buildDailyRewardTrack(5, true);
  assert.equal(computeTrackProgressPercent(beforeClaim.slots), 3 / 6);
  assert.equal(computeTrackProgressPercent(afterClaim.slots), 4 / 6);

  // Up Next filtering preserves order and resolves real Discord avatars
  const items = buildUpNextItems({
    memberId: 'mem-rev',
    memberName: 'rev',
    challenges: [],
    ladderDuels: [
      {
        id: 'ld-1',
        rank: 'S',
        challengerId: 'lad-s-5',
        challengerName: 'vale',
        challengerPosition: 5,
        defenderId: 'lad-s-4',
        defenderName: 'rev',
        defenderPosition: 4,
        format: 'Best of 3',
        createdAt: '2026-12-10',
        status: 'Pending',
      },
    ],
    evaluations: [],
    events: DEMO_EVENTS,
    trainingSessions: [
      {
        id: 'ses-1',
        title: 'Tempo',
        focus: 'Spacing',
        trainerName: 'soren',
        trainerRank: 'SS',
        scheduledAt: 'Thu 19:00',
        durationMinutes: 60,
        seatsTaken: 4,
        seatLimit: 8,
        recommendedRanks: 'A – SSS',
        enrolled: true,
      },
    ],
    members: DEMO_MEMBERS,
    limit: 6,
  });

  assert.equal(items.length, 3);
  assert.equal(filterUpNextItems(items, 'ladder').length, 1);
  assert.equal(filterUpNextItems(items, 'events').length, 1);
  assert.equal(filterUpNextItems(items, 'academy').length, 1);
  assert.ok(filterUpNextItems(items, 'academy')[0].avatarUrl);
  assert.ok(filterUpNextItems(items, 'events')[0].eventId);
});

test('consolidated physical motion system computes bounded origin deltas, Genie popover anchors, and FLIP displacements safely', () => {
  const viewport = { width: 1440, height: 900 };

  // Canonical timing discipline: press <= 100ms, close faster than expand
  assert.ok(MOTION_TOKENS.duration.press <= 100);
  assert.ok(MOTION_TOKENS.duration.close < MOTION_TOKENS.duration.expand);
  assert.ok(MOTION_TOKENS.duration.genieClose < MOTION_TOKENS.duration.genie);

  // Viewport visibility check accepts visible rects and rejects off-screen / degenerate rects
  assert.equal(
    isRectVisibleInViewport({ left: 120, top: 240, width: 200, height: 64 }, viewport),
    true
  );
  assert.equal(
    isRectVisibleInViewport({ left: 120, top: -400, width: 200, height: 64 }, viewport),
    false
  );
  assert.equal(
    isRectVisibleInViewport({ left: 120, top: 240, width: 0, height: 64 }, viewport),
    false
  );

  // Center modal origin delta travels from triggering card toward center resting rect with dignified scale
  const cardOrigin = { left: 160, top: 520, width: 280, height: 180 };
  const modalTarget = { left: 460, top: 210, width: 520, height: 480 };
  const centerDelta = computeOriginSurfaceDelta(cardOrigin, modalTarget, viewport, 'center');
  assert.equal(centerDelta.hasOrigin, true);
  assert.ok(centerDelta.dx < 0, 'origin to the left of center produces negative starting dx');
  assert.ok(centerDelta.dy > 0, 'origin below center produces positive starting dy');
  assert.ok(centerDelta.scaleX >= 0.56 && centerDelta.scaleX <= 0.96);
  assert.ok(centerDelta.scaleY >= 0.52 && centerDelta.scaleY <= 0.96);

  // Right drawer origin delta stays composed and bounded
  const drawerTarget = { left: 980, top: 0, width: 460, height: 900 };
  const drawerDelta = computeOriginSurfaceDelta(cardOrigin, drawerTarget, viewport, 'drawer-right');
  assert.equal(drawerDelta.hasOrigin, true);
  assert.ok(drawerDelta.dx < 0);
  assert.ok(drawerDelta.scaleX >= 0.76 && drawerDelta.scaleX <= 0.95);
  assert.ok(drawerDelta.scaleY >= 0.72 && drawerDelta.scaleY <= 0.94);

  // Off-screen or unmounted origin falls back cleanly without harsh jump
  const offscreenFallback = computeOriginSurfaceDelta(
    { left: 100, top: -900, width: 120, height: 40 },
    modalTarget,
    viewport,
    'center'
  );
  assert.equal(offscreenFallback.hasOrigin, false);
  assert.equal(offscreenFallback.dx, 0);
  assert.ok(offscreenFallback.scaleX >= 0.95);

  const drawerFallback = computeOriginSurfaceDelta(null, drawerTarget, viewport, 'drawer-right');
  assert.equal(drawerFallback.hasOrigin, false);
  assert.ok(drawerFallback.dx > 0 && drawerFallback.dx <= 48);

  // Genie popover geometry anchors beneath topbar triggers and above bottom triggers
  const topTrigger = { left: 1220, top: 18, width: 140, height: 40 };
  const dropPanel = { left: 1120, top: 68, width: 240, height: 220 };
  const belowGenie = computeGeniePopoverGeometry(topTrigger, dropPanel, viewport);
  assert.equal(belowGenie.hasOrigin, true);
  assert.equal(belowGenie.originYPercent, 0);
  assert.ok(belowGenie.originXPercent >= 10 && belowGenie.originXPercent <= 90);
  assert.ok(belowGenie.startDy < 0);
  assert.ok(belowGenie.startScaleX >= 0.48 && belowGenie.startScaleX <= 0.86);

  const bottomTrigger = { left: 200, top: 820, width: 120, height: 40 };
  const upPanel = { left: 180, top: 560, width: 260, height: 240 };
  const aboveGenie = computeGeniePopoverGeometry(bottomTrigger, upPanel, viewport);
  assert.equal(aboveGenie.hasOrigin, true);
  assert.equal(aboveGenie.originYPercent, 100);
  assert.ok(aboveGenie.startDy > 0);

  // FLIP item delta ignores sub-pixel jitter and huge cross-page jumps while animating real reorders
  assert.equal(
    computeFlipItemDelta(
      { left: 100, top: 200, width: 300, height: 70 },
      { left: 100.5, top: 200.5, width: 300, height: 70 }
    ).shouldAnimate,
    false
  );
  const swapDelta = computeFlipItemDelta(
    { left: 100, top: 280, width: 300, height: 70 },
    { left: 100, top: 200, width: 300, height: 70 }
  );
  assert.equal(swapDelta.shouldAnimate, true);
  assert.equal(swapDelta.dx, 0);
  assert.equal(swapDelta.dy, 80);
  assert.equal(
    computeFlipItemDelta(
      { left: 100, top: 1200, width: 300, height: 70 },
      { left: 100, top: 100, width: 300, height: 70 }
    ).shouldAnimate,
    false
  );
});


