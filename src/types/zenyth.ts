export type CombatRank = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' | 'X';

export type DemoRole =
  | 'member'
  | 'trainer'
  | 'tester'
  | 'officer'
  | 'founder'
  | 'provost';

export type ThemeMode = 'dark' | 'light';

export type NavCategoryId =
  | 'home'
  | 'arena'
  | 'progression'
  | 'market'
  | 'community'
  | 'command'
  | 'provost'
  | 'settings';

export type RouteId =
  | 'overview'
  | 'profile'
  | 'daily-rewards'
  | 'combat'
  | 'academy'
  | 'rankings'
  | 'ladder'
  | 'events'
  | 'merit'
  | 'battle-pass'
  | 'achievements'
  | 'shop'
  | 'inventory'
  | 'vault'
  | 'rewards'
  | 'members'
  | 'announcements'
  | 'legacy'
  | 'clan-info'
  | 'mgmt-overview'
  | 'mgmt-recruitment'
  | 'mgmt-members'
  | 'mgmt-evaluations'
  | 'mgmt-events'
  | 'mgmt-merit'
  | 'mgmt-rewards'
  | 'mgmt-audit'
  | 'provost'
  | 'settings'
  | 'settings-account'
  | 'settings-connections'
  | 'settings-preferences'
  | 'help';

export type AuthScreenMode =
  | 'sign-in'
  | 'register'
  | 'onboarding'
  | 'recovery'
  | 'pending-approval'
  | 'verified'
  | 'error'
  | 'public-gateway';

export interface RolePermissions {
  role: DemoRole;
  label: string;
  description: string;
  canAccessManagement: boolean;
  canAccessProvost: boolean;
  canManageAcademy: boolean;
  canEvaluateRanks: boolean;
  canApproveMerit: boolean;
  canManageRewards: boolean;
  canManageEvents: boolean;
  canManageRecruitment: boolean;
  canModifyMembers: boolean;
}

export interface NavItemConfig {
  id: RouteId;
  label: string;
  category: NavCategoryId;
  group: 'personal' | 'community' | 'management' | 'restricted' | 'bottom';
  keywords: string[];
  requiredPermission?: keyof Omit<RolePermissions, 'role' | 'label' | 'description'>;
}

export interface MemberRecord {
  id: string;
  uid: string;
  displayName: string;
  robloxHandle: string;
  discordHandle: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  combatRank: CombatRank;
  leaderboardPosition: number;
  orgRole: string;
  membershipStatus: 'Active' | 'Probationary' | 'On Leave' | 'Suspended';
  verified: boolean;
  joinedDate: string;
  selectedTitle?: string;
  /** Demo-only Zenyth Token (ZT) balance — strictly separate from Merit, XP, and Robux payouts */
  tokenBalance?: number;
  /** Demo-only membership level displayed in member identity footer */
  memberLevel?: number;
  meritBalance: number;
  combatRating: number;
  matchesPlayed: number;
  winRate: number;
  region: string;
  achievements: AchievementItem[];
  /** Confidential internal flag — must NEVER be exposed in public profiles or directory search */
  internalProvostClearance?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  category: 'Combat' | 'Academy' | 'Event' | 'Community';
  awardedAt: string;
  description: string;
  tier: 'Standard' | 'Distinguished' | 'Rare';
}

export interface CombatMatch {
  id: string;
  date: string;
  opponentName: string;
  opponentRank: CombatRank;
  mode: 'Ranked Spar' | 'Evaluation Bout' | 'Weekly Trial' | 'Challenge Match';
  result: 'Win' | 'Loss' | 'Draw';
  score: string;
  verifiedBy: string;
}

export interface EvaluationRecord {
  id: string;
  memberId: string;
  memberName: string;
  currentRank: CombatRank;
  targetRank: CombatRank;
  testerName: string;
  scheduledAt: string;
  status: 'Scheduled' | 'In Review' | 'Completed' | 'Deferred';
  notes: string;
}

export interface CombatChallenge {
  id: string;
  challengerName: string;
  targetName: string;
  targetRank: CombatRank;
  format: 'Best of 3' | 'Best of 5' | 'Rank Verification';
  createdAt: string;
  status: 'Open' | 'Accepted' | 'Completed';
}

export interface TrainingSession {
  id: string;
  title: string;
  focus: string;
  trainerName: string;
  trainerRank: CombatRank;
  scheduledAt: string;
  durationMinutes: number;
  seatsTaken: number;
  seatLimit: number;
  recommendedRanks: string;
  enrolled: boolean;
}

export interface TrainerProfile {
  id: string;
  name: string;
  rank: CombatRank;
  specialty: string;
  avatarUrl?: string;
  availability: 'Accepting Requests' | 'Limited' | 'In Session';
  sessionsHosted: number;
}

export interface TrainingRequest {
  id: string;
  memberName: string;
  focusArea: string;
  preferredTrainer: string;
  notes: string;
  submittedAt: string;
  status: 'Pending' | 'Assigned' | 'Completed';
}

export interface MeritQuest {
  id: string;
  title: string;
  category: 'Participation' | 'Mentorship' | 'Community' | 'Event Support';
  summary: string;
  cadence: 'Weekly' | 'Repeatable' | 'Seasonal';
  /** Configured by backend — shown transparently as demo config */
  configuredValueLabel: string;
  proofRequirement: string;
}

export interface MeritSubmission {
  id: string;
  memberId: string;
  memberName: string;
  questTitle: string;
  proofReference: string;
  notes: string;
  submittedAt: string;
  status: 'Pending Review' | 'Approved' | 'Returned';
  reviewedBy?: string;
}

export interface LeaveRequest {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Acknowledged';
  submittedAt: string;
}

export interface TournamentMatch {
  id: string;
  round: 'Quarterfinals' | 'Semifinals' | 'Final';
  slotA: string;
  slotB: string;
  scoreA?: number;
  scoreB?: number;
  winner?: string;
  status: 'Scheduled' | 'Completed' | 'TBD';
}

export interface ZenythEvent {
  id: string;
  title: string;
  type: 'Weekly Trial' | 'Monthly Championship' | 'Clan War' | 'Official Briefing';
  status: 'Upcoming' | 'Registration Open' | 'Ongoing' | 'Completed' | 'Unscheduled';
  dateLabel: string;
  format: string;
  summary: string;
  participantsCount: number;
  maxParticipants: number;
  registered: boolean;
  participants: string[];
  bracket?: TournamentMatch[];
  featuredBanner?: boolean;
  rules?: string[];
  confirmedPrizeLabel?: string;
  discordChannel?: string;
  robloxLobbyLabel?: string;
}

export interface RewardRecord {
  id: string;
  title: string;
  source: string;
  category: 'Event Placement' | 'Distinction' | 'Authorized Grant';
  amountLabel: string;
  numericEstimate: number;
  status: 'Pending' | 'Approved' | 'Paid';
  recordedAt: string;
  paidAt?: string;
  referenceCode: string;
}

export interface AnnouncementAttachment {
  id: string;
  name: string;
  url?: string;
  contentType?: string;
  sizeLabel?: string;
}

export interface AnnouncementEmbed {
  title?: string;
  description?: string;
  url?: string;
  footer?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  category: 'Governance' | 'Competitive' | 'Academy' | 'Community';
  author: string;
  publishedAt: string;
  pinned: boolean;
  read: boolean;
  excerpt: string;
  body: string;
  discordChannelRef: string;
  // Optional Discord bot integration fields (populated once live sync connects)
  discordMessageId?: string;
  authorId?: string;
  authorAvatarUrl?: string;
  authorDisplayName?: string;
  editedAt?: string;
  discordMessageUrl?: string;
  attachments?: AnnouncementAttachment[];
  embeds?: AnnouncementEmbed[];
}

export interface RecruitmentApplication {
  id: string;
  applicantName: string;
  robloxHandle: string;
  discordHandle: string;
  submittedAt: string;
  region: string;
  referral: string;
  status: 'Pending' | 'Approved' | 'Declined';
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetName: string;
  summary: string;
  reason: string;
  severity: 'Standard' | 'Elevated' | 'Sensitive';
}

export interface ProvostCase {
  id: string;
  code: string;
  subjectAlias: string;
  category: 'Integrity Review' | 'Conduct Inquiry' | 'Credential Audit';
  assignedOfficerAlias: string;
  openedAt: string;
  status: 'Open' | 'Under Review' | 'Awaiting Determination' | 'Closed';
  summary: string;
  evidenceItems: {
    id: string;
    label: string;
    recordedAt: string;
    type: 'Transcript Reference' | 'Match Replay Log' | 'Verification Record';
  }[];
  history: {
    timestamp: string;
    note: string;
  }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  route?: RouteId;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning';
}
