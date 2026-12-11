import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Moon,
  Search,
  Shield,
  Sun,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import {
  getNavContextForRoute,
  getVisibleCategories,
} from '../../lib/navigation-config';
import { ROLE_PERMISSIONS } from '../../lib/zenyth-logic';
import type { DemoRole } from '../../types/zenyth';
import { Avatar, ToastViewport } from '../ui/Primitives';
import { AdaptiveDock } from '../navigation/AdaptiveDock';
import {
  MobileAdaptiveDock,
  type MobileSheetTarget,
} from '../navigation/MobileAdaptiveDock';
import { ZenythMark } from '../navigation/NavIcons';
import { OriginPopover } from '../ui/OriginPopover';
import { CommandPalette } from './CommandPalette';
import { PublicProfileDrawer } from './PublicProfileDrawer';

const ROLE_OPTIONS: DemoRole[] = ['member', 'trainer', 'tester', 'officer', 'founder', 'provost'];

function useTabletViewport(): boolean {
  const [tablet, setTablet] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 768 && window.innerWidth < 1180;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px) and (max-width: 1179px)');
    const handleChange = () => setTablet(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  return tablet;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeRoute,
    activeCategory,
    navigate,
    dockIndicators,
    openAuth,
    theme,
    toggleTheme,
    dockExpanded,
    toggleDockExpanded,
    reducedMotion,
    setCommandPaletteOpen,
    demoRole,
    setDemoRole,
    permissions,
    currentMember,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    toasts,
    dismissToast,
  } = usePlatform();

  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<MobileSheetTarget>(null);

  // On tablet widths (768–1179px), default compact and allow temporary toggling without overriding desktop preference
  const isTabletViewport = useTabletViewport();
  const [tabletExpanded, setTabletExpanded] = useState<boolean>(false);

  useEffect(() => {
    if (isTabletViewport) {
      setTabletExpanded(false);
    }
  }, [isTabletViewport]);

  const effectiveDockExpanded = isTabletViewport ? tabletExpanded : dockExpanded;

  const handleToggleDockExpanded = () => {
    if (isTabletViewport) {
      setTabletExpanded((prev) => !prev);
    } else {
      toggleDockExpanded();
    }
  };

  const visibleCategories = useMemo(() => getVisibleCategories(demoRole), [demoRole]);
  const activeCategoryObj = useMemo(
    () =>
      visibleCategories.find((c) => c.id === activeCategory) ??
      visibleCategories[0],
    [visibleCategories, activeCategory]
  );

  const navContext = useMemo(() => getNavContextForRoute(activeRoute), [activeRoute]);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const workspaceScrollRef = useRef<HTMLDivElement>(null);
  const roleTriggerRef = useRef<HTMLButtonElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    workspaceScrollRef.current?.scrollTo({ top: 0 });
  }, [activeRoute]);

  useEffect(() => {
    if (!notifOpen && !roleMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setRoleMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [notifOpen, roleMenuOpen]);

  const closeMenus = () => {
    setNotifOpen(false);
    setRoleMenuOpen(false);
  };

  return (
    <div
      className={`zenyth-app ${reducedMotion ? 'zenyth-reduced-motion' : ''} min-h-screen md:h-screen md:overflow-hidden flex flex-col md:flex-row`}
      onClick={() => {
        if (notifOpen || roleMenuOpen) closeMenus();
      }}
    >
      {/* =====================================================================
          ZENYTH ADAPTIVE FLOATING DOCK (Desktop & Tablet)
          Suspended 16px from viewport edges · Compact 80px <-> Expanded 224px
          ===================================================================== */}
      <AdaptiveDock
        categories={visibleCategories}
        activeCategory={activeCategoryObj.id}
        activeRoute={activeRoute}
        expanded={effectiveDockExpanded}
        member={currentMember}
        indicators={dockIndicators}
        reducedMotion={reducedMotion}
        onToggleExpanded={handleToggleDockExpanded}
        onNavigate={navigate}
        onSignOut={() => openAuth('sign-in')}
      />

      {/* =====================================================================
          PRIMARY WORKSPACE CANVAS
          Smoothly coordinates horizontal offset with the Adaptive Dock morph
          ===================================================================== */}
      <div
        className={`flex-1 min-w-0 flex flex-col md:h-full md:py-4 md:pr-4 ${
          effectiveDockExpanded ? 'md:pl-[252px]' : 'md:pl-[108px]'
        } ${
          reducedMotion
            ? ''
            : 'md:transition-[padding-left] md:duration-300 md:ease-[cubic-bezier(0.22,1,0.36,1)]'
        }`}
      >
        <div className="flex-1 min-w-0 flex flex-col md:h-full md:rounded-[28px] md:z-material-workspace md:overflow-hidden bg-[var(--z-bg)]">
          <div ref={workspaceScrollRef} className="flex-1 min-w-0 md:overflow-y-auto flex flex-col">
            <header
              className="sticky top-0 z-20 h-15 px-4 sm:px-7 lg:px-9 backdrop-blur-xl flex items-center justify-between gap-3 shrink-0"
              style={{ backgroundColor: 'var(--z-topbar)' }}
            >
              {/* Left: Mobile Brand + Contextual Breadcrumb */}
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate('overview')}
                  className="md:hidden w-8 h-8 rounded-[11px] bg-[#141416] text-[#EDEAE2] border border-[var(--z-border-strong)] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Zenyth Home"
                >
                  <ZenythMark className="w-4 h-4" />
                </button>
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] min-w-0">
                  <span className="hidden sm:inline text-[var(--z-text-muted)] whitespace-nowrap">
                    {navContext.category.label}
                  </span>
                  <span className="hidden sm:inline text-[var(--z-text-muted)]/45" aria-hidden="true">
                    /
                  </span>
                  <span className="font-medium text-[var(--z-text)] truncate">
                    {navContext.pageLabel}
                  </span>
                </nav>
              </div>

              {/* Right: Command Palette, Dev Role Preview, Theme, Notifications & Mobile Member Hub */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Global Search / Command Palette Trigger */}
                <button
                  type="button"
                  onClick={() => setCommandPaletteOpen(true)}
                  aria-label="Open command palette (Ctrl+K)"
                  className="h-9.5 px-3 sm:px-3.5 rounded-[13px] bg-[var(--z-surface-elevated)]/85 hover:bg-[var(--z-surface-hover)] shadow-[var(--z-inner-highlight-soft)] border border-[var(--z-border)] flex items-center gap-2.5 text-[13px] text-[var(--z-text-secondary)] hover:text-[var(--z-text)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Search className="w-3.5 h-3.5 shrink-0 text-[var(--z-text-muted)]" />
                  <span className="hidden lg:inline">Search or jump to...</span>
                  <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 font-mono-tabular text-[11px] rounded-[7px] bg-[var(--z-surface)] text-[var(--z-text-muted)] border border-[var(--z-border)]">
                    ⌘K
                  </kbd>
                </button>

                {/* Development-Only Role Preview Selector */}
                <div className="relative hidden sm:block" onClick={(e) => e.stopPropagation()}>
                  <button
                    ref={roleTriggerRef}
                    type="button"
                    data-testid="topbar-role-trigger"
                    onClick={() => {
                      setRoleMenuOpen((p) => !p);
                      setNotifOpen(false);
                    }}
                    aria-label="Switch development demo role preview"
                    aria-expanded={roleMenuOpen}
                    className="h-9.5 px-3.5 rounded-[13px] bg-[var(--z-surface-elevated)]/85 hover:bg-[var(--z-surface-hover)] shadow-[var(--z-inner-highlight-soft)] border border-[var(--z-border)] flex items-center gap-1.5 text-[13px] text-[var(--z-text)] transition-all duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Shield className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
                    <span className="text-[var(--z-text-muted)] hidden xl:inline">Demo:</span>
                    <span className="font-medium">{permissions.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0 transition-transform duration-200 ${
                        roleMenuOpen ? 'rotate-180 text-[var(--z-text)]' : ''
                      }`}
                    />
                  </button>

                  <OriginPopover
                    open={roleMenuOpen}
                    anchorRef={roleTriggerRef}
                    reducedMotion={reducedMotion}
                    role="menu"
                    testId="topbar-role-popover"
                    ariaLabel="Development Role Preview Menu"
                    className="absolute right-0 mt-2.5 w-76 rounded-[22px] z-material-floating p-2.5 z-40"
                  >
                    <div className="px-3 py-2 mb-1.5 border-b border-[var(--z-border)]">
                      <p className="text-[13px] font-semibold text-[var(--z-text)]">
                        Development Role Preview
                      </p>
                      <p className="text-xs text-[var(--z-text-secondary)] mt-0.5">
                        Frontend review only. Real authorization is enforced server-side.
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      {ROLE_OPTIONS.map((roleKey) => {
                        const rp = ROLE_PERMISSIONS[roleKey];
                        const active = demoRole === roleKey;
                        return (
                          <button
                            key={roleKey}
                            type="button"
                            role="menuitemradio"
                            aria-checked={active}
                            onClick={() => {
                              setDemoRole(roleKey);
                              setRoleMenuOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-[14px] transition-colors cursor-pointer ${
                              active
                                ? 'bg-[var(--z-surface-hover)] text-[var(--z-text)]'
                                : 'hover:bg-[var(--z-surface-elevated)]/70 text-[var(--z-text)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-medium">{rp.label}</span>
                              {active && (
                                <span className="text-xs font-medium text-[#C1121F]">Active</span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--z-text-secondary)] mt-0.5 leading-snug">
                              {rp.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </OriginPopover>
                </div>

                {/* Theme Switch */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="w-9.5 h-9.5 rounded-[13px] bg-[var(--z-surface-elevated)]/85 hover:bg-[var(--z-surface-hover)] shadow-[var(--z-inner-highlight-soft)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text-secondary)] hover:text-[var(--z-text)] transition-all duration-150 active:scale-[0.95] cursor-pointer shrink-0"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                {/* Notifications Popover */}
                <div className="relative" onClick={(e) => e.stopPropagation()}>
                  <button
                    ref={notifTriggerRef}
                    type="button"
                    data-testid="topbar-notif-trigger"
                    onClick={() => {
                      setNotifOpen((p) => !p);
                      setRoleMenuOpen(false);
                    }}
                    aria-label={`Notifications (${unreadNotifCount} unread)`}
                    aria-expanded={notifOpen}
                    className="relative w-9.5 h-9.5 rounded-[13px] bg-[var(--z-surface-elevated)]/85 hover:bg-[var(--z-surface-hover)] shadow-[var(--z-inner-highlight-soft)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text-secondary)] hover:text-[var(--z-text)] transition-all duration-150 active:scale-[0.95] cursor-pointer shrink-0"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadNotifCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C1121F] text-white font-mono-tabular text-[10px] font-semibold flex items-center justify-center shadow-sm">
                        {unreadNotifCount}
                      </span>
                    )}
                  </button>

                  <OriginPopover
                    open={notifOpen}
                    anchorRef={notifTriggerRef}
                    reducedMotion={reducedMotion}
                    role="region"
                    testId="topbar-notif-popover"
                    ariaLabel="Notifications panel"
                    className="absolute right-0 mt-2.5 w-84 max-w-[calc(100vw-2rem)] rounded-[22px] z-material-floating overflow-hidden z-40"
                  >
                    <div className="flex items-center justify-between px-4.5 py-3.5 border-b border-[var(--z-border)]">
                      <span className="text-[13px] font-semibold text-[var(--z-text)]">
                        Notifications
                      </span>
                      {unreadNotifCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-[var(--z-border)] max-h-80 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          data-testid={`notif-item-${n.id}`}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.route) navigate(n.route);
                          }}
                          className="w-full text-left px-4.5 py-3.5 hover:bg-[var(--z-surface-elevated)]/70 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[13px] font-medium ${
                                n.read ? 'text-[var(--z-text-muted)]' : 'text-[var(--z-text)]'
                              }`}
                            >
                              {n.title}
                            </span>
                            <span className="text-xs text-[var(--z-text-muted)] shrink-0">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--z-text-secondary)] mt-1 leading-relaxed">
                            {n.detail}
                          </p>
                        </button>
                      ))}
                    </div>
                  </OriginPopover>
                </div>

                {/* Mobile Member Identity Hub & Utilities Trigger */}
                <button
                  type="button"
                  onClick={() =>
                    setMobileSheet((prev) => (prev === 'identity' ? null : 'identity'))
                  }
                  aria-label="Open member identity hub and utilities"
                  aria-expanded={mobileSheet === 'identity'}
                  className="md:hidden w-9.5 h-9.5 rounded-[13px] bg-[var(--z-surface-elevated)]/85 hover:bg-[var(--z-surface-hover)] border border-[var(--z-border)] flex items-center justify-center cursor-pointer shrink-0 active:scale-[0.95] transition-transform"
                >
                  <Avatar
                    src={currentMember.avatarUrl}
                    name={currentMember.displayName}
                    size="sm"
                    className="!w-7 !h-7 !rounded-[9px]"
                  />
                </button>
              </div>
            </header>

            {/* Main Workspace Container */}
            <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-7 lg:px-10 pt-6 pb-26 md:pb-14">
              {children}
            </main>
          </div>
        </div>
      </div>

      {/* =====================================================================
          MOBILE FLOATING ADAPTIVE BOTTOM DOCK + UPWARD CONTEXTUAL SHEETS
          ===================================================================== */}
      <MobileAdaptiveDock
        categories={visibleCategories}
        activeCategory={activeCategoryObj.id}
        activeRoute={activeRoute}
        member={currentMember}
        demoRole={demoRole}
        indicators={dockIndicators}
        reducedMotion={reducedMotion}
        openSheet={mobileSheet}
        onSetOpenSheet={setMobileSheet}
        onNavigate={navigate}
        onChangeDemoRole={setDemoRole}
        onSignOut={() => openAuth('sign-in')}
      />

      {/* Global Overlays */}
      <CommandPalette />
      <PublicProfileDrawer />
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
