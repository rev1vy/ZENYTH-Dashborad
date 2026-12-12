import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_ANNOUNCEMENTS,
  DEMO_AUDIT_LOGS,
  DEMO_CHALLENGES,
  DEMO_EVALUATIONS,
  DEMO_EVENTS,
  DEMO_LEAVE_REQUESTS,
  DEMO_MATCH_HISTORY,
  DEMO_MEMBERS,
  DEMO_MERIT_QUESTS,
  DEMO_MERIT_SUBMISSIONS,
  DEMO_NOTIFICATIONS,
  DEMO_PROVOST_CASES,
  DEMO_RECRUITMENT_APPLICATIONS,
  DEMO_REWARDS,
  DEMO_TRAINERS,
  DEMO_TRAINING_REQUESTS,
  DEMO_TRAINING_SESSIONS,
} from '../data/demo-fixtures';
import {
  canAccessRoute,
  createAuditLogEntry,
  ROLE_PERMISSIONS,
} from '../lib/zenyth-logic';
import {
  canClaimDailyCycle,
  DAILY_REWARD_SCHEDULE,
  evaluateStreakMilestones,
  formatUtcShortDate,
  getUtcCycleKey,
  INITIAL_DEMO_CLAIM_HISTORY,
  STREAK_MILESTONE_CONFIGS,
  type DailyClaimPhase,
  type DailyClaimRecord,
} from '../lib/daily-rewards-service';
import {
  computeDockIndicators,
  getCategoryForRoute,
  getPathForRoute,
  resolveCategoryTargetRoute,
  resolveRouteFromPath,
  type DockIndicatorState,
} from '../lib/navigation-config';
import {
  applyVerifiedDuelOutcome,
  buildInitialRankLadders,
  DEFAULT_LADDER_POLICY,
  evaluateDuelEligibility,
  INITIAL_LADDER_DUELS,
  type LadderDuelFormat,
  type LadderDuelRecord,
  type LadderEntry,
  type LadderPolicyConfig,
} from '../lib/ladder-logic';
import {
  evaluateMissions,
  formatMissionReward,
  MISSION_DEFINITIONS,
  type EvaluatedMission,
} from '../lib/missions-logic';
import {
  BATTLE_PASS_TIERS,
  computeSeasonProgress,
  evaluateTrackTileState,
  type BattlePassRewardKind,
  type BattlePassTrack,
} from '../lib/battle-pass-logic';
import {
  DEMO_COSMETIC_CATALOG,
  evaluateEquipEligibility,
  evaluateRedemption,
  INITIAL_OWNED_COSMETICS,
  INITIAL_TOKEN_TRANSACTIONS,
  type CosmeticCatalogItem,
  type CosmeticCategory,
  type OwnedCosmeticRecord,
  type TokenTransaction,
} from '../lib/economy-logic';
import type {
  AnnouncementItem,
  AuditLogEntry,
  AuthScreenMode,
  CombatChallenge,
  CombatMatch,
  CombatRank,
  DemoRole,
  EvaluationRecord,
  LeaveRequest,
  MemberRecord,
  MeritQuest,
  MeritSubmission,
  NavCategoryId,
  NotificationItem,
  ProvostCase,
  RecruitmentApplication,
  RewardRecord,
  RolePermissions,
  RouteId,
  ThemeMode,
  ToastMessage,
  TrainerProfile,
  TrainingRequest,
  TrainingSession,
  ZenythEvent,
} from '../types/zenyth';
import {
  buildFallbackExternalIdentity,
  createServiceRegistry,
  getIntegrationModes,
  mapRyujinEventToZenythEvent,
  mapRyujinQuestToMeritQuest,
  normalizeEconomySnapshot,
  sanitizeExternalIdentity,
  setInMemoryAuthToken,
  type IntegrationModesSummary,
  type MemberExternalIdentity,
  type MemberPresencePrivacy,
  type ZenythServiceRegistry,
} from '../integrations';

const PREF_THEME_KEY = 'zenyth_ui_theme';
const PREF_DOCK_EXPANDED_KEY = 'zenyth_ui_dock_expanded';
const PREF_REDUCED_MOTION_KEY = 'zenyth_ui_reduced_motion';

interface PlatformContextValue {
  // Navigation & Auth view
  activeRoute: RouteId;
  activeCategory: NavCategoryId;
  navigate: (route: RouteId) => void;
  selectCategory: (categoryId: NavCategoryId) => void;
  dockIndicators: DockIndicatorState;
  authMode: AuthScreenMode | null;
  openAuth: (mode?: AuthScreenMode) => void;
  closeAuth: () => void;

  // UI Preferences (only non-sensitive UI preferences stored in localStorage)
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  dockExpanded: boolean;
  setDockExpanded: (v: boolean) => void;
  toggleDockExpanded: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  toggleSidebar: () => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;

  // Command Palette & Member Inspection
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  inspectedMemberId: string | null;
  inspectMember: (id: string | null) => void;

  // Demo Role Preview (Development-Only)
  demoRole: DemoRole;
  setDemoRole: (role: DemoRole) => void;
  permissions: RolePermissions;

  // Current Member & Domain Data (Demo Adapter)
  currentMember: MemberRecord;
  members: MemberRecord[];
  matches: CombatMatch[];
  evaluations: EvaluationRecord[];
  challenges: CombatChallenge[];
  ladderStandings: Record<CombatRank, LadderEntry[]>;
  ladderDuels: LadderDuelRecord[];
  ladderPolicy: LadderPolicyConfig;
  trainers: TrainerProfile[];
  trainingSessions: TrainingSession[];
  trainingRequests: TrainingRequest[];
  meritQuests: MeritQuest[];
  meritSubmissions: MeritSubmission[];
  checkedInToday: boolean;
  dailyStreak: number;
  dailyBestStreak: number;
  dailyClaimPhase: DailyClaimPhase;
  dailyClaimHistory: DailyClaimRecord[];
  claimedMilestoneDays: number[];
  memberXp: number;
  memberXpTarget: number;
  seasonXp: number;
  claimedMissionIds: string[];
  evaluatedMissions: EvaluatedMission[];
  battlePassClaimedFreeTiers: number[];
  battlePassClaimedPremiumTiers: number[];
  battlePassPremiumUnlocked: boolean;
  cosmeticCatalog: CosmeticCatalogItem[];
  ownedCosmeticRecords: OwnedCosmeticRecord[];
  ownedCosmetics: string[];
  equippedFrame: string | null;
  equippedBackground: string | null;
  equippedEffect: string | null;
  tokenTransactions: TokenTransaction[];
  leaveRequests: LeaveRequest[];
  events: ZenythEvent[];
  rewards: RewardRecord[];
  announcements: AnnouncementItem[];
  recruitmentApps: RecruitmentApplication[];
  auditLogs: AuditLogEntry[];
  provostCases: ProvostCase[];
  notifications: NotificationItem[];
  toasts: ToastMessage[];

  // Interactive Actions
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  toggleEventRegistration: (eventId: string) => void;
  toggleTrainingEnrollment: (sessionId: string) => void;
  submitTrainingRequest: (focusArea: string, preferredTrainer: string, notes: string) => void;
  issueChallenge: (targetMemberId: string, format: CombatChallenge['format']) => void;
  respondToChallenge: (challengeId: string, accept: boolean) => void;
  initiateLadderDuel: (
    targetEntryId: string,
    format: LadderDuelFormat,
    scheduledWindow?: string,
    note?: string
  ) => void;
  respondToLadderDuel: (duelId: string, accept: boolean) => void;
  recordLadderDuelOutcome: (duelId: string, winnerId: string) => void;
  disputeLadderDuel: (duelId: string, reason?: string) => void;
  cancelLadderDuel: (duelId: string) => void;
  submitMeritProof: (questTitle: string, proofReference: string, notes: string) => void;
  claimMissionReward: (missionId: string) => void;
  claimBattlePassReward: (tier: number, track: BattlePassTrack) => void;
  redeemShopCosmetic: (itemId: string) => { ok: boolean; message: string };
  equipInventoryCosmetic: (itemId: string) => { ok: boolean; message: string };
  unequipCosmeticSlot: (slot: CosmeticCategory) => void;
  resetCosmeticAppearance: () => void;
  equipCosmeticItem: (kind: BattlePassRewardKind, value: string, displayLabel: string) => void;
  equipMemberTitle: (title: string) => void;
  performDailyCheckIn: () => void;
  claimStreakMilestone: (requiredDays: number) => void;
  submitLeaveRequest: (startDate: string, endDate: string, reason: string) => void;
  toggleAnnouncementRead: (announcementId: string) => void;
  markAnnouncementRead: (announcementId: string) => void;
  markAllAnnouncementsRead: () => void;

  // Management Actions (with Audit Logging)
  reviewRecruitmentApplication: (appId: string, decision: 'Approved' | 'Declined', reason: string) => void;
  updateMemberRank: (memberId: string, newRank: CombatRank, reason: string) => void;
  updateMemberRole: (memberId: string, newRole: string, reason: string) => void;
  removeMemberDemo: (memberId: string, reason: string) => void;
  reviewMeritSubmission: (submissionId: string, decision: 'Approved' | 'Returned', reason: string) => void;
  updateRewardStatus: (rewardId: string, status: RewardRecord['status'], reason: string) => void;
  completeEvaluation: (evalId: string, status: EvaluationRecord['status'], notes: string) => void;

  // Provost Restricted Actions
  updateProvostCaseStatus: (caseId: string, status: ProvostCase['status'], note: string) => void;
  addProvostEvidence: (caseId: string, label: string, type: ProvostCase['evidenceItems'][number]['type']) => void;

  // Multi-Developer Integration Layer (Mayank / Beastspace / Stupid)
  services: ZenythServiceRegistry;
  integrationModes: IntegrationModesSummary;
  memberIdentities: Record<string, MemberExternalIdentity>;
  getMemberIdentity: (memberId: string) => MemberExternalIdentity | null;
  updateMemberPrivacy: (privacy: Partial<MemberPresencePrivacy>) => Promise<void>;
  linkRobloxIdentity: (robloxHandleOrId: string) => Promise<{ ok: boolean; message?: string }>;
  unlinkRobloxIdentity: () => Promise<void>;
  linkRyujinWebsiteAccount: (uid: string, token: string) => Promise<{ ok: boolean; message: string }>;
  setSessionAuthToken: (token: string | null) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem(PREF_THEME_KEY);
  return saved === 'light' ? 'light' : 'dark';
}

function getInitialBool(key: string, fallback: boolean): boolean {
  if (typeof window === 'undefined') return fallback;
  const saved = window.localStorage.getItem(key);
  if (saved === 'true') return true;
  if (saved === 'false') return false;
  return fallback;
}

export function PlatformProvider({
  children,
  registry,
}: {
  children: React.ReactNode;
  registry?: ZenythServiceRegistry;
}) {
  const services = useMemo(() => registry ?? createServiceRegistry(), [registry]);
  const integrationModes = useMemo(() => getIntegrationModes(services), [services]);
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  // Default desktop Adaptive Dock state is State A — Compact (dockExpanded = false)
  const [dockExpanded, setDockExpandedState] = useState<boolean>(() =>
    getInitialBool(PREF_DOCK_EXPANDED_KEY, false)
  );
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() =>
    getInitialBool(PREF_REDUCED_MOTION_KEY, false)
  );

  const [demoRole, setDemoRoleState] = useState<DemoRole>('member');
  const [activeRoute, setActiveRoute] = useState<RouteId>(() => {
    if (typeof window !== 'undefined') {
      const resolved = resolveRouteFromPath(window.location.pathname);
      return canAccessRoute('member', resolved) ? resolved : 'overview';
    }
    return 'overview';
  });
  const [lastVisitedByCategory, setLastVisitedByCategory] = useState<
    Partial<Record<NavCategoryId, RouteId>>
  >(() => {
    if (typeof window !== 'undefined') {
      const resolved = resolveRouteFromPath(window.location.pathname);
      const safe = canAccessRoute('member', resolved) ? resolved : 'overview';
      return { [getCategoryForRoute(safe)]: safe };
    }
    return { home: 'overview' };
  });
  const [authMode, setAuthMode] = useState<AuthScreenMode | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'auth') return 'sign-in';
      if (params.get('view') === 'public') return 'public-gateway';
    }
    return null;
  });

  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [inspectedMemberId, setInspectedMemberId] = useState<string | null>(null);

  // Domain states seeded from demo fixtures
  const [members, setMembers] = useState<MemberRecord[]>(DEMO_MEMBERS);
  const [matches] = useState<CombatMatch[]>(DEMO_MATCH_HISTORY);
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>(DEMO_EVALUATIONS);
  const [challenges, setChallenges] = useState<CombatChallenge[]>(DEMO_CHALLENGES);
  const [ladderStandings, setLadderStandings] = useState<Record<CombatRank, LadderEntry[]>>(() =>
    buildInitialRankLadders(DEMO_MEMBERS)
  );
  const [ladderDuels, setLadderDuels] = useState<LadderDuelRecord[]>(INITIAL_LADDER_DUELS);
  const ladderPolicy = DEFAULT_LADDER_POLICY;
  const [trainers] = useState<TrainerProfile[]>(DEMO_TRAINERS);
  const [trainingSessions, setTrainingSessions] = useState<TrainingSession[]>(DEMO_TRAINING_SESSIONS);
  const [trainingRequests, setTrainingRequests] = useState<TrainingRequest[]>(DEMO_TRAINING_REQUESTS);
  const [meritQuests, setMeritQuests] = useState<MeritQuest[]>(DEMO_MERIT_QUESTS);
  const [meritSubmissions, setMeritSubmissions] = useState<MeritSubmission[]>(DEMO_MERIT_SUBMISSIONS);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [dailyStreak, setDailyStreak] = useState(4);
  const [dailyBestStreak, setDailyBestStreak] = useState(9);
  const [dailyClaimPhase, setDailyClaimPhase] = useState<DailyClaimPhase>('idle');
  const [dailyClaimHistory, setDailyClaimHistory] = useState<DailyClaimRecord[]>(
    INITIAL_DEMO_CLAIM_HISTORY
  );
  const [claimedMilestoneDays, setClaimedMilestoneDays] = useState<number[]>([]);
  const [memberXp, setMemberXp] = useState(1340);
  const memberXpTarget = 1600;
  const [seasonXp, setSeasonXp] = useState(2850);
  const [claimedMissionIds, setClaimedMissionIds] = useState<string[]>(['mis-d-drill']);
  const [battlePassClaimedFreeTiers, setBattlePassClaimedFreeTiers] = useState<number[]>([
    1, 2, 3, 4,
  ]);
  const [battlePassClaimedPremiumTiers, setBattlePassClaimedPremiumTiers] = useState<number[]>([]);
  const [battlePassPremiumUnlocked, setBattlePassPremiumUnlocked] = useState(false);
  const [cosmeticCatalog, setCosmeticCatalog] = useState<CosmeticCatalogItem[]>(DEMO_COSMETIC_CATALOG);
  const [ownedCosmeticRecords, setOwnedCosmeticRecords] =
    useState<OwnedCosmeticRecord[]>(INITIAL_OWNED_COSMETICS);
  const [ownedCosmetics, setOwnedCosmetics] = useState<string[]>([
    'still warming up',
    'quietly ranked',
    'theme-brushed-graphite',
  ]);
  const [equippedFrame, setEquippedFrame] = useState<string | null>(null);
  const [equippedBackground, setEquippedBackground] = useState<string | null>(
    'theme-brushed-graphite'
  );
  const [equippedEffect, setEquippedEffect] = useState<string | null>(null);
  const [tokenTransactions, setTokenTransactions] =
    useState<TokenTransaction[]>(INITIAL_TOKEN_TRANSACTIONS);
  const inFlightRedemptionsRef = useRef<Set<string>>(new Set());
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(DEMO_LEAVE_REQUESTS);
  const [events, setEvents] = useState<ZenythEvent[]>(DEMO_EVENTS);
  const [rewards, setRewards] = useState<RewardRecord[]>(DEMO_REWARDS);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(DEMO_ANNOUNCEMENTS);
  const [recruitmentApps, setRecruitmentApps] = useState<RecruitmentApplication[]>(DEMO_RECRUITMENT_APPLICATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(DEMO_AUDIT_LOGS);
  const [provostCases, setProvostCases] = useState<ProvostCase[]>(DEMO_PROVOST_CASES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [memberIdentities, setMemberIdentities] = useState<Record<string, MemberExternalIdentity>>({});

  const permissions = useMemo(() => ROLE_PERMISSIONS[demoRole], [demoRole]);
  const currentMember = useMemo(
    () => members.find((m) => m.id === 'mem-rev') ?? members[0],
    [members]
  );

  const memberIdsKey = useMemo(() => members.map((m) => m.id).join(','), [members]);

  // Live service hydration: runs strictly when each developer's backend URL is configured.
  // In default demo mode, zero network requests fire and existing fixtures remain authoritative.
  useEffect(() => {
    if (services.ryujin.mode !== 'live') return;
    const controller = new AbortController();
    void (async () => {
      try {
        const [questsRes, eventsRes] = await Promise.allSettled([
          services.ryujin.listQuests(controller.signal),
          services.ryujin.listEvents({ status: 'scheduled', limit: 50, signal: controller.signal }),
        ]);
        if (controller.signal.aborted) return;
        if (questsRes.status === 'fulfilled' && questsRes.value.length > 0) {
          setMeritQuests(questsRes.value.map(mapRyujinQuestToMeritQuest));
        }
        if (eventsRes.status === 'fulfilled' && eventsRes.value.length > 0) {
          setEvents(eventsRes.value.map(mapRyujinEventToZenythEvent));
        }
      } catch {
        // Keep demo fallback state if live Ryujin backend is unreachable
      }
    })();
    return () => controller.abort();
  }, [services]);

  useEffect(() => {
    if (services.presence.mode !== 'live') return;
    const ids = memberIdsKey ? memberIdsKey.split(',') : [];
    const unsubscribe = services.presence.subscribeToPresence(ids, (batch) => {
      setMemberIdentities((prev) => {
        const next = { ...prev };
        for (const [id, rawIdentity] of Object.entries(batch)) {
          const member = members.find((m) => m.id === id);
          next[id] = sanitizeExternalIdentity(rawIdentity, {
            isClassifiedRankX: member?.combatRank === 'X',
          });
        }
        return next;
      });
    });
    return unsubscribe;
  }, [services, memberIdsKey, members]);

  useEffect(() => {
    if (services.economy.mode !== 'live') return;
    const controller = new AbortController();
    void (async () => {
      try {
        const [snapshotRes, catalogRes, rewardsRes] = await Promise.allSettled([
          services.economy.getProfileSnapshot(currentMember.id, controller.signal),
          services.economy.getShopCatalog(controller.signal),
          services.economy.getRewardsLedger(currentMember.id, controller.signal),
        ]);
        if (controller.signal.aborted) return;
        if (snapshotRes.status === 'fulfilled' && snapshotRes.value) {
          const normalized = normalizeEconomySnapshot(snapshotRes.value, {
            memberId: currentMember.id,
            tokenBalance: currentMember.tokenBalance ?? 0,
            memberLevel: currentMember.memberLevel ?? 1,
            memberXp,
            memberXpTarget,
            seasonXp,
            battlePassPremiumUnlocked,
            battlePassClaimedFreeTiers,
            battlePassClaimedPremiumTiers,
            checkedInToday,
            dailyStreak,
            dailyBestStreak,
            claimedMilestoneDays,
            dailyClaimHistory,
            claimedMissionIds,
            achievements: currentMember.achievements,
            tokenTransactions,
            ownedCosmetics: ownedCosmeticRecords,
            equippedFrame,
            equippedBackground,
            equippedEffect,
            selectedTitle: currentMember.selectedTitle ?? null,
          });
          setMemberXp(normalized.memberXp);
          setSeasonXp(normalized.seasonXp);
          setBattlePassPremiumUnlocked(normalized.battlePassPremiumUnlocked);
          setBattlePassClaimedFreeTiers(normalized.battlePassClaimedFreeTiers);
          setBattlePassClaimedPremiumTiers(normalized.battlePassClaimedPremiumTiers);
          setCheckedInToday(normalized.checkedInToday);
          setDailyStreak(normalized.dailyStreak);
          setDailyBestStreak(normalized.dailyBestStreak);
          setClaimedMilestoneDays(normalized.claimedMilestoneDays);
          setDailyClaimHistory(normalized.dailyClaimHistory);
          setClaimedMissionIds(normalized.claimedMissionIds);
          setTokenTransactions(normalized.tokenTransactions);
          setOwnedCosmeticRecords(normalized.ownedCosmetics);
          setEquippedFrame(normalized.equippedFrame);
          setEquippedBackground(normalized.equippedBackground);
          setEquippedEffect(normalized.equippedEffect);
          setMembers((prev) =>
            prev.map((m) =>
              m.id === currentMember.id
                ? {
                    ...m,
                    tokenBalance: normalized.tokenBalance,
                    memberLevel: normalized.memberLevel,
                    selectedTitle: normalized.selectedTitle ?? m.selectedTitle,
                    achievements: normalized.achievements,
                  }
                : m
            )
          );
        }
        if (catalogRes.status === 'fulfilled' && catalogRes.value?.items?.length) {
          setCosmeticCatalog(catalogRes.value.items);
        }
        if (rewardsRes.status === 'fulfilled' && rewardsRes.value?.records?.length) {
          setRewards(rewardsRes.value.records);
        }
      } catch {
        // Keep deterministic local economy fallback if live backend is unavailable
      }
    })();
    return () => controller.abort();
    // Hydrate once on mount / active service change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [services, currentMember.id]);

  const evaluatedMissions = useMemo(
    () =>
      evaluateMissions({
        definitions: MISSION_DEFINITIONS,
        claimedMissionIds,
        checkedInToday,
        dailyStreak,
        matches,
        matchesPlayedTotal: currentMember.matchesPlayed,
        trainingSessions,
        events,
        memberSubmissions: meritSubmissions.filter((s) => s.memberId === currentMember.id),
      }),
    [
      claimedMissionIds,
      checkedInToday,
      dailyStreak,
      matches,
      currentMember.matchesPlayed,
      currentMember.id,
      trainingSessions,
      events,
      meritSubmissions,
    ]
  );

  // Sync HTML .dark class and meta theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0D0D0F' : '#ECE9E2');
    }
    try {
      window.localStorage.setItem(PREF_THEME_KEY, theme);
    } catch {
      // Ignore storage quota issues
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREF_DOCK_EXPANDED_KEY, String(dockExpanded));
    } catch {
      // Ignore
    }
  }, [dockExpanded]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREF_REDUCED_MOTION_KEY, String(reducedMotion));
    } catch {
      // Ignore
    }
  }, [reducedMotion]);

  const activeCategory = useMemo(() => getCategoryForRoute(activeRoute), [activeRoute]);

  const dockIndicators = useMemo(() => {
    const base = computeDockIndicators({
      checkedInToday,
      challenges,
      meritSubmissions,
      rewards,
      announcements,
      currentMemberId: currentMember.id,
    });
    const hasPendingLadderDuel = ladderDuels.some((d) => d.status === 'Pending');
    if (hasPendingLadderDuel) {
      return {
        categories: { ...base.categories, arena: 'Pending ladder duel' },
        routes: { ...base.routes, ladder: 'Pending ladder duel' },
      };
    }
    return base;
  }, [checkedInToday, challenges, ladderDuels, meritSubmissions, rewards, announcements, currentMember.id]);

  // Preserve browser back / forward navigation
  useEffect(() => {
    const onPopState = () => {
      const resolved = resolveRouteFromPath(window.location.pathname);
      const next = canAccessRoute(demoRole, resolved) ? resolved : 'overview';
      setAuthMode(null);
      setActiveRoute(next);
      setLastVisitedByCategory((prev) => ({
        ...prev,
        [getCategoryForRoute(next)]: next,
      }));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [demoRole]);

  // Global Cmd+K / Ctrl+K shortcut for Raycast-style Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!authMode) {
          setCommandPaletteOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authMode]);

  const pushToast = (
    title: string,
    description?: string,
    variant: ToastMessage['variant'] = 'default'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setTheme = (t: ThemeMode) => setThemeState(t);
  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setDockExpanded = (v: boolean) => setDockExpandedState(v);
  const toggleDockExpanded = () => setDockExpandedState((prev) => !prev);
  const sidebarCollapsed = !dockExpanded;
  const setSidebarCollapsed = (v: boolean) => setDockExpandedState(!v);
  const toggleSidebar = toggleDockExpanded;
  const setReducedMotion = (v: boolean) => setReducedMotionState(v);

  const commitRoute = (route: RouteId, replaceHistory = false) => {
    setAuthMode(null);
    setActiveRoute(route);
    setLastVisitedByCategory((prev) => ({
      ...prev,
      [getCategoryForRoute(route)]: route,
    }));
    if (typeof window !== 'undefined') {
      const targetPath = getPathForRoute(route);
      if (window.location.pathname !== targetPath) {
        try {
          if (replaceHistory) {
            window.history.replaceState({ route }, '', targetPath);
          } else {
            window.history.pushState({ route }, '', targetPath);
          }
        } catch {
          // Ignore restricted history API contexts
        }
      }
    }
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const navigate = (route: RouteId) => {
    if (!canAccessRoute(demoRole, route)) {
      pushToast(
        'Access restricted in current role preview',
        'Switch your development role preview in Appearance or the top bar to inspect this workspace.',
        'warning'
      );
      return;
    }
    commitRoute(route);
  };

  const selectCategory = (categoryId: NavCategoryId) => {
    const target = resolveCategoryTargetRoute(categoryId, demoRole, lastVisitedByCategory);
    if (!target) return;
    if (target !== activeRoute) {
      commitRoute(target);
    }
  };

  const setDemoRole = (role: DemoRole) => {
    setDemoRoleState(role);
    if (!canAccessRoute(role, activeRoute)) {
      commitRoute('overview', true);
    }
    pushToast(
      `Role preview: ${ROLE_PERMISSIONS[role].label}`,
      'Development-only preview active. Final authorization will be enforced server-side.'
    );
  };

  const openAuth = (mode: AuthScreenMode = 'sign-in') => {
    setCommandPaletteOpen(false);
    setAuthMode(mode);
  };

  const closeAuth = () => {
    setAuthMode(null);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const toggleEventRegistration = (eventId: string) => {
    const existingEvent = events.find((e) => e.id === eventId);
    const willRegister = existingEvent ? !existingEvent.registered : true;
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const nextReg = !ev.registered;
        const nextCount = nextReg
          ? Math.min(ev.maxParticipants, ev.participantsCount + 1)
          : Math.max(0, ev.participantsCount - 1);
        const nextParticipants = nextReg
          ? Array.from(new Set([...ev.participants, currentMember.displayName]))
          : ev.participants.filter((p) => p !== currentMember.displayName);
        pushToast(
          nextReg ? 'now actually show up.' : 'registration withdrawn.',
          ev.title,
          nextReg ? 'success' : 'default'
        );
        return {
          ...ev,
          registered: nextReg,
          participantsCount: nextCount,
          participants: nextParticipants,
        };
      })
    );
    if (services.ryujin.mode === 'live') {
      const numericId = Number(eventId.replace(/^ryujin-evt-/, ''));
      if (Number.isFinite(numericId) && numericId > 0) {
        void (willRegister
          ? services.ryujin.registerForEvent(numericId)
          : services.ryujin.withdrawFromEvent(numericId)
        ).catch(() => undefined);
      }
    }
  };

  const toggleTrainingEnrollment = (sessionId: string) => {
    setTrainingSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        if (!s.enrolled && s.seatsTaken >= s.seatLimit) {
          pushToast('Session full', 'This training session has reached its seat limit.', 'warning');
          return s;
        }
        const nextEnrolled = !s.enrolled;
        pushToast(
          nextEnrolled ? 'Seat reserved (Demo)' : 'Enrollment cancelled (Demo)',
          s.title,
          nextEnrolled ? 'success' : 'default'
        );
        return {
          ...s,
          enrolled: nextEnrolled,
          seatsTaken: nextEnrolled ? s.seatsTaken + 1 : Math.max(0, s.seatsTaken - 1),
        };
      })
    );
  };

  const submitTrainingRequest = (focusArea: string, preferredTrainer: string, notes: string) => {
    const newReq: TrainingRequest = {
      id: `treq-${Date.now()}`,
      memberName: currentMember.displayName,
      focusArea: focusArea.trim(),
      preferredTrainer,
      notes: notes.trim(),
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Pending',
    };
    setTrainingRequests((prev) => [newReq, ...prev]);
    pushToast('Training request logged (Demo)', `Focus: ${newReq.focusArea}`, 'success');
  };

  const issueChallenge = (targetMemberId: string, format: CombatChallenge['format']) => {
    const target = members.find((m) => m.id === targetMemberId);
    if (!target) return;
    const newChallenge: CombatChallenge = {
      id: `chl-${Date.now()}`,
      challengerName: currentMember.displayName,
      targetName: target.displayName,
      targetRank: target.combatRank,
      format,
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Open',
    };
    setChallenges((prev) => [newChallenge, ...prev]);
    pushToast(
      `Challenge sent to ${target.displayName} (Demo)`,
      `${format} · Pending opponent acceptance`,
      'success'
    );
  };

  const respondToChallenge = (challengeId: string, accept: boolean) => {
    setChallenges((prev) =>
      prev.map((c) =>
        c.id === challengeId ? { ...c, status: accept ? 'Accepted' : 'Completed' } : c
      )
    );
    pushToast(
      accept ? 'Challenge accepted (Demo)' : 'Challenge declined (Demo)',
      'Match coordination will sync with Discord once connected.'
    );
  };

  const initiateLadderDuel = (
    targetEntryId: string,
    format: LadderDuelFormat,
    scheduledWindow?: string,
    note?: string
  ) => {
    const rankEntries = ladderStandings[currentMember.combatRank] ?? [];
    const challenger = rankEntries.find(
      (e) =>
        e.memberId === currentMember.id ||
        e.displayName.toLowerCase() === currentMember.displayName.toLowerCase()
    );
    const target = rankEntries.find((e) => e.id === targetEntryId);
    if (!challenger || !target) return;

    const check = evaluateDuelEligibility({
      entries: rankEntries,
      challengerId: challenger.id,
      targetId: target.id,
      activeDuels: ladderDuels,
      policy: ladderPolicy,
    });

    if (!check.eligible) {
      pushToast('duel unavailable.', check.reason ?? 'eligibility requirements not met.', 'warning');
      return;
    }

    const newDuel: LadderDuelRecord = {
      id: `ld-${Date.now()}`,
      rank: currentMember.combatRank,
      challengerId: challenger.id,
      challengerName: challenger.displayName,
      challengerPosition: challenger.position,
      defenderId: target.id,
      defenderName: target.displayName,
      defenderPosition: target.position,
      format,
      createdAt: new Date().toISOString().slice(0, 10),
      scheduledWindow,
      note,
      status: 'Scheduled',
    };

    setLadderDuels((prev) => [newDuel, ...prev]);
    pushToast(
      `duel locked against ${target.displayName}.`,
      `win to claim position #${target.position} on rank ${currentMember.combatRank}.`,
      'success'
    );
  };

  const respondToLadderDuel = (duelId: string, accept: boolean) => {
    setLadderDuels((prev) =>
      prev.map((d) =>
        d.id === duelId ? { ...d, status: accept ? 'Scheduled' : 'Declined' } : d
      )
    );
    pushToast(
      accept ? 'ladder duel accepted.' : 'ladder duel declined.',
      accept
        ? 'match coordination syncs through discord.'
        : 'no position change recorded.'
    );
  };

  const recordLadderDuelOutcome = (duelId: string, winnerId: string) => {
    const duel = ladderDuels.find((d) => d.id === duelId);
    if (!duel || duel.status === 'Completed' || duel.status === 'Disputed') return;

    const challengerWon = winnerId === duel.challengerId;
    if (challengerWon) {
      setLadderStandings((prev) =>
        applyVerifiedDuelOutcome({
          standings: prev,
          duel,
          winnerId,
        })
      );
    }

    setLadderDuels((prev) =>
      prev.map((d) =>
        d.id === duelId
          ? {
              ...d,
              status: 'Completed',
              winnerId,
            }
          : d
      )
    );

    const isSelfChallenger = duel.challengerName.toLowerCase() === currentMember.displayName.toLowerCase();
    if (challengerWon && isSelfChallenger) {
      pushToast(
        `position #${duel.defenderPosition} claimed.`,
        `you moved up on the rank ${duel.rank} ladder.`,
        'success'
      );
    } else if (!challengerWon && isSelfChallenger) {
      pushToast(
        'positions unchanged.',
        `you stay at #${duel.challengerPosition}. run it back whenever you're ready.`
      );
    } else if (challengerWon) {
      pushToast(
        `position #${duel.defenderPosition} conceded.`,
        `${duel.challengerName} moved into #${duel.defenderPosition}.`
      );
    } else {
      pushToast(
        `position #${duel.defenderPosition} defended.`,
        'standings remain unchanged.',
        'success'
      );
    }
  };

  const disputeLadderDuel = (duelId: string, reason = 'flagged for referee review') => {
    setLadderDuels((prev) =>
      prev.map((d) =>
        d.id === duelId ? { ...d, status: 'Disputed', disputeReason: reason } : d
      )
    );
    pushToast(
      'duel result flagged for review.',
      'ladder positions stay frozen until verified.',
      'warning'
    );
  };

  const cancelLadderDuel = (duelId: string) => {
    setLadderDuels((prev) =>
      prev.map((d) => (d.id === duelId ? { ...d, status: 'Cancelled' } : d))
    );
    pushToast('ladder duel withdrawn.', 'positions remain unchanged.');
  };

  const submitMeritProof = (questTitle: string, proofReference: string, notes: string) => {
    const item: MeritSubmission = {
      id: `msub-${Date.now()}`,
      memberId: currentMember.id,
      memberName: currentMember.displayName,
      questTitle,
      proofReference: proofReference.trim(),
      notes: notes.trim(),
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Pending Review',
    };
    setMeritSubmissions((prev) => [item, ...prev]);
    if (services.ryujin.mode === 'live') {
      void services.ryujin
        .submitMeritClaim({
          title: questTitle,
          proof: [proofReference.trim(), notes.trim()].filter(Boolean).join(' — '),
        })
        .catch(() => undefined);
    }
    pushToast('now we wait.', `${questTitle} · queued for officer verification`, 'success');
  };

  const appendTokenTransaction = (entry: Omit<TokenTransaction, 'id' | 'referenceId' | 'dateIso' | 'timeLabel' | 'status'>) => {
    const now = new Date();
    const dateIso = now.toISOString().slice(0, 10);
    const timeLabel = `${now.toISOString().slice(11, 16)} UTC`;
    const suffix = Math.floor(100 + Math.random() * 900);
    const txn: TokenTransaction = {
      id: `txn-${Date.now()}-${suffix}`,
      referenceId: `ZT-${dateIso.replace(/-/g, '')}-${suffix}`,
      dateIso,
      timeLabel,
      status: 'Confirmed',
      ...entry,
    };
    setTokenTransactions((prev) => [txn, ...prev]);
  };

  const claimMissionReward = (missionId: string) => {
    const target = evaluatedMissions.find((m) => m.id === missionId);
    if (!target || target.state !== 'Ready to claim') return;

    setClaimedMissionIds((prev) => (prev.includes(missionId) ? prev : [...prev, missionId]));

    if (target.rewardCurrency === 'ZT') {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === currentMember.id
            ? { ...m, tokenBalance: (m.tokenBalance ?? 0) + target.rewardAmount }
            : m
        )
      );
      appendTokenTransaction({
        direction: 'earned',
        source: 'Mission',
        description: `Mission claimed · ${target.title.toLowerCase()}`,
        amount: target.rewardAmount,
        associatedItem: target.title,
      });
    } else if (target.rewardCurrency === 'Season XP') {
      setSeasonXp((prev) => prev + target.rewardAmount);
    } else if (target.rewardCurrency === 'Permanent XP') {
      setMemberXp((prev) => prev + target.rewardAmount);
    }

    if (target.secondarySeasonXp && target.rewardCurrency !== 'Season XP') {
      setSeasonXp((prev) => prev + target.secondarySeasonXp!);
    }

    if (services.economy.mode === 'live') {
      void services.economy.claimMission(currentMember.id, missionId).catch(() => undefined);
    }

    pushToast('one less thing to do.', `${target.title} · ${formatMissionReward(target)}`, 'success');
  };

  const claimBattlePassReward = (tier: number, track: BattlePassTrack) => {
    const tierDef = BATTLE_PASS_TIERS.find((t) => t.tier === tier);
    if (!tierDef) return;
    const progress = computeSeasonProgress(seasonXp);
    const tileState = evaluateTrackTileState({
      tier,
      track,
      currentTier: progress.currentTier,
      claimedFreeTiers: battlePassClaimedFreeTiers,
      claimedPremiumTiers: battlePassClaimedPremiumTiers,
      premiumUnlocked: battlePassPremiumUnlocked,
    });
    if (tileState !== 'ready') return;

    const reward = track === 'free' ? tierDef.free : tierDef.premium;
    if (track === 'free') {
      setBattlePassClaimedFreeTiers((prev) => (prev.includes(tier) ? prev : [...prev, tier]));
    } else {
      setBattlePassClaimedPremiumTiers((prev) => (prev.includes(tier) ? prev : [...prev, tier]));
    }

    if (reward.kind === 'zt' && reward.ztAmount) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === currentMember.id
            ? { ...m, tokenBalance: (m.tokenBalance ?? 0) + reward.ztAmount! }
            : m
        )
      );
      appendTokenTransaction({
        direction: 'earned',
        source: 'Battle Pass',
        description: `Battle pass · tier ${tier} token stipend`,
        amount: reward.ztAmount,
        associatedItem: `Season 01 · Tier ${tier}`,
      });
    } else if (reward.cosmeticValue) {
      setOwnedCosmetics((prev) =>
        prev.includes(reward.cosmeticValue!) ? prev : [...prev, reward.cosmeticValue!]
      );
      const matchingCatalog = cosmeticCatalog.find((c) => c.value === reward.cosmeticValue);
      if (matchingCatalog) {
        setOwnedCosmeticRecords((prev) =>
          prev.some((r) => r.itemId === matchingCatalog.id)
            ? prev
            : [
                {
                  itemId: matchingCatalog.id,
                  acquiredAt: new Date().toISOString().slice(0, 10),
                  source: 'Battle Pass',
                },
                ...prev,
              ]
        );
      }
    }

    pushToast('all yours.', `tier ${tier} · ${reward.name}`, 'success');
  };

  const redeemShopCosmetic = (itemId: string): { ok: boolean; message: string } => {
    const item = cosmeticCatalog.find((c) => c.id === itemId);
    const currentBalance = currentMember.tokenBalance ?? 0;
    const idempotencyKey = `redeem:${currentMember.id}:${itemId}`;

    const check = evaluateRedemption({
      item,
      currentBalance,
      ownedRecords: ownedCosmeticRecords,
      memberRank: currentMember.combatRank,
      inFlightKeys: inFlightRedemptionsRef.current,
      idempotencyKey,
    });

    if (!check.ok || !item) {
      pushToast(check.message, item?.name, 'warning');
      return { ok: false, message: check.message };
    }

    inFlightRedemptionsRef.current.add(idempotencyKey);
    try {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === currentMember.id
            ? { ...m, tokenBalance: Math.max(0, (m.tokenBalance ?? 0) - item.price) }
            : m
        )
      );
      setOwnedCosmeticRecords((prev) => [
        {
          itemId: item.id,
          acquiredAt: new Date().toISOString().slice(0, 10),
          source: 'Shop',
        },
        ...prev,
      ]);
      setOwnedCosmetics((prev) => (prev.includes(item.value) ? prev : [...prev, item.value]));
      appendTokenTransaction({
        direction: 'spent',
        source: 'Shop Redemption',
        description: `Redeemed ${item.name}`,
        amount: item.price,
        associatedItem: `${item.name} (${item.category.slice(0, -1)})`,
      });
      pushToast('all yours.', `${item.name} · added to inventory.`, 'success');
      return { ok: true, message: 'all yours.' };
    } finally {
      window.setTimeout(() => {
        inFlightRedemptionsRef.current.delete(idempotencyKey);
      }, 250);
    }
  };

  const equipInventoryCosmetic = (itemId: string): { ok: boolean; message: string } => {
    const check = evaluateEquipEligibility({
      itemId,
      catalog: cosmeticCatalog,
      ownedRecords: ownedCosmeticRecords,
    });
    const item = cosmeticCatalog.find((c) => c.id === itemId);
    if (!check.ok || !item) {
      pushToast(check.message, item?.name, 'warning');
      return { ok: false, message: check.message };
    }

    if (item.category === 'frames') {
      setEquippedFrame(item.value);
    } else if (item.category === 'titles') {
      setMembers((prev) =>
        prev.map((m) => (m.id === currentMember.id ? { ...m, selectedTitle: item.value } : m))
      );
    } else if (item.category === 'themes') {
      setEquippedBackground(item.value);
    } else if (item.category === 'effects') {
      setEquippedEffect(item.value);
    }

    pushToast('looking good actually.', `${item.name} equipped on your profile.`, 'success');
    return { ok: true, message: 'looking good actually.' };
  };

  const unequipCosmeticSlot = (slot: CosmeticCategory) => {
    if (slot === 'frames') setEquippedFrame(null);
    if (slot === 'themes') setEquippedBackground(null);
    if (slot === 'effects') setEquippedEffect(null);
    if (slot === 'titles') {
      setMembers((prev) =>
        prev.map((m) => (m.id === currentMember.id ? { ...m, selectedTitle: '' } : m))
      );
    }
    pushToast('back to basics ig.', `removed equipped ${slot.slice(0, -1)}.`);
  };

  const resetCosmeticAppearance = () => {
    setEquippedFrame(null);
    setEquippedBackground(null);
    setEquippedEffect(null);
    setMembers((prev) =>
      prev.map((m) => (m.id === currentMember.id ? { ...m, selectedTitle: '' } : m))
    );
    pushToast('back to basics ig.', 'restored default zenyth appearance.');
  };

  const equipMemberTitle = (title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setMembers((prev) =>
      prev.map((m) => (m.id === currentMember.id ? { ...m, selectedTitle: clean } : m))
    );
    pushToast('title updated.', `now displaying "${clean}" on your profile.`, 'success');
  };

  const equipCosmeticItem = (
    kind: BattlePassRewardKind,
    value: string,
    displayLabel: string
  ) => {
    if (kind === 'title') {
      equipMemberTitle(value);
      return;
    }
    if (kind === 'frame') {
      setEquippedFrame(value);
      pushToast('looking good actually.', displayLabel, 'success');
      return;
    }
    if (kind === 'background') {
      setEquippedBackground(value);
      pushToast('looking good actually.', displayLabel, 'success');
      return;
    }
    if (kind === 'effect') {
      setEquippedEffect(value);
      pushToast('looking good actually.', displayLabel, 'success');
    }
  };

  const performDailyCheckIn = () => {
    if (dailyClaimPhase === 'pending') return;
    const now = new Date();
    const cycleKey = getUtcCycleKey(now);
    const guard = canClaimDailyCycle({
      cycleKey,
      checkedInToday,
      claimHistory: dailyClaimHistory,
    });
    if (!guard.eligible) return;

    const dayInCycle = (dailyStreak % DAILY_REWARD_SCHEDULE.length) + 1;
    const rewardSlot = DAILY_REWARD_SCHEDULE[dayInCycle - 1];
    const tokenGain = rewardSlot?.tokens ?? 120;
    const xpGain = rewardSlot?.xp ?? 60;

    setDailyClaimPhase('pending');

    const commitClaim = () => {
      const nextStreak = dailyStreak + 1;
      setCheckedInToday(true);
      setDailyStreak(nextStreak);
      setDailyBestStreak((prev) => Math.max(prev, nextStreak));
      setMemberXp((prev) => prev + xpGain);
      setMembers((prev) =>
        prev.map((m) =>
          m.id === currentMember.id
            ? { ...m, tokenBalance: (m.tokenBalance ?? 0) + tokenGain }
            : m
        )
      );
      appendTokenTransaction({
        direction: 'earned',
        source: 'Daily Check-In',
        description: `Daily check-in · day ${dayInCycle} streak`,
        amount: tokenGain,
        associatedItem: `Day ${dayInCycle} Daily Cycle`,
      });
      const newRecord: DailyClaimRecord = {
        id: `clm-${cycleKey}`,
        cycleKey,
        dateLabel: formatUtcShortDate(now),
        dayInCycle,
        tokens: tokenGain,
        xp: xpGain,
        status: 'confirmed',
        source: 'web',
      };
      setDailyClaimHistory((prev) => [newRecord, ...prev]);
      setDailyClaimPhase('confirmed');
      if (services.economy.mode === 'live') {
        void services.economy.claimDailyReward(currentMember.id, cycleKey).catch(() => undefined);
      }
      if (services.ryujin.mode === 'live') {
        void services.ryujin.dailyCheckIn().catch(() => undefined);
      }
      pushToast(
        'daily reward claimed.',
        `+${tokenGain} zt · +${xpGain} xp confirmed for today.`,
        'success'
      );
    };

    if (reducedMotion) {
      commitClaim();
    } else {
      window.setTimeout(commitClaim, 220);
    }
  };

  const claimStreakMilestone = (requiredDays: number) => {
    const evaluated = evaluateStreakMilestones({
      currentStreak: dailyStreak,
      bestStreak: dailyBestStreak,
      claimedMilestoneDays,
    });
    const target = evaluated.find((m) => m.requiredDays === requiredDays);
    const config = STREAK_MILESTONE_CONFIGS.find((c) => c.requiredDays === requiredDays);
    if (!target || !config || target.state !== 'claimable') return;

    setClaimedMilestoneDays((prev) => [...prev, requiredDays]);
    setMemberXp((prev) => prev + config.xp);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === currentMember.id
          ? { ...m, tokenBalance: (m.tokenBalance ?? 0) + config.tokens }
          : m
      )
    );
    appendTokenTransaction({
      direction: 'earned',
      source: 'Streak Milestone',
      description: `Streak milestone · ${config.label.toLowerCase()}`,
      amount: config.tokens,
      associatedItem: config.label,
    });
    if (services.economy.mode === 'live') {
      void services.economy
        .claimStreakMilestone(currentMember.id, requiredDays)
        .catch(() => undefined);
    }
    pushToast(
      `${config.label} unlocked.`,
      `+${config.tokens.toLocaleString()} zt · +${config.xp.toLocaleString()} xp confirmed.`,
      'success'
    );
  };

  const submitLeaveRequest = (startDate: string, endDate: string, reason: string) => {
    const req: LeaveRequest = {
      id: `lv-${Date.now()}`,
      startDate,
      endDate,
      reason: reason.trim(),
      status: 'Pending',
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setLeaveRequests((prev) => [req, ...prev]);
    if (services.ryujin.mode === 'live') {
      void services.ryujin
        .submitLeaveRequest({
          start_date: startDate,
          end_date: endDate,
          reason: reason.trim(),
        })
        .catch(() => undefined);
    }
    pushToast('Leave request recorded (Demo)', `${startDate} to ${endDate}`, 'success');
  };

  const toggleAnnouncementRead = (announcementId: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === announcementId ? { ...a, read: !a.read } : a))
    );
  };

  const markAnnouncementRead = (announcementId: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === announcementId && !a.read ? { ...a, read: true } : a))
    );
  };

  const markAllAnnouncementsRead = () => {
    setAnnouncements((prev) => prev.map((a) => (a.read ? a : { ...a, read: true })));
  };

  // --- Management actions with audit records ---
  const appendAudit = (
    action: string,
    targetName: string,
    summary: string,
    reason: string,
    severity: AuditLogEntry['severity']
  ) => {
    const entry = createAuditLogEntry({
      actorName: currentMember.displayName,
      actorRole: permissions.label,
      action,
      targetName,
      summary,
      reason,
      severity,
    });
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const reviewRecruitmentApplication = (
    appId: string,
    decision: 'Approved' | 'Declined',
    reason: string
  ) => {
    const target = recruitmentApps.find((a) => a.id === appId);
    if (!target) return;
    setRecruitmentApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: decision } : a))
    );
    appendAudit(
      `Recruitment ${decision}`,
      target.applicantName,
      `Application for ${target.applicantName} (${target.robloxHandle}) marked ${decision}`,
      reason,
      'Elevated'
    );
    pushToast(`Application ${decision.toLowerCase()} (Demo)`, target.applicantName, 'success');
  };

  const updateMemberRank = (memberId: string, newRank: CombatRank, reason: string) => {
    const target = members.find((m) => m.id === memberId);
    if (!target) return;
    const prevRank = target.combatRank;
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, combatRank: newRank } : m))
    );
    appendAudit(
      'Combat Rank Updated',
      target.displayName,
      `Changed combat rank from ${prevRank} to ${newRank}`,
      reason,
      'Sensitive'
    );
    pushToast(
      `Rank updated to ${newRank} (Demo)`,
      `${target.displayName} · Recorded in Audit Logs`,
      'success'
    );
  };

  const updateMemberRole = (memberId: string, newRole: string, reason: string) => {
    const target = members.find((m) => m.id === memberId);
    if (!target) return;
    const prevRole = target.orgRole;
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, orgRole: newRole } : m))
    );
    appendAudit(
      'Role Updated',
      target.displayName,
      `Changed organizational role from ${prevRole} to ${newRole}`,
      reason,
      'Sensitive'
    );
    pushToast(`Role updated (Demo)`, `${target.displayName} → ${newRole}`, 'success');
  };

  const removeMemberDemo = (memberId: string, reason: string) => {
    const target = members.find((m) => m.id === memberId);
    if (!target || target.id === 'mem-rev') return;
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, membershipStatus: 'Suspended' } : m))
    );
    appendAudit(
      'Membership Suspended',
      target.displayName,
      `Marked ${target.displayName} (${target.uid}) as Suspended in demo roster`,
      reason,
      'Sensitive'
    );
    pushToast('Membership status updated (Demo)', `${target.displayName} suspended · Logged`, 'warning');
  };

  const reviewMeritSubmission = (
    submissionId: string,
    decision: 'Approved' | 'Returned',
    reason: string
  ) => {
    const sub = meritSubmissions.find((s) => s.id === submissionId);
    if (!sub) return;
    setMeritSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? { ...s, status: decision, reviewedBy: currentMember.displayName }
          : s
      )
    );
    appendAudit(
      `Merit Submission ${decision}`,
      sub.memberName,
      `${sub.questTitle} (${sub.proofReference}) marked ${decision}`,
      reason,
      'Standard'
    );
    pushToast(
      decision === 'Approved' ? 'would u look at that.' : 'contribution returned.',
      `${sub.memberName} · ${sub.questTitle}`,
      decision === 'Approved' ? 'success' : 'warning'
    );
  };

  const updateRewardStatus = (
    rewardId: string,
    status: RewardRecord['status'],
    reason: string
  ) => {
    const rec = rewards.find((r) => r.id === rewardId);
    if (!rec) return;
    setRewards((prev) =>
      prev.map((r) =>
        r.id === rewardId
          ? {
              ...r,
              status,
              paidAt: status === 'Paid' ? new Date().toISOString().slice(0, 10) : r.paidAt,
            }
          : r
      )
    );
    appendAudit(
      `Reward Marked ${status}`,
      rec.referenceCode,
      `${rec.title} transitioned from ${rec.status} to ${status}`,
      reason,
      'Sensitive'
    );
    pushToast(
      status === 'Paid'
        ? 'would u look at that.'
        : status === 'Approved'
          ? 'well, that worked out.'
          : 'now we wait.',
      `${rec.referenceCode} · ${status.toLowerCase()}`,
      'success'
    );
  };

  const completeEvaluation = (
    evalId: string,
    status: EvaluationRecord['status'],
    notes: string
  ) => {
    const item = evaluations.find((e) => e.id === evalId);
    if (!item) return;
    setEvaluations((prev) =>
      prev.map((e) => (e.id === evalId ? { ...e, status, notes: notes.trim() || e.notes } : e))
    );
    appendAudit(
      'Evaluation Updated',
      item.memberName,
      `Rank ${item.targetRank} evaluation marked ${status}`,
      notes.trim() || 'Evaluation panel status update',
      'Elevated'
    );
    pushToast('Evaluation record updated (Demo)', `${item.memberName} → ${status}`, 'success');
  };

  const updateProvostCaseStatus = (
    caseId: string,
    status: ProvostCase['status'],
    note: string
  ) => {
    setProvostCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status,
              history: [
                {
                  timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
                  note: `Status changed to ${status}: ${note.trim()}`,
                },
                ...c.history,
              ],
            }
          : c
      )
    );
    pushToast('Case record updated (Sanitized Demo)', `Status → ${status}`, 'success');
  };

  const addProvostEvidence = (
    caseId: string,
    label: string,
    type: ProvostCase['evidenceItems'][number]['type']
  ) => {
    setProvostCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              evidenceItems: [
                {
                  id: `ev-${Date.now()}`,
                  label: label.trim(),
                  recordedAt: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
                  type,
                },
                ...c.evidenceItems,
              ],
              history: [
                {
                  timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
                  note: `Evidence indexed: ${label.trim()} (${type})`,
                },
                ...c.history,
              ],
            }
          : c
      )
    );
    pushToast('Evidence logged (Sanitized Demo)', label.trim(), 'success');
  };

  // --- Multi-Developer Integration Helpers ---
  const getMemberIdentity = (memberId: string): MemberExternalIdentity | null => {
    const live = memberIdentities[memberId];
    if (live) return live;
    const member = members.find((m) => m.id === memberId);
    if (!member) return null;
    return buildFallbackExternalIdentity(member);
  };

  const updateMemberPrivacy = async (privacy: Partial<MemberPresencePrivacy>) => {
    const updated = await services.presence.updatePrivacyPreferences(currentMember.id, privacy);
    setMemberIdentities((prev) => {
      const existing = prev[currentMember.id] ?? buildFallbackExternalIdentity(currentMember);
      return {
        ...prev,
        [currentMember.id]: sanitizeExternalIdentity(
          { ...existing, privacy: updated },
          { isClassifiedRankX: currentMember.combatRank === 'X' }
        ),
      };
    });
  };

  const linkRobloxIdentity = async (
    robloxHandleOrId: string
  ): Promise<{ ok: boolean; message?: string }> => {
    const result = await services.presence.linkRobloxAccount({
      memberId: currentMember.id,
      robloxUsernameOrId: robloxHandleOrId,
    });
    if (result.ok && result.roblox?.username) {
      const nextHandle = result.roblox.username;
      setMembers((prev) =>
        prev.map((m) =>
          m.id === currentMember.id ? { ...m, robloxHandle: nextHandle } : m
        )
      );
      setMemberIdentities((prev) => {
        const existing = prev[currentMember.id] ?? buildFallbackExternalIdentity(currentMember);
        return {
          ...prev,
          [currentMember.id]: sanitizeExternalIdentity(
            { ...existing, roblox: result.roblox! },
            { isClassifiedRankX: currentMember.combatRank === 'X' }
          ),
        };
      });
    }
    return { ok: result.ok, message: result.message };
  };

  const unlinkRobloxIdentity = async () => {
    await services.presence.unlinkRobloxAccount(currentMember.id);
    setMembers((prev) =>
      prev.map((m) => (m.id === currentMember.id ? { ...m, robloxHandle: '' } : m))
    );
    setMemberIdentities((prev) => {
      const existing = prev[currentMember.id] ?? buildFallbackExternalIdentity(currentMember);
      return {
        ...prev,
        [currentMember.id]: sanitizeExternalIdentity(
          {
            ...existing,
            roblox: {
              linkStatus: 'unlinked',
              userId: null,
              username: '',
              displayName: null,
              avatarUrl: null,
              profileUrl: null,
              presence: null,
            },
          },
          { isClassifiedRankX: currentMember.combatRank === 'X' }
        ),
      };
    });
  };

  const linkRyujinWebsiteAccount = async (
    uid: string,
    token: string
  ): Promise<{ ok: boolean; message: string }> => {
    if (!uid.trim() || !token.trim()) {
      return { ok: false, message: 'Enter both your Zenyth UID and one-time link token.' };
    }
    try {
      const res = await services.ryujin.linkWebsiteAccount({
        uid: uid.trim(),
        token: token.trim(),
        website_account_id: currentMember.id,
      });
      if (res.linked) {
        setMembers((prev) =>
          prev.map((m) =>
            m.id === currentMember.id ? { ...m, uid: res.uid, verified: true } : m
          )
        );
        return { ok: true, message: `Linked credential ${res.uid}.` };
      }
      return { ok: false, message: 'Credential could not be linked.' };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to link Ryujin account.',
      };
    }
  };

  const setSessionAuthToken = (token: string | null) => {
    setInMemoryAuthToken(token);
  };

  const value: PlatformContextValue = {
    activeRoute,
    activeCategory,
    navigate,
    selectCategory,
    dockIndicators,
    authMode,
    openAuth,
    closeAuth,
    theme,
    setTheme,
    toggleTheme,
    dockExpanded,
    setDockExpanded,
    toggleDockExpanded,
    sidebarCollapsed,
    setSidebarCollapsed,
    toggleSidebar,
    reducedMotion,
    setReducedMotion,
    commandPaletteOpen,
    setCommandPaletteOpen,
    inspectedMemberId,
    inspectMember: setInspectedMemberId,
    demoRole,
    setDemoRole,
    permissions,
    currentMember,
    members,
    matches,
    evaluations,
    challenges,
    ladderStandings,
    ladderDuels,
    ladderPolicy,
    trainers,
    trainingSessions,
    trainingRequests,
    meritQuests,
    meritSubmissions,
    checkedInToday,
    dailyStreak,
    dailyBestStreak,
    dailyClaimPhase,
    dailyClaimHistory,
    claimedMilestoneDays,
    memberXp,
    memberXpTarget,
    seasonXp,
    claimedMissionIds,
    evaluatedMissions,
    battlePassClaimedFreeTiers,
    battlePassClaimedPremiumTiers,
    battlePassPremiumUnlocked,
    cosmeticCatalog,
    ownedCosmeticRecords,
    ownedCosmetics,
    equippedFrame,
    equippedBackground,
    equippedEffect,
    tokenTransactions,
    leaveRequests,
    events,
    rewards,
    announcements,
    recruitmentApps,
    auditLogs,
    provostCases,
    notifications,
    toasts,
    pushToast,
    dismissToast,
    markAllNotificationsRead,
    markNotificationRead,
    toggleEventRegistration,
    toggleTrainingEnrollment,
    submitTrainingRequest,
    issueChallenge,
    respondToChallenge,
    initiateLadderDuel,
    respondToLadderDuel,
    recordLadderDuelOutcome,
    disputeLadderDuel,
    cancelLadderDuel,
    submitMeritProof,
    claimMissionReward,
    claimBattlePassReward,
    redeemShopCosmetic,
    equipInventoryCosmetic,
    unequipCosmeticSlot,
    resetCosmeticAppearance,
    equipCosmeticItem,
    equipMemberTitle,
    performDailyCheckIn,
    claimStreakMilestone,
    submitLeaveRequest,
    toggleAnnouncementRead,
    markAnnouncementRead,
    markAllAnnouncementsRead,
    reviewRecruitmentApplication,
    updateMemberRank,
    updateMemberRole,
    removeMemberDemo,
    reviewMeritSubmission,
    updateRewardStatus,
    completeEvaluation,
    updateProvostCaseStatus,
    addProvostEvidence,
    services,
    integrationModes,
    memberIdentities,
    getMemberIdentity,
    updateMemberPrivacy,
    linkRobloxIdentity,
    unlinkRobloxIdentity,
    linkRyujinWebsiteAccount,
    setSessionAuthToken,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
