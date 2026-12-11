import type {
  AuditLogEntry,
  CombatRank,
  DemoRole,
  MemberRecord,
  NavItemConfig,
  RewardRecord,
  RolePermissions,
  RouteId,
} from '../types/zenyth';

export const RANK_ORDER: readonly CombatRank[] = [
  'D',
  'C',
  'B',
  'A',
  'S',
  'SS',
  'SSS',
  'X',
] as const;

export interface RankMetadata {
  rank: CombatRank;
  tierName: string;
  prestigeLevel: 1 | 2 | 3 | 4 | 5;
  summary: string;
  redacted?: boolean;
}

export const RANK_METADATA: Record<CombatRank, RankMetadata> = {
  D: {
    rank: 'D',
    tierName: 'Initiate Bracket',
    prestigeLevel: 1,
    summary: 'Entry competitive bracket for verified Zenyth members establishing baseline performance.',
  },
  C: {
    rank: 'C',
    tierName: 'Foundational Bracket',
    prestigeLevel: 1,
    summary: 'Consistent fundamentals across structured sparring and Academy drills.',
  },
  B: {
    rank: 'B',
    tierName: 'Contender Bracket',
    prestigeLevel: 2,
    summary: 'Demonstrated tactical adaptability and reliable execution in Weekly Trials.',
  },
  A: {
    rank: 'A',
    tierName: 'Vanguard Bracket',
    prestigeLevel: 2,
    summary: 'High-discipline competitors regularly advancing into late tournament stages.',
  },
  S: {
    rank: 'S',
    tierName: 'Apex Bracket',
    prestigeLevel: 3,
    summary: 'Distinguished competitive standing verified by authorized Rank Testers.',
  },
  SS: {
    rank: 'SS',
    tierName: 'Sovereign Bracket',
    prestigeLevel: 3,
    summary: 'Elite operational mastery across championship formats and Clan Wars.',
  },
  SSS: {
    rank: 'SSS',
    tierName: 'Zenith Distinction',
    prestigeLevel: 4,
    summary: 'Rare upper-echelon rank reserved for Zenyth’s most accomplished combatants.',
  },
  X: {
    rank: 'X',
    tierName: 'Classified Designation',
    prestigeLevel: 5,
    summary: 'Standing criteria and internal records for Rank X are not publicly disclosed.',
    redacted: true,
  },
};

export function compareRanks(a: CombatRank, b: CombatRank): number {
  return RANK_ORDER.indexOf(a) - RANK_ORDER.indexOf(b);
}

export const ROLE_PERMISSIONS: Record<DemoRole, RolePermissions> = {
  member: {
    role: 'member',
    label: 'Ordinary Member',
    description: 'Standard verified member experience across personal and community modules.',
    canAccessManagement: false,
    canAccessProvost: false,
    canManageAcademy: false,
    canEvaluateRanks: false,
    canApproveMerit: false,
    canManageRewards: false,
    canManageEvents: false,
    canManageRecruitment: false,
    canModifyMembers: false,
  },
  trainer: {
    role: 'trainer',
    label: 'Academy Trainer',
    description: 'Member access plus Academy training session hosting and trainee feedback tools.',
    canAccessManagement: false,
    canAccessProvost: false,
    canManageAcademy: true,
    canEvaluateRanks: false,
    canApproveMerit: false,
    canManageRewards: false,
    canManageEvents: false,
    canManageRecruitment: false,
    canModifyMembers: false,
  },
  tester: {
    role: 'tester',
    label: 'Rank Tester',
    description: 'Member access plus combat rank evaluation queue and verified bout logging.',
    canAccessManagement: true,
    canAccessProvost: false,
    canManageAcademy: false,
    canEvaluateRanks: true,
    canApproveMerit: false,
    canManageRewards: false,
    canManageEvents: false,
    canManageRecruitment: false,
    canModifyMembers: false,
  },
  officer: {
    role: 'officer',
    label: 'Officer / Management',
    description: 'Full operational management workspace including recruitment, merit, events, and audits.',
    canAccessManagement: true,
    canAccessProvost: false,
    canManageAcademy: true,
    canEvaluateRanks: true,
    canApproveMerit: true,
    canManageRewards: true,
    canManageEvents: true,
    canManageRecruitment: true,
    canModifyMembers: true,
  },
  founder: {
    role: 'founder',
    label: 'Founder',
    description: 'Executive oversight across all management modules and audit visibility.',
    canAccessManagement: true,
    canAccessProvost: true,
    canManageAcademy: true,
    canEvaluateRanks: true,
    canApproveMerit: true,
    canManageRewards: true,
    canManageEvents: true,
    canManageRecruitment: true,
    canModifyMembers: true,
  },
  provost: {
    role: 'provost',
    label: 'Provost Directorate',
    description: 'Separately permission-controlled governance and case investigation workspace (sanitized demo).',
    canAccessManagement: false,
    canAccessProvost: true,
    canManageAcademy: false,
    canEvaluateRanks: false,
    canApproveMerit: false,
    canManageRewards: false,
    canManageEvents: false,
    canManageRecruitment: false,
    canModifyMembers: false,
  },
};

/**
 * Configurable navigation registry.
 * Deliberately excludes discontinued Divisions entries.
 */
export const NAV_ITEMS: readonly NavItemConfig[] = [
  // HOME
  { id: 'overview', label: 'Overview', category: 'home', group: 'personal', keywords: ['home', 'dashboard', 'summary'] },
  { id: 'profile', label: 'My Profile', category: 'home', group: 'personal', keywords: ['card', 'identity', 'uid', 'member'] },
  { id: 'daily-rewards', label: 'Daily Rewards', category: 'home', group: 'personal', keywords: ['daily', 'check-in', 'streak', 'home'] },
  { id: 'announcements', label: 'Announcements', category: 'home', group: 'community', keywords: ['updates', 'news', 'pinned', 'discord'] },

  // ARENA
  { id: 'combat', label: 'Combat', category: 'arena', group: 'personal', keywords: ['arena', 'rank', 'matches', 'spar', 'evaluations'] },
  { id: 'academy', label: 'Academy', category: 'arena', group: 'personal', keywords: ['training', 'sessions', 'trainers', 'drills'] },
  { id: 'rankings', label: 'Rankings', category: 'arena', group: 'community', keywords: ['leaderboard', 'top', 'standings'] },
  { id: 'ladder', label: 'Ladder', category: 'arena', group: 'personal', keywords: ['ladder', 'duel', 'bouts', 'combat', 'arena', 'challenge', 'rank ladder'] },
  { id: 'events', label: 'Events', category: 'arena', group: 'community', keywords: ['circuit', 'tournaments', 'trials', 'championships', 'clan wars', 'bracket'] },

  // PROGRESSION
  { id: 'merit', label: 'Missions', category: 'progression', group: 'personal', keywords: ['merit', 'quests', 'activity', 'check-in', 'leave', 'proof'] },
  { id: 'battle-pass', label: 'Battle Pass', category: 'progression', group: 'personal', keywords: ['season', 'tiers', 'progression', 'pass'] },
  { id: 'achievements', label: 'Achievements', category: 'progression', group: 'personal', keywords: ['distinctions', 'badges', 'milestones', 'progression'] },

  // MARKET
  { id: 'shop', label: 'Shop', category: 'market', group: 'personal', keywords: ['store', 'cosmetics', 'tokens', 'zt', 'market'] },
  { id: 'inventory', label: 'Inventory', category: 'market', group: 'personal', keywords: ['items', 'cosmetics', 'collection', 'market'] },
  { id: 'vault', label: 'Wallet', category: 'market', group: 'personal', keywords: ['vault', 'balance', 'transactions', 'tokens', 'zt'] },
  { id: 'rewards', label: 'Rewards', category: 'market', group: 'personal', keywords: ['payout', 'robux', 'pending', 'competitive rewards'] },

  // COMMUNITY
  { id: 'members', label: 'Roster', category: 'community', group: 'community', keywords: ['members', 'directory', 'people', 'profiles'] },
  { id: 'legacy', label: 'Legacy', category: 'community', group: 'community', keywords: ['hall of legends', 'history', 'seasons', 'milestones'] },
  { id: 'clan-info', label: 'Clan Information', category: 'community', group: 'community', keywords: ['charter', 'structure', 'about', 'community'] },

  // COMMAND (independently permission-gated)
  { id: 'mgmt-overview', label: 'Command Overview', category: 'command', group: 'management', keywords: ['management', 'admin', 'staff', 'operations'], requiredPermission: 'canAccessManagement' },
  { id: 'mgmt-recruitment', label: 'Command · Recruitment', category: 'command', group: 'management', keywords: ['applications', 'onboarding', 'approvals'], requiredPermission: 'canManageRecruitment' },
  { id: 'mgmt-members', label: 'Command · Members', category: 'command', group: 'management', keywords: ['roster admin', 'ranks', 'roles', 'remove'], requiredPermission: 'canModifyMembers' },
  { id: 'mgmt-evaluations', label: 'Command · Evaluations', category: 'command', group: 'management', keywords: ['rank test', 'promotion', 'tester'], requiredPermission: 'canEvaluateRanks' },
  { id: 'mgmt-events', label: 'Command · Events', category: 'command', group: 'management', keywords: ['schedule', 'brackets', 'host'], requiredPermission: 'canManageEvents' },
  { id: 'mgmt-merit', label: 'Command · Merit Approvals', category: 'command', group: 'management', keywords: ['proof review', 'submissions'], requiredPermission: 'canApproveMerit' },
  { id: 'mgmt-rewards', label: 'Command · Rewards', category: 'command', group: 'management', keywords: ['payouts', 'ledger', 'grants'], requiredPermission: 'canManageRewards' },
  { id: 'mgmt-audit', label: 'Command · Audit Logs', category: 'command', group: 'management', keywords: ['history', 'accountability', 'staff actions', 'audit'], requiredPermission: 'canAccessManagement' },

  // PROVOST (separately permission-controlled)
  { id: 'provost', label: 'Provost Directorate', category: 'provost', group: 'restricted', keywords: ['cases', 'investigations', 'evidence', 'restricted'], requiredPermission: 'canAccessProvost' },

  // SETTINGS & SUPPORT
  { id: 'settings-account', label: 'Account Settings', category: 'settings', group: 'bottom', keywords: ['account', 'identity', 'uid', 'settings'] },
  { id: 'settings-connections', label: 'Connections', category: 'settings', group: 'bottom', keywords: ['discord', 'roblox', 'linked', 'settings'] },
  { id: 'settings', label: 'Appearance', category: 'settings', group: 'bottom', keywords: ['theme', 'dark', 'light', 'motion', 'demo', 'settings'] },
  { id: 'settings-preferences', label: 'Preferences', category: 'settings', group: 'bottom', keywords: ['notifications', 'shortcuts', 'settings'] },
  { id: 'help', label: 'Help & Support', category: 'settings', group: 'bottom', keywords: ['shortcuts', 'guide', 'support', 'discord'] },
] as const;

export function canAccessRoute(role: DemoRole, route: RouteId): boolean {
  const item = NAV_ITEMS.find((entry) => entry.id === route);
  if (!item) return false;
  if (!item.requiredPermission) return true;
  const perms = ROLE_PERMISSIONS[role];
  return Boolean(perms[item.requiredPermission]);
}

export interface NavGroupResult {
  id: NavItemConfig['group'];
  title: string;
  items: NavItemConfig[];
}

export function getVisibleNavGroups(role: DemoRole): NavGroupResult[] {
  const groups: { id: NavItemConfig['group']; title: string }[] = [
    { id: 'personal', title: 'Personal' },
    { id: 'community', title: 'Community' },
    { id: 'management', title: 'Management' },
    { id: 'restricted', title: 'Restricted' },
    { id: 'bottom', title: 'System' },
  ];

  return groups
    .map((group) => ({
      ...group,
      items: NAV_ITEMS.filter(
        (item) => item.group === group.id && canAccessRoute(role, item.id)
      ),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * Sanitizes member objects for public display — strips any internal Provost clearance marker
 * so hidden Provost identities can never leak into public UI, directory, or search results.
 */
export function sanitizePublicMember(member: MemberRecord): Omit<MemberRecord, 'internalProvostClearance'> {
  const { internalProvostClearance: _hidden, ...publicData } = member;
  return publicData;
}

export function filterPublicMembers(
  members: MemberRecord[],
  query: string,
  rankFilter: CombatRank | 'ALL',
  roleFilter: string
): Omit<MemberRecord, 'internalProvostClearance'>[] {
  const q = query.trim().toLowerCase();
  return members
    .map(sanitizePublicMember)
    .filter((member) => {
      if (rankFilter !== 'ALL' && member.combatRank !== rankFilter) return false;
      if (roleFilter !== 'ALL' && member.orgRole !== roleFilter) return false;
      if (!q) return true;
      // Deliberately never match against "provost" so hidden Provost identities cannot be discovered via search
      if (q === 'provost') return false;
      return (
        member.displayName.toLowerCase().includes(q) ||
        member.uid.toLowerCase().includes(q) ||
        member.robloxHandle.toLowerCase().includes(q) ||
        member.discordHandle.toLowerCase().includes(q) ||
        member.orgRole.toLowerCase().includes(q)
      );
    });
}

export type LeaderboardSortField = 'position' | 'rank' | 'rating' | 'winRate' | 'merit';

export function sortLeaderboard(
  members: MemberRecord[],
  sortBy: LeaderboardSortField,
  direction: 'asc' | 'desc'
): Omit<MemberRecord, 'internalProvostClearance'>[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...members].map(sanitizePublicMember).sort((a, b) => {
    switch (sortBy) {
      case 'position':
        return (a.leaderboardPosition - b.leaderboardPosition) * factor;
      case 'rank':
        return (compareRanks(a.combatRank, b.combatRank) || b.combatRating - a.combatRating) * factor;
      case 'rating':
        return (a.combatRating - b.combatRating) * factor;
      case 'winRate':
        return (a.winRate - b.winRate) * factor;
      case 'merit':
        return (a.meritBalance - b.meritBalance) * factor;
      default:
        return 0;
    }
  });
}

export interface CommandPaletteResult {
  id: string;
  group: 'Navigation' | 'Quick Actions' | 'Members';
  title: string;
  subtitle: string;
  route?: RouteId;
  memberId?: string;
  actionId?: 'toggle-theme' | 'open-auth' | 'toggle-sidebar';
}

export function filterCommandPaletteItems(
  role: DemoRole,
  members: MemberRecord[],
  query: string
): CommandPaletteResult[] {
  const q = query.trim().toLowerCase();

  const navResults: CommandPaletteResult[] = NAV_ITEMS.filter((item) =>
    canAccessRoute(role, item.id)
  )
    .filter((item) => {
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    })
    .map((item) => ({
      id: `nav-${item.id}`,
      group: 'Navigation',
      title: item.label,
      subtitle: `${item.category.charAt(0).toUpperCase() + item.category.slice(1)}`,
      route: item.id,
    }));

  const allQuickActions: CommandPaletteResult[] = [
    {
      id: 'act-theme',
      group: 'Quick Actions',
      title: 'Switch Theme (Dark / Light)',
      subtitle: 'Toggle Zenyth surface theme immediately',
      actionId: 'toggle-theme',
    },
    {
      id: 'act-sidebar',
      group: 'Quick Actions',
      title: 'Toggle Sidebar Width',
      subtitle: 'Switch between expanded and compact icon navigation',
      actionId: 'toggle-sidebar',
    },
    {
      id: 'act-auth',
      group: 'Quick Actions',
      title: 'Open Authentication & Onboarding Preview',
      subtitle: 'Inspect Sign In, Register, Discord/Roblox linking and approval states',
      actionId: 'open-auth',
    },
  ];
  const quickActions: CommandPaletteResult[] = allQuickActions.filter(
    (act) =>
      !q ||
      act.title.toLowerCase().includes(q) ||
      act.subtitle.toLowerCase().includes(q)
  );

  const memberResults: CommandPaletteResult[] = filterPublicMembers(members, q, 'ALL', 'ALL')
    .slice(0, q ? 6 : 3)
    .map((member) => ({
      id: `mem-${member.id}`,
      group: 'Members',
      title: member.displayName,
      subtitle: `${member.uid} · Rank ${member.combatRank} · #${member.leaderboardPosition}`,
      memberId: member.id,
    }));

  return [...navResults, ...quickActions, ...memberResults];
}

export function validateSensitiveActionReason(reason: string): { valid: boolean; error?: string } {
  const trimmed = reason.trim();
  if (!trimmed) {
    return { valid: false, error: 'A clear administrative reason is required for audit accountability.' };
  }
  if (trimmed.length < 8) {
    return { valid: false, error: 'Please provide at least 8 characters describing why this action is being taken.' };
  }
  return { valid: true };
}

export function createAuditLogEntry(params: {
  actorName: string;
  actorRole: string;
  action: string;
  targetName: string;
  summary: string;
  reason: string;
  severity: AuditLogEntry['severity'];
}): AuditLogEntry {
  return {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    actorName: params.actorName,
    actorRole: params.actorRole,
    action: params.action,
    targetName: params.targetName,
    summary: params.summary,
    reason: params.reason.trim(),
    severity: params.severity,
  };
}

export interface RewardSummary {
  pendingCount: number;
  approvedCount: number;
  paidCount: number;
  pendingEstimate: number;
  approvedEstimate: number;
  paidEstimate: number;
}

/**
 * Strictly separates Pending, Approved, and Paid reward records.
 * Never converts Merit or Honor into Robux or presents rewards as withdrawable cash.
 */
export function summarizeRewards(rewards: RewardRecord[]): RewardSummary {
  return rewards.reduce<RewardSummary>(
    (acc, rec) => {
      if (rec.status === 'Pending') {
        acc.pendingCount += 1;
        acc.pendingEstimate += rec.numericEstimate;
      } else if (rec.status === 'Approved') {
        acc.approvedCount += 1;
        acc.approvedEstimate += rec.numericEstimate;
      } else if (rec.status === 'Paid') {
        acc.paidCount += 1;
        acc.paidEstimate += rec.numericEstimate;
      }
      return acc;
    },
    {
      pendingCount: 0,
      approvedCount: 0,
      paidCount: 0,
      pendingEstimate: 0,
      approvedEstimate: 0,
      paidEstimate: 0,
    }
  );
}
