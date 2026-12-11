import type {
  AnnouncementItem,
  CombatChallenge,
  DemoRole,
  MeritSubmission,
  NavCategoryId,
  RewardRecord,
  RolePermissions,
  RouteId,
} from '../types/zenyth';
import { ROLE_PERMISSIONS } from './zenyth-logic';

export type PermissionKey = keyof Omit<RolePermissions, 'role' | 'label' | 'description'>;

export type DockIconKey =
  | 'home'
  | 'swords'
  | 'layers'
  | 'shopping-bag'
  | 'users'
  | 'shield'
  | 'shield-alert'
  | 'settings';

export type SecondaryIconKey =
  | 'overview'
  | 'daily-rewards'
  | 'announcements'
  | 'combat'
  | 'academy'
  | 'rankings'
  | 'ladder'
  | 'events'
  | 'missions'
  | 'battle-pass'
  | 'achievements'
  | 'shop'
  | 'inventory'
  | 'wallet'
  | 'rewards'
  | 'roster'
  | 'legacy'
  | 'clan-info'
  | 'command'
  | 'recruitment'
  | 'members-admin'
  | 'evaluations'
  | 'events-admin'
  | 'merit-admin'
  | 'rewards-admin'
  | 'audit'
  | 'provost'
  | 'account'
  | 'connections'
  | 'appearance'
  | 'preferences'
  | 'help';

export interface ContextualNavItem {
  id: string;
  label: string;
  route: RouteId;
  path: string;
  aliases?: string[];
  matchRoutes?: RouteId[];
  icon: SecondaryIconKey;
  requiredPermission?: PermissionKey;
}

export interface AdaptiveDockCategory {
  id: NavCategoryId;
  label: string;
  description: string;
  icon: DockIconKey;
  placement: 'main' | 'restricted' | 'utility';
  requiredPermission?: PermissionKey;
  /** Direct single-destination entries navigate immediately without needing a multi-item menu */
  directRoute?: RouteId;
  items: ContextualNavItem[];
}

/**
 * Centralized Adaptive Dock configuration.
 * 5 primary member destinations + independently permission-gated Command & Provost + Settings utility.
 */
export const ADAPTIVE_DOCK_CATEGORIES: readonly AdaptiveDockCategory[] = [
  {
    id: 'home',
    label: 'Home',
    description: 'Personal headquarters',
    icon: 'home',
    placement: 'main',
    items: [
      {
        id: 'home-overview',
        label: 'Overview',
        route: 'overview',
        path: '/overview',
        aliases: ['/'],
        matchRoutes: ['profile'],
        icon: 'overview',
      },
      {
        id: 'home-daily-rewards',
        label: 'Daily Rewards',
        route: 'daily-rewards',
        path: '/daily-rewards',
        icon: 'daily-rewards',
      },
      {
        id: 'home-announcements',
        label: 'Announcements',
        route: 'announcements',
        path: '/announcements',
        icon: 'announcements',
      },
    ],
  },
  {
    id: 'arena',
    label: 'Arena',
    description: 'Competitive operations',
    icon: 'swords',
    placement: 'main',
    items: [
      {
        id: 'arena-combat',
        label: 'Combat',
        route: 'combat',
        path: '/combat',
        aliases: ['/arena'],
        icon: 'combat',
      },
      {
        id: 'arena-academy',
        label: 'Academy',
        route: 'academy',
        path: '/academy',
        icon: 'academy',
      },
      {
        id: 'arena-rankings',
        label: 'Rankings',
        route: 'rankings',
        path: '/rankings',
        icon: 'rankings',
      },
      {
        id: 'arena-ladder',
        label: 'Ladder',
        route: 'ladder',
        path: '/ladder',
        aliases: ['/challenges'],
        icon: 'ladder',
      },
      {
        id: 'arena-events',
        label: 'Events',
        route: 'events',
        path: '/events',
        aliases: ['/circuit'],
        icon: 'events',
      },
    ],
  },
  {
    id: 'progression',
    label: 'Progression',
    description: 'Missions & distinctions',
    icon: 'layers',
    placement: 'main',
    items: [
      {
        id: 'prog-missions',
        label: 'Missions',
        route: 'merit',
        path: '/missions',
        aliases: ['/merit'],
        icon: 'missions',
      },
      {
        id: 'prog-battle-pass',
        label: 'Battle Pass',
        route: 'battle-pass',
        path: '/battle-pass',
        icon: 'battle-pass',
      },
      {
        id: 'prog-achievements',
        label: 'Achievements',
        route: 'achievements',
        path: '/achievements',
        icon: 'achievements',
      },
    ],
  },
  {
    id: 'market',
    label: 'Market',
    description: 'Tokens, vault & payouts',
    icon: 'shopping-bag',
    placement: 'main',
    items: [
      {
        id: 'market-shop',
        label: 'Shop',
        route: 'shop',
        path: '/shop',
        icon: 'shop',
      },
      {
        id: 'market-inventory',
        label: 'Inventory',
        route: 'inventory',
        path: '/inventory',
        icon: 'inventory',
      },
      {
        id: 'market-wallet',
        label: 'Wallet',
        route: 'vault',
        path: '/wallet',
        aliases: ['/vault'],
        icon: 'wallet',
      },
      {
        id: 'market-rewards',
        label: 'Rewards',
        route: 'rewards',
        path: '/rewards',
        icon: 'rewards',
      },
    ],
  },
  {
    id: 'community',
    label: 'Community',
    description: 'Roster & clan heritage',
    icon: 'users',
    placement: 'main',
    items: [
      {
        id: 'comm-roster',
        label: 'Roster',
        route: 'members',
        path: '/roster',
        aliases: ['/members'],
        icon: 'roster',
      },
      {
        id: 'comm-legacy',
        label: 'Legacy',
        route: 'legacy',
        path: '/legacy',
        icon: 'legacy',
      },
      {
        id: 'comm-clan-info',
        label: 'Clan Information',
        route: 'clan-info',
        path: '/clan-info',
        icon: 'clan-info',
      },
    ],
  },
  {
    id: 'command',
    label: 'Command',
    description: 'Staff operations',
    icon: 'shield',
    placement: 'restricted',
    requiredPermission: 'canAccessManagement',
    items: [
      {
        id: 'cmd-overview',
        label: 'Command Overview',
        route: 'mgmt-overview',
        path: '/command',
        aliases: ['/management', '/mgmt-overview'],
        icon: 'command',
        requiredPermission: 'canAccessManagement',
      },
      {
        id: 'cmd-recruitment',
        label: 'Recruitment',
        route: 'mgmt-recruitment',
        path: '/command/recruitment',
        aliases: ['/mgmt-recruitment'],
        icon: 'recruitment',
        requiredPermission: 'canManageRecruitment',
      },
      {
        id: 'cmd-members',
        label: 'Members',
        route: 'mgmt-members',
        path: '/command/members',
        aliases: ['/mgmt-members'],
        icon: 'members-admin',
        requiredPermission: 'canModifyMembers',
      },
      {
        id: 'cmd-evaluations',
        label: 'Evaluations',
        route: 'mgmt-evaluations',
        path: '/command/evaluations',
        aliases: ['/mgmt-evaluations'],
        icon: 'evaluations',
        requiredPermission: 'canEvaluateRanks',
      },
      {
        id: 'cmd-events',
        label: 'Events',
        route: 'mgmt-events',
        path: '/command/events',
        aliases: ['/mgmt-events'],
        icon: 'events-admin',
        requiredPermission: 'canManageEvents',
      },
      {
        id: 'cmd-merit',
        label: 'Merit Approvals',
        route: 'mgmt-merit',
        path: '/command/merit',
        aliases: ['/mgmt-merit'],
        icon: 'merit-admin',
        requiredPermission: 'canApproveMerit',
      },
      {
        id: 'cmd-rewards',
        label: 'Rewards Ledger',
        route: 'mgmt-rewards',
        path: '/command/rewards',
        aliases: ['/mgmt-rewards'],
        icon: 'rewards-admin',
        requiredPermission: 'canManageRewards',
      },
      {
        id: 'cmd-audit',
        label: 'Audit Logs',
        route: 'mgmt-audit',
        path: '/command/audit',
        aliases: ['/mgmt-audit'],
        icon: 'audit',
        requiredPermission: 'canAccessManagement',
      },
    ],
  },
  {
    id: 'provost',
    label: 'Provost Directorate',
    description: 'Restricted oversight',
    icon: 'shield-alert',
    placement: 'restricted',
    requiredPermission: 'canAccessProvost',
    directRoute: 'provost',
    items: [
      {
        id: 'provost-desk',
        label: 'Case Registry',
        route: 'provost',
        path: '/provost',
        icon: 'provost',
        requiredPermission: 'canAccessProvost',
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Workspace & account',
    icon: 'settings',
    placement: 'utility',
    items: [
      {
        id: 'set-account',
        label: 'Account',
        route: 'settings-account',
        path: '/settings/account',
        icon: 'account',
      },
      {
        id: 'set-connections',
        label: 'Connections',
        route: 'settings-connections',
        path: '/settings/connections',
        icon: 'connections',
      },
      {
        id: 'set-appearance',
        label: 'Appearance',
        route: 'settings',
        path: '/settings/appearance',
        aliases: ['/settings'],
        icon: 'appearance',
      },
      {
        id: 'set-preferences',
        label: 'Preferences',
        route: 'settings-preferences',
        path: '/settings/preferences',
        icon: 'preferences',
      },
      {
        id: 'set-help',
        label: 'Help & Support',
        route: 'help',
        path: '/help',
        icon: 'help',
      },
    ],
  },
] as const;

/** Alias kept for compatibility with existing modules & tests */
export const NAV_CATEGORIES = ADAPTIVE_DOCK_CATEGORIES;
export type PrimaryNavCategory = AdaptiveDockCategory;
export type SecondaryNavItem = ContextualNavItem;

/**
 * Returns only dock categories and contextual destinations authorized for the active role.
 * Command and Provost Directorate are independently permission-gated.
 */
export function getVisibleCategories(role: DemoRole): AdaptiveDockCategory[] {
  const perms = ROLE_PERMISSIONS[role];
  return ADAPTIVE_DOCK_CATEGORIES.filter(
    (cat) => !cat.requiredPermission || Boolean(perms[cat.requiredPermission])
  )
    .map((category) => ({
      ...category,
      items: category.items.filter(
        (item) => !item.requiredPermission || Boolean(perms[item.requiredPermission])
      ),
    }))
    .filter((category) => category.items.length > 0);
}

/**
 * Maps any RouteId to its parent Adaptive Dock category.
 */
export function getCategoryForRoute(route: RouteId): NavCategoryId {
  if (route === 'profile') return 'home';
  for (const category of ADAPTIVE_DOCK_CATEGORIES) {
    for (const item of category.items) {
      if (item.route === route || item.matchRoutes?.includes(route)) {
        return category.id;
      }
    }
  }
  return 'home';
}

/**
 * Returns breadcrumb category & page label for any RouteId.
 */
export function getNavContextForRoute(route: RouteId): {
  category: AdaptiveDockCategory;
  item: ContextualNavItem | null;
  pageLabel: string;
} {
  if (route === 'profile') {
    const homeCat = ADAPTIVE_DOCK_CATEGORIES[0];
    return {
      category: homeCat,
      item: null,
      pageLabel: 'My Profile',
    };
  }

  for (const category of ADAPTIVE_DOCK_CATEGORIES) {
    for (const item of category.items) {
      if (item.route === route || item.matchRoutes?.includes(route)) {
        return {
          category,
          item,
          pageLabel: item.label,
        };
      }
    }
  }

  const homeCat = ADAPTIVE_DOCK_CATEGORIES[0];
  return {
    category: homeCat,
    item: homeCat.items[0],
    pageLabel: homeCat.items[0].label,
  };
}

/**
 * Resolves a browser URL pathname into a RouteId (canonical paths & legacy aliases).
 */
export function resolveRouteFromPath(pathname: string): RouteId {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/') return 'overview';
  if (normalized === '/profile') return 'profile';

  for (const category of ADAPTIVE_DOCK_CATEGORIES) {
    for (const item of category.items) {
      if (item.path === normalized || item.aliases?.includes(normalized)) {
        return item.route;
      }
    }
  }

  return 'overview';
}

/**
 * Returns the canonical URL pathname for browser history synchronization.
 */
export function getPathForRoute(route: RouteId): string {
  if (route === 'profile') return '/profile';
  for (const category of ADAPTIVE_DOCK_CATEGORIES) {
    for (const item of category.items) {
      if (item.route === route) {
        return item.path;
      }
    }
  }
  return '/overview';
}

/**
 * Restores the most recently visited accessible page within a dock category.
 */
export function resolveCategoryTargetRoute(
  categoryId: NavCategoryId,
  role: DemoRole,
  lastVisitedByCategory: Partial<Record<NavCategoryId, RouteId>>
): RouteId | null {
  const visible = getVisibleCategories(role);
  const category = visible.find((c) => c.id === categoryId);
  if (!category || category.items.length === 0) return null;

  const remembered = lastVisitedByCategory[categoryId];
  if (remembered) {
    const allowed = category.items.some(
      (item) => item.route === remembered || item.matchRoutes?.includes(remembered)
    );
    if (allowed) return remembered;
  }

  return category.items[0].route;
}

export interface DockIndicatorState {
  categories: Partial<Record<NavCategoryId, string>>;
  routes: Partial<Record<RouteId, string>>;
}

/**
 * Computes calm, data-driven context-aware indicators from real app/demo state.
 * Never fabricates live presence or permanent pulsing counters.
 */
export function computeDockIndicators(params: {
  checkedInToday: boolean;
  challenges: CombatChallenge[];
  meritSubmissions: MeritSubmission[];
  rewards: RewardRecord[];
  announcements: AnnouncementItem[];
  currentMemberId: string;
}): DockIndicatorState {
  const categories: Partial<Record<NavCategoryId, string>> = {};
  const routes: Partial<Record<RouteId, string>> = {};

  const hasUnreadAnnouncements = params.announcements.some((a) => !a.read);
  const hasOpenChallenge = params.challenges.some((c) => c.status === 'Open');
  const hasReturnedMission = params.meritSubmissions.some(
    (m) => m.memberId === params.currentMemberId && m.status === 'Returned'
  );
  const hasApprovedReward = params.rewards.some((r) => r.status === 'Approved');

  if (!params.checkedInToday) {
    routes['daily-rewards'] = 'Daily check-in available';
    categories.home = 'Daily reward available';
  }
  if (hasUnreadAnnouncements) {
    routes.announcements = 'Unread announcement';
    if (!categories.home) categories.home = 'Unread announcement';
  }
  if (hasOpenChallenge) {
    routes.ladder = 'Pending ladder duel';
    categories.arena = 'Pending ladder duel';
  }
  if (hasReturnedMission) {
    routes.merit = 'Mission submission needs revision';
    categories.progression = 'Mission submission needs revision';
  }
  if (hasApprovedReward) {
    routes.rewards = 'Approved reward update';
    categories.market = 'Reward status update';
  }

  return { categories, routes };
}

/** Mobile floating dock displays the five primary member-facing destinations */
export const MOBILE_PRIMARY_CATEGORY_IDS: readonly NavCategoryId[] = [
  'home',
  'arena',
  'progression',
  'market',
  'community',
] as const;
