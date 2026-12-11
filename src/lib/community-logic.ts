import type { CombatRank, MemberRecord, RouteId, ZenythEvent } from '../types/zenyth';
import { GENERATED_ASSETS } from '../data/demo-fixtures';
import { compareRanks, sanitizePublicMember } from './zenyth-logic';

/* ==========================================================================
   01 — CLAN INFORMATION DATA & TYPES
   ========================================================================== */

export type ClanInfoTab = 'about' | 'structure' | 'systems' | 'rules';

export const CLAN_INFO_TABS: Array<{ key: ClanInfoTab; label: string }> = [
  { key: 'about', label: 'about zenyth' },
  { key: 'structure', label: 'our structure' },
  { key: 'systems', label: 'how things work' },
  { key: 'rules', label: 'rules & standards' },
];

export interface OrgStructureNode {
  id: string;
  title: string;
  subtitle: string;
  tier: 'apex' | 'pillar' | 'foundation';
  summary: string;
  responsibilities: string[];
  publicNote?: string;
  route?: RouteId;
  routeLabel?: string;
}

/**
 * Verified public organizational hierarchy of Zenyth.
 * Deliberately excludes discontinued Divisions and never discloses confidential Provost identities or internal permissions.
 */
export const ORG_STRUCTURE_NODES: OrgStructureNode[] = [
  {
    id: 'command-leadership',
    title: 'command leadership',
    subtitle: 'founder & operational officers',
    tier: 'apex',
    summary:
      'Sets long-term competitive direction, approves major clan events, oversees recruitment standards, and maintains operational continuity across Zenyth.',
    responsibilities: [
      'Maintains the official Zenyth charter, seasonal calendar, and competitive circuit structure.',
      'Approves verified member onboarding, major roster transitions, and inter-clan scheduling.',
      'Ensures administrative actions remain logged and accountable across the platform.',
    ],
  },
  {
    id: 'competitive-circuit',
    title: 'competitive circuit',
    subtitle: 'ranks d–sss · evaluation panel · ladders',
    tier: 'pillar',
    summary:
      'The verified competitive backbone of Zenyth. Authorized Rank Testers evaluate promotions from D through upper tiers while rank-specific ladders and circuits keep competition active.',
    responsibilities: [
      'Conducts structured rank evaluations with documented match notes and verification.',
      'Maintains rank-specific ladders so members compete against peers within their verified bracket.',
      'Hosts Weekly Trials, Monthly Championships, and inter-clan exhibition bouts.',
    ],
    route: 'combat',
    routeLabel: 'open combat',
  },
  {
    id: 'zenyth-academy',
    title: 'zenyth academy',
    subtitle: 'trainers · drill cohorts · mentorship',
    tier: 'pillar',
    summary:
      'Dedicated player development led by verified Academy Trainers. Built to help newer and mid-tier members sharpen fundamentals and prepare for rank evaluations.',
    responsibilities: [
      'Runs scheduled group drills covering spacing, neutral control, adaptation, and match review.',
      'Accepts targeted 1-on-1 training requests paired with available trainers.',
      'Curates study notes and tactical breakdowns for verified clan members.',
    ],
    route: 'academy',
    routeLabel: 'open academy',
  },
  {
    id: 'provost-directorate',
    title: 'provost directorate',
    subtitle: 'integrity & conduct oversight',
    tier: 'pillar',
    summary:
      'Operates independently from ordinary operational management to handle sensitive conduct reviews, competitive integrity inquiries, and credential verification audits.',
    responsibilities: [
      'Reviews formal conduct and competitive integrity reports under strict confidentiality.',
      'Operates with isolated access controls separate from standard clan leadership tools.',
    ],
    publicNote:
      'To protect impartiality, Provost staffing, internal assignments, and active case records are not publicly disclosed.',
  },
  {
    id: 'verified-roster',
    title: 'verified member roster',
    subtitle: 'core members · contenders · initiates',
    tier: 'foundation',
    summary:
      'Every verified Zenyth member with linked Discord and Roblox identities. Members progress through active participation across Arena, Academy, Missions, and Community events.',
    responsibilities: [
      'Represent Zenyth with sportsmanship in official events, ladders, and public lobbies.',
      'Participate in seasonal circuits, Academy cohorts, and verified community activities.',
    ],
    route: 'members',
    routeLabel: 'browse directory',
  },
];

export interface ClanSystemGuide {
  id: string;
  iconKey:
    | 'ranks'
    | 'ladder'
    | 'academy'
    | 'events'
    | 'missions'
    | 'economy'
    | 'rewards';
  title: string;
  shortLine: string;
  details: string;
  route: RouteId;
  routeLabel: string;
}

export const HOW_THINGS_WORK_ITEMS: ClanSystemGuide[] = [
  {
    id: 'sys-ranks',
    iconKey: 'ranks',
    title: 'competitive ranks & evaluations',
    shortLine: 'verified tiers from D through SSS, plus classified Rank X.',
    details:
      'Every member holds an official combat rank verified through structured evaluations overseen by authorized Rank Testers. Evaluations review match execution, decision-making, and consistency rather than single lucky sets.',
    route: 'combat',
    routeLabel: 'go to combat',
  },
  {
    id: 'sys-ladder',
    iconKey: 'ladder',
    title: 'rank-specific ladders',
    shortLine: 'climb within your own rank bracket through verified duels.',
    details:
      'Each competitive rank runs its own internal ladder. Challenge members positioned above you within eligible reach, settle the bout, and swap positions on a verified win—without altering your official combat rank.',
    route: 'ladder',
    routeLabel: 'open ladder',
  },
  {
    id: 'sys-academy',
    iconKey: 'academy',
    title: 'academy training',
    shortLine: 'scheduled drills, VOD feedback, and direct trainer requests.',
    details:
      'Zenyth Academy pairs verified trainers with members looking to refine mechanics or prepare for promotion tests. Join open group sessions or submit a focused training request.',
    route: 'academy',
    routeLabel: 'open academy',
  },
  {
    id: 'sys-events',
    iconKey: 'events',
    title: 'events & championships',
    shortLine: 'weekly trials, monthly championships, and clan wars.',
    details:
      'Official brackets and structured exhibitions run on a regular cadence. Register directly through Events, track live tournament brackets, and build a permanent competitive record.',
    route: 'events',
    routeLabel: 'view events',
  },
  {
    id: 'sys-missions',
    iconKey: 'missions',
    title: 'missions & progression',
    shortLine: 'daily check-ins, seasonal battle pass, and earned distinctions.',
    details:
      'Consistent participation earns Permanent XP, Season XP, and verified Achievements. Daily check-ins, missions, and seasonal tiers track your long-term activity without buying competitive advantages.',
    route: 'merit',
    routeLabel: 'open missions',
  },
  {
    id: 'sys-economy',
    iconKey: 'economy',
    title: 'tokens & cosmetics',
    shortLine: 'earnable zenyth tokens for profile frames, titles, and themes.',
    details:
      'Zenyth Tokens (ZT) are an internal cosmetic currency earned through participation. Redeem them in the Shop to customize your Zenyth profile appearance in Inventory—strictly separate from real money or Robux.',
    route: 'shop',
    routeLabel: 'open shop',
  },
  {
    id: 'sys-rewards',
    iconKey: 'rewards',
    title: 'competitive rewards',
    shortLine: 'verified Robux prize allocations from official placements.',
    details:
      'Official tournament placements and authorized distinctions may carry configured Robux allocations. Every record moves transparently through Pending, Approved, and Paid states in the administrative audit trail.',
    route: 'rewards',
    routeLabel: 'view rewards',
  },
];

export interface ClanRuleSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  clauses: string[];
}

/**
 * Official verified handbook rules — intentionally calm, accurate, and professional.
 * Never rewrite disciplinary standards into comedic copy.
 */
export const CLAN_RULES_SECTIONS: ClanRuleSection[] = [
  {
    id: 'rule-conduct',
    number: '01',
    title: 'Community Conduct & Representation',
    summary:
      'All verified members represent Zenyth inside Discord, official Roblox lobbies, and inter-clan engagements.',
    clauses: [
      'Treat teammates, trainees, opponents, and event marshals with basic respect. Harassment, hate speech, doxxing, or targeted personal attacks result in immediate review.',
      'Do not impersonate Zenyth staff, Rank Testers, Academy Trainers, or Provost personnel through nicknames, profile cosmetics, or external accounts.',
      'Disputes regarding conduct or disciplinary determinations are handled exclusively through authorized channels and the Provost Directorate.',
    ],
  },
  {
    id: 'rule-competitive',
    number: '02',
    title: 'Competitive Integrity & Fair Play',
    summary:
      'Zenyth’s rank hierarchy, ladders, and tournament records rely on honest, verifiable matches.',
    clauses: [
      'Exploits, unauthorized third-party software, account sharing, win-trading, or match manipulation are strictly prohibited.',
      'Rank promotions require completion of an official evaluation verified by an authorized Rank Tester. Unverified casual sets do not alter combat rank.',
      'Ladder duels and tournament sets must be reported accurately. Contested outcomes are reviewed using match logs and available replay evidence.',
    ],
  },
  {
    id: 'rule-standing',
    number: '03',
    title: 'Membership Standing & Leave of Absence',
    summary:
      'Maintaining verified membership requires accurate identity links and clear communication during extended breaks.',
    clauses: [
      'Members must maintain accurate linked Discord and Roblox accounts while holding active roster status.',
      'If you will be unavailable for an extended period, submit a Leave of Absence notice in advance so ladder inactivity and roster standing are protected.',
      'Probationary members complete standard orientation and verification milestones before advancing to full core standing.',
    ],
  },
  {
    id: 'rule-economy',
    number: '04',
    title: 'Economy, Cosmetics & Reward Boundaries',
    summary:
      'Clear separation is maintained between internal cosmetic progression and official competitive prize allocations.',
    clauses: [
      'Zenyth Tokens (ZT) are an internal cosmetic currency only. They cannot be traded between members, withdrawn, or converted into Robux or real currency.',
      'Cosmetics customize presentation on the Zenyth platform only and grant no competitive rank, evaluation, or gameplay advantage.',
      'Competitive Robux allocations are subject to official placement verification and staff approval; pending allocations are not guaranteed until formally approved.',
    ],
  },
];

/* ==========================================================================
   02 — MEMBER DIRECTORY LOGIC & COSMETIC RESOLUTION
   ========================================================================== */

export type DirectoryViewMode = 'grid' | 'list';
export type DirectoryStandingFilter = 'ALL' | 'Active' | 'Probationary';

export const DIRECTORY_VIEW_TABS: Array<{ key: DirectoryViewMode; label: string }> = [
  { key: 'grid', label: 'grid' },
  { key: 'list', label: 'list' },
];

export interface PublicMemberCosmetics {
  frameValue: string | null;
  titleValue: string | null;
  themeValue: string | null;
  effectValue: string | null;
}

/**
 * Confirmed public demo cosmetic loadouts for non-current roster members.
 * Never impersonates official staff roles or alters verified combat rank.
 */
const DEMO_MEMBER_PUBLIC_COSMETICS: Record<string, PublicMemberCosmetics> = {
  'mem-kestrel': {
    frameValue: 'frame-porcelain-arc',
    titleValue: 'zenith distinction',
    themeValue: 'theme-warm-alabaster',
    effectValue: 'effect-rim-luminance',
  },
  'mem-soren': {
    frameValue: 'frame-obsidian-halo',
    titleValue: 'academy mentor',
    themeValue: 'theme-brushed-graphite',
    effectValue: 'effect-soft-refraction',
  },
  'mem-mira': {
    frameValue: 'frame-monolith-veil',
    titleValue: 'evaluation panel',
    themeValue: null,
    effectValue: 'effect-matte-grain',
  },
  'mem-vale': {
    frameValue: null,
    titleValue: 'quietly ranked',
    themeValue: 'theme-midnight-horizon',
    effectValue: null,
  },
  'mem-kael': {
    frameValue: null,
    titleValue: 'still warming up',
    themeValue: null,
    effectValue: null,
  },
};

export function resolveMemberPublicCosmetics(params: {
  member: Omit<MemberRecord, 'internalProvostClearance'>;
  currentMemberId: string;
  currentEquipped: {
    frame: string | null;
    title: string | null;
    background: string | null;
    effect: string | null;
  };
}): PublicMemberCosmetics {
  const { member, currentMemberId, currentEquipped } = params;

  // Respect Rank X privacy & understatement
  if (member.combatRank === 'X') {
    return {
      frameValue: null,
      titleValue: null,
      themeValue: null,
      effectValue: null,
    };
  }

  // Live synchronized cosmetics for the active signed-in member
  if (member.id === currentMemberId) {
    return {
      frameValue: currentEquipped.frame,
      titleValue: currentEquipped.title
        ? currentEquipped.title.replace(/\s*\(Demo\)$/i, '').trim()
        : null,
      themeValue: currentEquipped.background,
      effectValue: currentEquipped.effect,
    };
  }

  const preset = DEMO_MEMBER_PUBLIC_COSMETICS[member.id];
  if (preset) return preset;

  return {
    frameValue: null,
    titleValue: member.selectedTitle ? member.selectedTitle.replace(/\s*\(Demo\)$/i, '').toLowerCase() : null,
    themeValue: null,
    effectValue: null,
  };
}

export function isNewDirectoryMember(
  member: Pick<MemberRecord, 'joinedDate' | 'membershipStatus'>,
  referenceIsoDate = '2026-12-11'
): boolean {
  if (member.membershipStatus === 'Probationary') return true;
  const joined = Date.parse(member.joinedDate);
  const ref = Date.parse(referenceIsoDate);
  if (Number.isNaN(joined) || Number.isNaN(ref)) return false;
  const diffDays = (ref - joined) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= 45;
}

export function filterDirectoryMembers(params: {
  members: readonly MemberRecord[];
  query: string;
  rankFilter: CombatRank | 'ALL';
  roleFilter: string;
  standingFilter: DirectoryStandingFilter;
}): Omit<MemberRecord, 'internalProvostClearance'>[] {
  const { members, query, rankFilter, roleFilter, standingFilter } = params;
  const q = query.trim().toLowerCase();

  // Never allow querying confidential Provost designations
  if (q === 'provost' || q.includes('provost')) {
    return [];
  }

  const filtered = members
    .filter((m) => m.membershipStatus !== 'Suspended')
    .map(sanitizePublicMember)
    .filter((member) => {
      if (rankFilter !== 'ALL' && member.combatRank !== rankFilter) return false;
      if (roleFilter !== 'ALL' && member.orgRole !== roleFilter) return false;
      if (standingFilter !== 'ALL' && member.membershipStatus !== standingFilter) return false;
      if (!q) return true;
      return (
        member.displayName.toLowerCase().includes(q) ||
        member.discordHandle.toLowerCase().includes(q) ||
        member.robloxHandle.toLowerCase().includes(q) ||
        member.orgRole.toLowerCase().includes(q) ||
        member.combatRank.toLowerCase() === q
      );
    });

  // Curated ordering: highest verified competitive rank first, then clan standing
  return filtered.sort((a, b) => {
    const rankDiff = compareRanks(b.combatRank, a.combatRank);
    if (rankDiff !== 0) return rankDiff;
    return a.leaderboardPosition - b.leaderboardPosition;
  });
}

export function getDirectoryEmptyCopy(params: {
  query: string;
  hasActiveFilters: boolean;
}): { heading: string; subtext: string } {
  if (params.query.trim().length > 0) {
    return {
      heading: "bro doesn't exist.",
      subtext: 'no verified member matched that search.',
    };
  }
  if (params.hasActiveFilters) {
    return {
      heading: 'nobody here rn.',
      subtext: 'no members match the current filter combination.',
    };
  }
  return {
    heading: 'nobody here rn.',
    subtext: 'verified clan members will appear here once synced.',
  };
}

export interface FlipRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FlipDelta {
  dx: number;
  dy: number;
  scaleX: number;
  scaleY: number;
  valid: boolean;
}

/**
 * Pure FLIP geometry helper computing the inverse transform needed to align a
 * target element with a source bounding rect for continuous shared-layout motion.
 */
export function computeFlipDelta(from: FlipRect | null, to: FlipRect | null): FlipDelta {
  if (!from || !to || from.width <= 0 || from.height <= 0 || to.width <= 0 || to.height <= 0) {
    return { dx: 0, dy: 0, scaleX: 1, scaleY: 1, valid: false };
  }
  const fromCenterX = from.left + from.width / 2;
  const fromCenterY = from.top + from.height / 2;
  const toCenterX = to.left + to.width / 2;
  const toCenterY = to.top + to.height / 2;
  return {
    dx: fromCenterX - toCenterX,
    dy: fromCenterY - toCenterY,
    scaleX: Math.max(0.15, Math.min(4, from.width / to.width)),
    scaleY: Math.max(0.15, Math.min(4, from.height / to.height)),
    valid: true,
  };
}

/* ==========================================================================
   03 — LEGACY, HALL OF LEGENDS, CHAMPIONSHIPS & HISTORY
   ========================================================================== */

export type LegacySectionTab = 'legends' | 'championships' | 'history';

export const LEGACY_TABS: Array<{ key: LegacySectionTab; label: string }> = [
  { key: 'legends', label: 'hall of legends' },
  { key: 'championships', label: 'championships' },
  { key: 'history', label: 'history' },
];

export interface LegendTimelineEntry {
  year: string;
  title: string;
  detail: string;
}

export interface LegendInductee {
  id: string;
  memberId?: string;
  displayName: string;
  discordHandle: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  inductionTitle: string;
  inductionDate: string;
  inductionYear: string;
  era: string;
  highestRank: CombatRank;
  reasonForRecognition: string;
  inductionStatement: string;
  archivalNote: string;
  distinctions: string[];
  accomplishments: LegendTimelineEntry[];
  /** True for demonstration archive fixtures illustrating the Hall of Legends experience */
  isDemoArchive: boolean;
}

/**
 * Clearly identified demonstration inductees grounded in existing demo members.
 * Production archives populate strictly from verified Zenyth historical records.
 */
export const DEMO_LEGEND_INDUCTEES: LegendInductee[] = [
  {
    id: 'leg-kestrel',
    memberId: 'mem-kestrel',
    displayName: 'kestrel',
    discordHandle: 'kestrel',
    avatarUrl: GENERATED_ASSETS.avatarKestrel,
    inductionTitle: 'first zenith distinction',
    inductionDate: '2026-07-11',
    inductionYear: '2026',
    era: 'founding & circuit era · 2024–2026',
    highestRank: 'SSS',
    reasonForRecognition:
      'Established the competitive standard of Zenyth’s upper bracket and authored the tactical framework behind early Clan War rosters.',
    inductionStatement:
      'Inducted for sustained competitive dominance across multiple seasons and for shaping how Zenyth prepares for high-stakes inter-clan sets.',
    archivalNote:
      'First member to hold verified SSS standing across consecutive seasonal evaluations while maintaining an undefeated finals record in official exhibitions.',
    distinctions: [
      'SSS standing verified',
      'autumn invitational champion',
      'founding tactician',
    ],
    accomplishments: [
      {
        year: '2024',
        title: 'joined founding competitive roster',
        detail: 'Helped formalize Zenyth’s first structured scrimmage rotation and opponent scouting notes.',
      },
      {
        year: '2025',
        title: 'led unbeaten inter-clan roster relay',
        detail: 'Anchored the decisive final two sets in Zenyth’s first televised exhibition series.',
      },
      {
        year: '2026',
        title: 'attained verified SSS distinction',
        detail: 'Passed upper-echelon evaluation panel review and secured #1 overall clan standing.',
      },
    ],
    isDemoArchive: true,
  },
  {
    id: 'leg-soren',
    memberId: 'mem-soren',
    displayName: 'soren',
    discordHandle: 'soren.ac',
    avatarUrl: GENERATED_ASSETS.avatarSoren,
    inductionTitle: 'architect of the academy',
    inductionDate: '2026-04-12',
    inductionYear: '2026',
    era: 'academy era · 2024–2026',
    highestRank: 'SS',
    reasonForRecognition:
      'Built Zenyth Academy from ad-hoc sparring lobbies into a disciplined curriculum that elevated over a dozen initiates into upper brackets.',
    inductionStatement:
      'Inducted for turning member development into a defining pillar of Zenyth culture, proving prestige is built as much by teaching as by winning.',
    archivalNote:
      'Hosted more than twenty documented Academy drill cohorts while holding verified SS competitive standing.',
    distinctions: [
      'senior academy instructor',
      'ss sovereign standing',
      '20+ verified cohorts hosted',
    ],
    accomplishments: [
      {
        year: '2024',
        title: 'launched structured weekend drills',
        detail: 'Standardized neutral-spacing labs and written post-session feedback for every attendee.',
      },
      {
        year: '2025',
        title: 'mentored first initiate-to-A promotion class',
        detail: 'Guided four probationary recruits through consecutive rank evaluations in a single season.',
      },
      {
        year: '2026',
        title: 'formalized academy trainer charter',
        detail: 'Co-authored the training request workflow and review standards used across the clan today.',
      },
    ],
    isDemoArchive: true,
  },
  {
    id: 'leg-rev',
    memberId: 'mem-rev',
    displayName: 'rev',
    discordHandle: 'rev.zn',
    avatarUrl: GENERATED_ASSETS.avatarRev,
    avatarZoom: true,
    inductionTitle: 'builder of the platform',
    inductionDate: '2026-10-18',
    inductionYear: '2026',
    era: 'platform era · 2025–2026',
    highestRank: 'S',
    reasonForRecognition:
      'Unified Zenyth’s competitive circuits, evaluations, Academy schedules, and community memory into a single permanent home.',
    inductionStatement:
      'Inducted for giving Zenyth an enduring digital identity and holding active S-rank competitive standing alongside platform stewardship.',
    archivalNote:
      'Secured Apex Bracket promotion under authorized evaluation while completing Top 4 placements in Weekly Trial circuits.',
    distinctions: [
      'apex bracket standing',
      'autumn roster grant recipient',
      'platform architect',
    ],
    accomplishments: [
      {
        year: '2025',
        title: 'entered active competitive roster',
        detail: 'Completed Academy cohort milestones and advanced steadily through Vanguard brackets.',
      },
      {
        year: '2026',
        title: 'earned verified rank S promotion',
        detail: 'Cleared Apex Bracket verification with documented tester review and undefeated trial group stage.',
      },
      {
        year: '2026',
        title: 'shipped the unified zenyth platform',
        detail: 'Consolidated rank ladders, Academy bookings, rewards tracking, and archival records into one interface.',
      },
    ],
    isDemoArchive: true,
  },
];

export function resolveHallOfLegendsState(inductees: readonly LegendInductee[]): {
  isEmpty: boolean;
  emptyHeading: string;
  emptySubtext: string;
} {
  return {
    isEmpty: inductees.length === 0,
    emptyHeading: 'history is still being written.',
    emptySubtext: 'nothing to put here until someone earns it.',
  };
}

export interface ChampionshipRecord {
  id: string;
  seasonYear: '2026' | '2025';
  championshipName: string;
  eventType: ZenythEvent['type'];
  eventDate: string;
  officialTitleEarned: string;
  winnerType: 'member' | 'roster';
  winnerName: string;
  winnerMemberIds: string[];
  winnerAvatars: Array<{
    name: string;
    avatarUrl?: string;
    avatarZoom?: boolean;
    rankAtTime: CombatRank;
    memberId?: string;
  }>;
  rankAtTime: CombatRank;
  finalResultSummary: string;
  runnerUp: string;
  /** Completed tournament structure inspectable via existing TournamentBracketView */
  archivedEvent: ZenythEvent;
  isDemoArchive: boolean;
}

export const CHAMPIONSHIP_SEASON_TABS: Array<{ key: 'all' | '2026' | '2025'; label: string }> = [
  { key: 'all', label: 'all seasons' },
  { key: '2026', label: '2026' },
  { key: '2025', label: '2025' },
];

export const DEMO_CHAMPIONSHIP_RECORDS: ChampionshipRecord[] = [
  {
    id: 'champ-autumn-2026',
    seasonYear: '2026',
    championshipName: 'autumn apex championship',
    eventType: 'Monthly Championship',
    eventDate: '2026-10-18',
    officialTitleEarned: 'autumn apex champion',
    winnerType: 'member',
    winnerName: 'kestrel',
    winnerMemberIds: ['mem-kestrel'],
    winnerAvatars: [
      {
        name: 'kestrel',
        avatarUrl: GENERATED_ASSETS.avatarKestrel,
        rankAtTime: 'SSS',
        memberId: 'mem-kestrel',
      },
    ],
    rankAtTime: 'SSS',
    finalResultSummary: '3 – 1 vs soren in best-of-5 grand final',
    runnerUp: 'soren',
    archivedEvent: {
      id: 'arch-evt-autumn-2026',
      title: 'Autumn Apex Championship (Demo Archive)',
      type: 'Monthly Championship',
      status: 'Completed',
      dateLabel: 'oct 18, 2026',
      format: 'Single Elimination · Best of 5',
      summary: 'Completed eight-entrant championship bracket archived with verified match scores.',
      participantsCount: 8,
      maxParticipants: 8,
      registered: true,
      participants: ['kestrel', 'soren', 'rev', 'mira', 'vale', 'kael', 'lyra', 'orion'],
      bracket: [
        { id: 'ac-q1', round: 'Quarterfinals', slotA: 'kestrel (SSS)', slotB: 'orion (D)', scoreA: 3, scoreB: 0, winner: 'kestrel (SSS)', status: 'Completed' },
        { id: 'ac-q2', round: 'Quarterfinals', slotA: 'rev (S)', slotB: 'vale (A)', scoreA: 3, scoreB: 1, winner: 'rev (S)', status: 'Completed' },
        { id: 'ac-q3', round: 'Quarterfinals', slotA: 'soren (SS)', slotB: 'lyra (C)', scoreA: 3, scoreB: 0, winner: 'soren (SS)', status: 'Completed' },
        { id: 'ac-q4', round: 'Quarterfinals', slotA: 'mira (A)', slotB: 'kael (B)', scoreA: 3, scoreB: 2, winner: 'mira (A)', status: 'Completed' },
        { id: 'ac-s1', round: 'Semifinals', slotA: 'kestrel (SSS)', slotB: 'rev (S)', scoreA: 3, scoreB: 1, winner: 'kestrel (SSS)', status: 'Completed' },
        { id: 'ac-s2', round: 'Semifinals', slotA: 'soren (SS)', slotB: 'mira (A)', scoreA: 3, scoreB: 1, winner: 'soren (SS)', status: 'Completed' },
        { id: 'ac-f1', round: 'Final', slotA: 'kestrel (SSS)', slotB: 'soren (SS)', scoreA: 3, scoreB: 1, winner: 'kestrel (SSS)', status: 'Completed' },
      ],
    },
    isDemoArchive: true,
  },
  {
    id: 'champ-trial-14-2026',
    seasonYear: '2026',
    championshipName: 'weekly trial — cycle 14',
    eventType: 'Weekly Trial',
    eventDate: '2026-12-06',
    officialTitleEarned: 'cycle 14 top seed',
    winnerType: 'member',
    winnerName: 'soren',
    winnerMemberIds: ['mem-soren'],
    winnerAvatars: [
      {
        name: 'soren',
        avatarUrl: GENERATED_ASSETS.avatarSoren,
        rankAtTime: 'SS',
        memberId: 'mem-soren',
      },
    ],
    rankAtTime: 'SS',
    finalResultSummary: '4 – 0 undefeated swiss record · top 4 included rev & mira',
    runnerUp: 'rev',
    archivedEvent: {
      id: 'evt-4',
      title: 'Weekly Trial — Cycle 14 (Demo)',
      type: 'Weekly Trial',
      status: 'Completed',
      dateLabel: 'dec 6, 2026',
      format: 'Swiss Rounds · Best of 3',
      summary: 'Archived verified Swiss trial session across 16 contenders.',
      participantsCount: 16,
      maxParticipants: 16,
      registered: true,
      participants: ['soren', 'rev', 'kestrel', 'vale', 'mira'],
    },
    isDemoArchive: true,
  },
  {
    id: 'champ-exhibition-2025',
    seasonYear: '2025',
    championshipName: 'winter inter-clan exhibition',
    eventType: 'Clan War',
    eventDate: '2025-11-29',
    officialTitleEarned: 'exhibition roster victor',
    winnerType: 'roster',
    winnerName: 'zenyth first squad',
    winnerMemberIds: ['mem-kestrel', 'mem-soren', 'mem-rev'],
    winnerAvatars: [
      {
        name: 'kestrel',
        avatarUrl: GENERATED_ASSETS.avatarKestrel,
        rankAtTime: 'SS',
        memberId: 'mem-kestrel',
      },
      {
        name: 'soren',
        avatarUrl: GENERATED_ASSETS.avatarSoren,
        rankAtTime: 'S',
        memberId: 'mem-soren',
      },
      {
        name: 'rev',
        avatarUrl: GENERATED_ASSETS.avatarRev,
        avatarZoom: true,
        rankAtTime: 'A',
        memberId: 'mem-rev',
      },
    ],
    rankAtTime: 'SS',
    finalResultSummary: '5 – 3 roster relay victory (preserved historical ranks at time of event)',
    runnerUp: 'guest invitational squad',
    archivedEvent: {
      id: 'arch-evt-exhibition-2025',
      title: 'Winter Inter-Clan Exhibition (Demo Archive)',
      type: 'Clan War',
      status: 'Completed',
      dateLabel: 'nov 29, 2025',
      format: '5v5 Roster Relay',
      summary: 'Sequential 5v5 exhibition relay closed out by Zenyth’s anchor squad.',
      participantsCount: 10,
      maxParticipants: 10,
      registered: true,
      participants: ['kestrel', 'soren', 'rev', 'mira', 'vale'],
    },
    isDemoArchive: true,
  },
];

export function filterChampionshipsBySeason(
  records: readonly ChampionshipRecord[],
  season: 'all' | '2026' | '2025'
): ChampionshipRecord[] {
  if (season === 'all') return [...records];
  return records.filter((r) => r.seasonYear === season);
}

export type HistoryEraFilter = 'all' | 'founding' | 'competitive' | 'academy' | 'platform';

export const HISTORY_ERA_TABS: Array<{ key: HistoryEraFilter; label: string }> = [
  { key: 'all', label: 'all eras' },
  { key: 'founding', label: 'founding' },
  { key: 'competitive', label: 'competitive' },
  { key: 'academy', label: 'academy' },
  { key: 'platform', label: 'platform' },
];

export interface HistoryMilestone {
  id: string;
  year: string;
  dateLabel: string;
  era: Exclude<HistoryEraFilter, 'all'>;
  categoryLabel: string;
  title: string;
  summary: string;
  archivalDetail: string;
  notableOutcome?: string;
}

export const ZENYTH_HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    id: 'his-2024-founding',
    year: '2024',
    dateLabel: 'jun 2024',
    era: 'founding',
    categoryLabel: 'founding',
    title: 'zenyth is established.',
    summary: 'A small circle of competitive players organizes around honest rank verification and calm discipline.',
    archivalDetail:
      'What started as structured Discord scrimmages quickly established Zenyth’s founding principle: rank should be earned under verification, not claimed by noise or clout.',
    notableOutcome: 'First verified roster cohort and core charter adopted.',
  },
  {
    id: 'his-2024-academy',
    year: '2024',
    dateLabel: 'nov 2024',
    era: 'academy',
    categoryLabel: 'academy',
    title: 'zenyth academy opens its first drill cohorts.',
    summary: 'Structured coaching replaces informal sparring so newer members have a clear path upward.',
    archivalDetail:
      'Experienced upper-bracket players began hosting recurring neutral-spacing, adaptation, and review labs. Every session introduced documented notes so trainees could track genuine progress between evaluations.',
    notableOutcome: 'First class of initiates promoted cleanly into contender brackets.',
  },
  {
    id: 'his-2025-circuit',
    year: '2025',
    dateLabel: 'may 2025',
    era: 'competitive',
    categoryLabel: 'competitive circuit',
    title: 'weekly trials & rank evaluations formalize.',
    summary: 'A consistent weekly competitive rhythm pairs with dedicated Rank Testers.',
    archivalDetail:
      'Weekly Trials gave verified members a reliable venue to test fundamentals under pressure while the Evaluation Panel standardized promotion criteria from Initiate through upper tiers.',
    notableOutcome: 'Over a dozen consecutive trial cycles recorded.',
  },
  {
    id: 'his-2025-provost',
    year: '2025',
    dateLabel: 'oct 2025',
    era: 'founding',
    categoryLabel: 'governance',
    title: 'provost directorate charter ratified.',
    summary: 'Independent conduct and integrity oversight separates from day-to-day clan operations.',
    archivalDetail:
      'To protect fairness as the community grew, Zenyth established an independently permissioned governance body responsible for sensitive conduct inquiries, audit review, and competitive integrity.',
    notableOutcome: 'Audited accountability adopted across staff decisions.',
  },
  {
    id: 'his-2026-platform',
    year: '2026',
    dateLabel: 'dec 2026',
    era: 'platform',
    categoryLabel: 'platform',
    title: 'rank ladders & the unified member platform launch.',
    summary: 'Arena, Academy, Progression, Market, and Legacy converge into one dedicated member home.',
    archivalDetail:
      'Rank-specific ladders let members duel within their verified bracket without risking rank volatility, while the unified platform brought Discord-linked identity, transparent rewards tracking, and the Hall of Legends under one roof.',
    notableOutcome: 'Current era · active development.',
  },
];

export function filterHistoryByEra(
  milestones: readonly HistoryMilestone[],
  era: HistoryEraFilter
): HistoryMilestone[] {
  if (era === 'all') return [...milestones];
  return milestones.filter((m) => m.era === era);
}
