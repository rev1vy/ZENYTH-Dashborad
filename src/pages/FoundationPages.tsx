import {
  Award,
  BookOpen,
  CheckCircle2,
  Gift,
  HelpCircle,
  Link2,
  Package,
  ShoppingBag,
  Sliders,
  Ticket,
  UserCircle,
  Vault,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { Button, PageHeader, StatusText, Surface } from '../components/ui/Primitives';
import { ZenythTokenIcon } from '../components/navigation/NavIcons';
import { MemberPresenceSummary } from '../components/identity';

/**
 * Clearly identified page foundations for newly mapped hybrid navigation destinations.
 * Preserves demo-data honesty and avoids fabricating backend or economy business logic.
 */

export function DailyRewardsFoundationPage() {
  const { checkedInToday, performDailyCheckIn, navigate } = usePlatform();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Daily Rewards"
        subtitle="Foundation module · Daily activity check-ins and cycle streaks will synchronize with the shared Zenyth backend once connected."
        action={
          <Button
            variant={checkedInToday ? 'secondary' : 'primary'}
            size="sm"
            pill
            onClick={performDailyCheckIn}
            disabled={checkedInToday}
          >
            <CheckCircle2 className="w-4 h-4" />
            {checkedInToday ? 'Checked In Today' : 'Daily Check-In (Demo)'}
          </Button>
        }
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Gift className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[16px] font-semibold text-[var(--z-text)]">
              Daily Cycle Status
            </h2>
          </div>
          <StatusText tone={checkedInToday ? 'positive' : 'neutral'}>
            {checkedInToday ? 'Completed (Demo)' : 'Available (Demo)'}
          </StatusText>
        </div>
        <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
          Daily reward schedules, streak milestones, and claim ledgers are server-authoritative and will populate automatically once the Zenyth progression service is connected.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button variant="secondary" size="sm" onClick={() => navigate('merit')}>
            Open Missions
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('overview')}>
            Back to Overview
          </Button>
        </div>
      </Surface>
    </div>
  );
}

export function BattlePassFoundationPage() {
  const { navigate } = usePlatform();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Battle Pass"
        subtitle="Foundation module · Seasonal progression tiers and Season XP tracks will populate when the seasonal progression backend is connected."
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Ticket className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[16px] font-semibold text-[var(--z-text)]">
              Seasonal Track Architecture
            </h2>
          </div>
          <StatusText tone="neutral">Pending Backend</StatusText>
        </div>
        <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
          Season XP is tracked separately from Permanent XP, Zenyth Tokens (ZT), and competitive payout records. Tier milestones and unlocks will appear here once seasonal rules are published by Zenyth staff.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button variant="secondary" size="sm" onClick={() => navigate('merit')}>
            View Missions
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('achievements')}>
            View Achievements
          </Button>
        </div>
      </Surface>
    </div>
  );
}

export function AchievementsFoundationPage() {
  const { currentMember, navigate } = usePlatform();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Achievements"
        subtitle="Earned Zenyth distinctions from the active demo profile · Expanded achievement catalogs will sync from the progression backend."
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate('profile')}>
            View on Profile
          </Button>
        }
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[16px] font-semibold text-[var(--z-text)]">
              Recorded Distinctions ({currentMember.achievements.length})
            </h2>
          </div>
          <StatusText tone="neutral">Demo Profile Data</StatusText>
        </div>

        <div className="divide-y divide-[var(--z-border)]">
          {currentMember.achievements.map((ach) => (
            <div key={ach.id} className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-[14px] font-medium text-[var(--z-text)]">{ach.title}</p>
                <p className="text-[13px] text-[var(--z-text-secondary)] mt-0.5">{ach.description}</p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-xs font-medium text-[var(--z-text-muted)]">
                  {ach.category} · {ach.tier}
                </p>
                <p className="font-mono-tabular text-xs text-[var(--z-text-muted)] mt-0.5">
                  {ach.awardedAt}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Surface>
    </div>
  );
}

export function ShopFoundationPage() {
  const { currentMember, navigate } = usePlatform();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Shop"
        subtitle="Foundation module · Member cosmetics and Zenyth Token (ZT) redemptions will be enabled once the economy service is connected."
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate('vault')}>
            Open Vault
          </Button>
        }
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[16px] font-semibold text-[var(--z-text)]">
              Zenyth Catalog
            </h2>
          </div>
          <span className="font-mono-tabular text-[13px] font-medium text-[var(--z-text-secondary)]">
            {(currentMember.tokenBalance ?? 0).toLocaleString()} ZT (Demo)
          </span>
        </div>
        <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
          No catalog pricing or simulated purchases are fabricated in this frontend phase. Cosmetics, profile frames, and token redemptions will be served directly from the authoritative Zenyth economy backend.
        </p>
      </Surface>
    </div>
  );
}

export function VaultFoundationPage() {
  const { currentMember, navigate } = usePlatform();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Wallet"
        subtitle="Foundation module · Zenyth Token (ZT) balance and transaction ledger, distinct from Robux, XP, and Merit."
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate('rewards')}>
            Competitive Rewards
          </Button>
        }
      />

      <Surface feature padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[12px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text)]">
              <ZenythTokenIcon className="w-4 h-4" />
            </span>
            <div>
              <p className="text-xs text-[var(--z-text-muted)]">Zenyth Token Balance (Demo)</p>
              <p className="font-mono-tabular text-[28px] font-semibold text-[var(--z-text)] leading-tight">
                {(currentMember.tokenBalance ?? 0).toLocaleString()}{' '}
                <span className="text-[15px] text-[var(--z-text-muted)]">ZT</span>
              </p>
            </div>
          </div>
          <StatusText tone="neutral">Demo Adapter</StatusText>
        </div>
        <p className="text-[13.5px] text-[var(--z-text-secondary)] leading-relaxed">
          Zenyth Tokens (ZT) are an internal platform currency strictly separate from Robux, Permanent XP, Season XP, and competitive reward payouts. Transaction history, inventory items, and owned cosmetics will populate here once the economy backend is integrated.
        </p>
      </Surface>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
        <Surface padding="lg" className="space-y-2">
          <div className="flex items-center gap-2">
            <Vault className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[15px] font-semibold text-[var(--z-text)]">Transaction History</h2>
          </div>
          <p className="text-[13.5px] text-[var(--z-text-secondary)]">
            No live ledger connected yet. Verified ZT credits and cosmetic redemptions will appear chronologically here.
          </p>
        </Surface>

        <Surface padding="lg" className="space-y-2">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[15px] font-semibold text-[var(--z-text)]">
              Inventory & Owned Cosmetics
            </h2>
          </div>
          <p className="text-[13.5px] text-[var(--z-text-secondary)]">
            Owned credential themes, profile cosmetics, and equippable items will load from the member inventory service.
          </p>
        </Surface>
      </div>
    </div>
  );
}

export function InventoryFoundationPage() {
  const { currentMember, navigate } = usePlatform();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Inventory"
        subtitle="Foundation module · Owned cosmetics, profile frames, and equippable member items will synchronize once the inventory service is connected."
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate('shop')}>
            Open Shop
          </Button>
        }
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Package className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[16px] font-semibold text-[var(--z-text)]">
              Member Locker
            </h2>
          </div>
          <span className="font-mono-tabular text-[13px] font-medium text-[var(--z-text-secondary)]">
            {(currentMember.tokenBalance ?? 0).toLocaleString()} ZT (Demo)
          </span>
        </div>
        <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
          No simulated item drops or fabricated ownership records are displayed in this frontend phase. Cosmetics, badges, and credential accents will load directly from your Zenyth inventory ledger.
        </p>
      </Surface>
    </div>
  );
}

export function ClanInfoFoundationPage() {
  const { navigate } = usePlatform();

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Clan Information"
        subtitle="Foundation module · Official Zenyth charter, organizational hierarchy, and community standards."
        action={
          <Button variant="secondary" size="sm" onClick={() => navigate('members')}>
            View Roster
          </Button>
        }
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-[var(--z-text-muted)]" />
            <h2 className="text-[16px] font-semibold text-[var(--z-text)]">
              Zenyth Charter & Structure
            </h2>
          </div>
          <StatusText tone="neutral">Community Reference</StatusText>
        </div>
        <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
          Zenyth operates with an established competitive rank hierarchy (D through X), Academy training programs, Command leadership governance, and independent Provost Directorate oversight. Full clan documentation will sync from the official handbook repository.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <Button variant="secondary" size="sm" onClick={() => navigate('legacy')}>
            View Legacy Archive
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('announcements')}>
            Announcements
          </Button>
        </div>
      </Surface>
    </div>
  );
}

export function AccountSettingsFoundationPage() {
  const { currentMember, navigate, openAuth } = usePlatform();

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Account"
        subtitle="Member identity record and authentication preview · Live credential updates will connect to the Zenyth account service."
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <UserCircle className="w-4 h-4 text-[var(--z-text-muted)]" />
          <h2 className="text-[15px] font-semibold text-[var(--z-text)]">Member Identity (Demo)</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
          <div>
            <p className="text-xs text-[var(--z-text-muted)]">Display Name</p>
            <p className="font-medium text-[var(--z-text)] mt-0.5">{currentMember.displayName}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--z-text-muted)]">Zenyth UID</p>
            <p className="font-mono-tabular font-medium text-[var(--z-text)] mt-0.5">{currentMember.uid}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--z-text-muted)]">Membership Level</p>
            <p className="font-mono-tabular font-medium text-[var(--z-text)] mt-0.5">
              Level {currentMember.memberLevel ?? 1} · {currentMember.membershipStatus}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--z-text-muted)]">Region</p>
            <p className="font-medium text-[var(--z-text)] mt-0.5">{currentMember.region}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[var(--z-border)]">
          <Button variant="secondary" size="sm" onClick={() => navigate('profile')}>
            Open Profile & Member Card
          </Button>
          <Button variant="ghost" size="sm" onClick={() => openAuth('sign-in')}>
            Open Auth Flow Preview
          </Button>
        </div>
      </Surface>
    </div>
  );
}

export function ConnectionsSettingsFoundationPage() {
  const { currentMember, openAuth, getMemberIdentity } = usePlatform();
  const identity = getMemberIdentity(currentMember.id);

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Connections"
        subtitle="External identity bindings · Shown from local demo fixtures until Discord and Roblox OAuth backend services are live."
      />

      <MemberPresenceSummary identity={identity} variant="detailed" />

      <Surface padding="lg" className="divide-y divide-[var(--z-border)]">
        <div className="pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Link2 className="w-4 h-4 text-[var(--z-text-muted)] mt-0.5 shrink-0" />
            <div>
              <p className="text-[14px] font-semibold text-[var(--z-text)]">Discord Account</p>
              <p className="font-mono-tabular text-xs text-[var(--z-text-secondary)] mt-0.5">
                {identity?.discord.username || currentMember.discordHandle}
              </p>
              <p className="text-xs text-[var(--z-text-muted)] mt-1">
                {identity?.isLive
                  ? 'Connected to live Discord identity & presence service.'
                  : 'Simulated fixture state. Live Discord bot synchronization is not active in this frontend preview.'}
              </p>
            </div>
          </div>
          <StatusText tone={identity?.discord.linkStatus === 'linked' ? 'positive' : 'neutral'}>
            {identity?.discord.linkStatus === 'linked' ? 'Linked' : 'Demo Linked'}
          </StatusText>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Link2 className="w-4 h-4 text-[var(--z-text-muted)] mt-0.5 shrink-0" />
            <div>
              <p className="text-[14px] font-semibold text-[var(--z-text)]">Roblox Account</p>
              <p className="font-mono-tabular text-xs text-[var(--z-text-secondary)] mt-0.5">
                {identity?.roblox.username || currentMember.robloxHandle}
              </p>
              <p className="text-xs text-[var(--z-text-muted)] mt-1">
                {identity?.isLive && identity.roblox.linkStatus === 'linked'
                  ? 'Verified Roblox profile connected. Current game visibility honors your Roblox privacy settings.'
                  : 'Simulated fixture state. Ownership verification will run through the backend onboarding flow.'}
              </p>
            </div>
          </div>
          <StatusText tone={identity?.roblox.linkStatus === 'linked' ? 'positive' : 'neutral'}>
            {identity?.roblox.linkStatus === 'linked' ? 'Linked' : 'Demo Linked'}
          </StatusText>
        </div>
      </Surface>

      <div>
        <Button variant="secondary" size="sm" onClick={() => openAuth('onboarding')}>
          Preview Identity Linking Flow
        </Button>
      </div>
    </div>
  );
}

export function PreferencesSettingsFoundationPage() {
  const { sidebarCollapsed, setSidebarCollapsed, reducedMotion, setReducedMotion, navigate } =
    usePlatform();

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Preferences"
        subtitle="Workspace ergonomics, navigation persistence, and keyboard support."
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-4 h-4 text-[var(--z-text-muted)]" />
          <h2 className="text-[15px] font-semibold text-[var(--z-text)]">Navigation & Motion</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--z-border)]">
          <div>
            <p className="text-[14px] font-medium text-[var(--z-text)]">Adaptive Dock Layout</p>
            <p className="text-xs text-[var(--z-text-muted)]">
              Choose whether the floating navigation dock starts in Compact icon mode or Expanded label mode on desktop.
            </p>
          </div>
          <Button
            variant={sidebarCollapsed ? 'secondary' : 'primary'}
            size="sm"
            pill
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? 'Compact' : 'Expanded'}
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-medium text-[var(--z-text)]">Reduce Motion</p>
            <p className="text-xs text-[var(--z-text-muted)]">
              Disable dock indicator sliding, menu pops, and page entry animations.
            </p>
          </div>
          <Button
            variant={reducedMotion ? 'primary' : 'secondary'}
            size="sm"
            pill
            onClick={() => setReducedMotion(!reducedMotion)}
          >
            {reducedMotion ? 'Reduced' : 'Standard'}
          </Button>
        </div>
      </Surface>

      <div className="flex flex-wrap gap-2.5">
        <Button variant="secondary" size="sm" onClick={() => navigate('settings')}>
          Appearance & Demo Role
        </Button>
        <Button variant="ghost" size="sm" onClick={() => navigate('help')}>
          <HelpCircle className="w-4 h-4" />
          Help & Shortcuts
        </Button>
      </div>
    </div>
  );
}
