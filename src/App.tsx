import { PlatformProvider, usePlatform } from './context/PlatformContext';
import {
  SharedTransitionProvider,
  useSharedTransition,
} from './context/SharedTransitionContext';
import { AppShell } from './components/shell/AppShell';
import { AuthPortalPage } from './pages/AuthPortalPage';
import { OverviewPage } from './pages/OverviewPage';
import { DailyRewardsPage } from './pages/DailyRewardsPage';
import { ProfilePage } from './pages/ProfilePage';
import { CombatPage } from './pages/CombatPage';
import { LadderPage } from './pages/LadderPage';
import { RankingsPage } from './pages/RankingsPage';
import { AcademyPage } from './pages/AcademyPage';
import { MeritPage } from './pages/MeritPage';
import { BattlePassPage } from './pages/BattlePassPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { ShopPage } from './pages/ShopPage';
import { InventoryPage } from './pages/InventoryPage';
import { WalletPage } from './pages/WalletPage';
import { EventsPage } from './pages/EventsPage';
import { RewardsPage } from './pages/RewardsPage';
import {
  AnnouncementsPage,
  LegacyPage,
  MembersDirectoryPage,
} from './pages/CommunityPages';
import { ClanInfoPage } from './pages/ClanInfoPage';
import { ManagementPages } from './pages/ManagementPages';
import { ProvostPage } from './pages/ProvostPage';
import { HelpPage, SettingsPage } from './pages/SettingsAndHelpPages';
import {
  AccountSettingsFoundationPage,
  ConnectionsSettingsFoundationPage,
  PreferencesSettingsFoundationPage,
} from './pages/FoundationPages';

function ZenythRouter() {
  const { activeRoute, authMode, reducedMotion } = usePlatform();
  const { entrancePolicy } = useSharedTransition();

  if (authMode) {
    return <AuthPortalPage />;
  }

  const renderPage = () => {
    switch (activeRoute) {
      case 'overview':
        return <OverviewPage />;
      case 'profile':
        return <ProfilePage />;
      case 'daily-rewards':
        return <DailyRewardsPage />;
      case 'combat':
        return <CombatPage initialTab="overview" />;
      case 'ladder':
        return <LadderPage />;
      case 'rankings':
        return <RankingsPage />;
      case 'academy':
        return <AcademyPage />;
      case 'merit':
        return <MeritPage />;
      case 'battle-pass':
        return <BattlePassPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'shop':
        return <ShopPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'vault':
        return <WalletPage />;
      case 'events':
        return <EventsPage />;
      case 'rewards':
        return <RewardsPage />;
      case 'members':
        return <MembersDirectoryPage />;
      case 'announcements':
        return <AnnouncementsPage />;
      case 'legacy':
        return <LegacyPage />;
      case 'clan-info':
        return <ClanInfoPage />;
      case 'mgmt-overview':
      case 'mgmt-recruitment':
      case 'mgmt-members':
      case 'mgmt-evaluations':
      case 'mgmt-events':
      case 'mgmt-merit':
      case 'mgmt-rewards':
      case 'mgmt-audit':
        return <ManagementPages />;
      case 'provost':
        return <ProvostPage />;
      case 'settings':
        return <SettingsPage />;
      case 'settings-account':
        return <AccountSettingsFoundationPage />;
      case 'settings-connections':
        return <ConnectionsSettingsFoundationPage />;
      case 'settings-preferences':
        return <PreferencesSettingsFoundationPage />;
      case 'help':
        return <HelpPage />;
      default:
        return <OverviewPage />;
    }
  };

  const pageTransitionClass =
    reducedMotion || !entrancePolicy.animateEntrance
      ? ''
      : entrancePolicy.direction === 'back'
      ? 'zenyth-page-enter-back'
      : 'zenyth-page-enter';

  return (
    <AppShell>
      <div
        key={activeRoute}
        data-route-transition={entrancePolicy.animateEntrance ? entrancePolicy.direction : 'steady'}
        className={pageTransitionClass}
      >
        {renderPage()}
      </div>
    </AppShell>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <SharedTransitionProvider>
        <ZenythRouter />
      </SharedTransitionProvider>
    </PlatformProvider>
  );
}
