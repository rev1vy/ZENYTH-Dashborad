import { useEffect } from 'react';
import {
  ArrowUpRight,
  Link2,
  LogOut,
  Shield,
  User,
  X,
} from 'lucide-react';
import {
  MOBILE_PRIMARY_CATEGORY_IDS,
  type AdaptiveDockCategory,
  type DockIndicatorState,
} from '../../lib/navigation-config';
import { ROLE_PERMISSIONS } from '../../lib/zenyth-logic';
import type { DemoRole, MemberRecord, NavCategoryId, RouteId } from '../../types/zenyth';
import { Avatar } from '../ui/Primitives';
import { DOCK_ICON_MAP, SECONDARY_ICON_MAP, ZenythTokenIcon } from './NavIcons';

const ROLE_OPTIONS: DemoRole[] = ['member', 'trainer', 'tester', 'officer', 'founder', 'provost'];

export type MobileSheetTarget = NavCategoryId | 'identity' | null;

interface MobileAdaptiveDockProps {
  categories: AdaptiveDockCategory[];
  activeCategory: NavCategoryId;
  activeRoute: RouteId;
  member: MemberRecord;
  demoRole: DemoRole;
  indicators: DockIndicatorState;
  reducedMotion: boolean;
  openSheet: MobileSheetTarget;
  onSetOpenSheet: (sheet: MobileSheetTarget) => void;
  onNavigate: (route: RouteId) => void;
  onChangeDemoRole: (role: DemoRole) => void;
  onSignOut: () => void;
}

/**
 * iOS-inspired floating rounded bottom dock showcasing the 5 primary member destinations
 * (Home, Arena, Progression, Market, Community) with coordinated upward contextual sheets
 * and a dedicated Identity & Utilities sheet for Settings, Command, Provost, and Account.
 */
export function MobileAdaptiveDock({
  categories,
  activeCategory,
  activeRoute,
  member,
  demoRole,
  indicators,
  reducedMotion,
  openSheet,
  onSetOpenSheet,
  onNavigate,
  onChangeDemoRole,
  onSignOut,
}: MobileAdaptiveDockProps) {
  useEffect(() => {
    if (!openSheet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSetOpenSheet(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openSheet, onSetOpenSheet]);

  const primaryFive = MOBILE_PRIMARY_CATEGORY_IDS.map((id) =>
    categories.find((c) => c.id === id)
  ).filter((c): c is AdaptiveDockCategory => Boolean(c));

  const utilityAndRestricted = categories.filter(
    (c) => !MOBILE_PRIMARY_CATEGORY_IDS.includes(c.id)
  );

  const selectedSheetCategory =
    openSheet && openSheet !== 'identity'
      ? categories.find((c) => c.id === openSheet) ?? null
      : null;

  const go = (route: RouteId) => {
    onSetOpenSheet(null);
    onNavigate(route);
  };

  return (
    <>
      {/* iOS-Inspired Floating Rounded Bottom Dock — 5 Primary Member Destinations */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none">
        <nav
          aria-label="Mobile adaptive navigation dock"
          className="pointer-events-auto rounded-[26px] z-adaptive-dock px-1.5 py-1.5"
        >
          <div className="grid grid-cols-5 items-center gap-0.5">
            {primaryFive.map((cat) => {
              const Icon = DOCK_ICON_MAP[cat.icon];
              const isSelected =
                openSheet === cat.id || (!openSheet && activeCategory === cat.id);
              const indicator = indicators.categories[cat.id];

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSetOpenSheet(openSheet === cat.id ? null : cat.id)}
                  aria-expanded={openSheet === cat.id}
                  aria-label={indicator ? `${cat.label} — ${indicator}` : cat.label}
                  className={`relative flex flex-col items-center justify-center gap-1 h-[50px] rounded-[18px] transition-all duration-150 cursor-pointer active:scale-[0.94] ${
                    isSelected
                      ? 'bg-[var(--z-dock-active-bg)] text-[var(--z-dock-active-fg)] shadow-sm'
                      : 'text-[var(--z-text-muted)] hover:text-[var(--z-text)]'
                  }`}
                >
                  <span className="relative">
                    <Icon className="w-[19px] h-[19px]" />
                    {indicator && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-0.5 -right-1 w-[5.5px] h-[5.5px] rounded-full bg-[#C1121F]"
                      />
                    )}
                  </span>
                  <span className="text-[10px] font-medium leading-none tracking-[-0.01em] truncate max-w-full px-0.5">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Contextual Category Upward Sheet */}
      {selectedSheetCategory && (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end bg-black/62 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedSheetCategory.label} navigation`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onSetOpenSheet(null);
          }}
        >
          <div
            className={`w-full rounded-t-[28px] z-adaptive-panel border-b-0 overflow-hidden pb-[max(1rem,env(safe-area-inset-bottom))] ${
              reducedMotion ? '' : 'zenyth-sheet-up'
            }`}
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="w-9 h-1 rounded-full bg-[var(--z-border-strong)]" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--z-border)]">
              <div>
                <h2 className="font-display text-[17px] font-semibold text-[var(--z-text)]">
                  {selectedSheetCategory.label}
                </h2>
                <p className="text-xs text-[var(--z-text-muted)]">
                  {selectedSheetCategory.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSetOpenSheet(null)}
                aria-label="Close navigation sheet"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--z-surface-elevated)] text-[var(--z-text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-1.5">
              {selectedSheetCategory.items.map((item) => {
                const Icon = SECONDARY_ICON_MAP[item.icon];
                const isActive =
                  activeRoute === item.route || Boolean(item.matchRoutes?.includes(activeRoute));
                const routeIndicator = indicators.routes[item.route];

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.route)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative w-full flex items-center justify-between gap-3 pl-4 pr-4 h-12 rounded-[15px] text-[14px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--z-nav-item-active)] text-[var(--z-text)] shadow-[var(--z-inner-highlight-soft)]'
                        : 'bg-[var(--z-surface-elevated)]/55 text-[var(--z-text-secondary)] hover:text-[var(--z-text)]'
                    }`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-1.5 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full bg-[#C1121F]"
                      />
                    )}
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {routeIndicator && (
                      <span
                        title={routeIndicator}
                        className="w-[6px] h-[6px] rounded-full bg-[#C1121F] shrink-0"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Identity Hub, Authorized Restricted Workspaces & Settings Sheet */}
      {openSheet === 'identity' && (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end bg-black/62 backdrop-blur-[3px]"
          role="dialog"
          aria-modal="true"
          aria-label="Member identity hub and utilities"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onSetOpenSheet(null);
          }}
        >
          <div
            className={`w-full max-h-[86vh] rounded-t-[28px] z-adaptive-panel border-b-0 flex flex-col overflow-hidden ${
              reducedMotion ? '' : 'zenyth-sheet-up'
            }`}
          >
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <span className="w-9 h-1 rounded-full bg-[var(--z-border-strong)]" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--z-border)] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={member.avatarUrl}
                  name={member.displayName}
                  size="sm"
                  zoom={member.avatarZoom}
                />
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[var(--z-text)] truncate">
                    {member.displayName}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-[var(--z-text-muted)] truncate">
                    {member.orgRole} · Lv. {member.memberLevel ?? 1} · Rank {member.combatRank}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSetOpenSheet(null)}
                aria-label="Close identity hub"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--z-surface-elevated)] text-[var(--z-text)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 space-y-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {/* Zenyth Token Balance */}
              <button
                type="button"
                onClick={() => go('vault')}
                className="w-full flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-[18px] bg-[var(--z-surface-elevated)]/85 shadow-[var(--z-inner-highlight-soft)] cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-[11px] bg-[var(--z-bg)] flex items-center justify-center text-[var(--z-text)]">
                    <ZenythTokenIcon className="w-4 h-4" />
                  </span>
                  <div className="text-left">
                    <p className="font-mono-tabular text-[15px] font-semibold text-[var(--z-text)]">
                      {(member.tokenBalance ?? 0).toLocaleString()} ZT
                    </p>
                    <p className="text-[11px] text-[var(--z-text-muted)]">
                      Zenyth Wallet · Demo balance
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[var(--z-text-muted)]" />
              </button>

              {/* Authorized Restricted & Settings Categories */}
              {utilityAndRestricted.map((cat) => (
                <div key={cat.id}>
                  <p className="text-[12px] font-medium text-[var(--z-text-muted)] mb-2 px-1">
                    {cat.label}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {cat.items.map((item) => {
                      const Icon = SECONDARY_ICON_MAP[item.icon];
                      const isActive = activeRoute === item.route;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => go(item.route)}
                          className={`relative flex items-center gap-2.5 pl-3.5 pr-3 h-11 rounded-[14px] text-[13px] font-medium cursor-pointer ${
                            isActive
                              ? 'bg-[var(--z-nav-item-active)] text-[var(--z-text)]'
                              : 'bg-[var(--z-surface-elevated)]/65 text-[var(--z-text-secondary)]'
                          }`}
                        >
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute left-1.5 top-1/2 -translate-y-1/2 w-[3px] h-3.5 rounded-full bg-[#C1121F]"
                            />
                          )}
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Honest Demo External Identity Status */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => go('settings-connections')}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[14px] bg-[var(--z-surface-elevated)]/65 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Link2 className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-[12px] font-medium text-[var(--z-text)] leading-tight">
                        Discord
                      </span>
                      <span className="block font-mono-tabular text-[10.5px] text-[var(--z-text-muted)] truncate">
                        {member.discordHandle}
                      </span>
                    </span>
                  </span>
                  <span className="text-[10px] font-medium text-[var(--z-text-muted)] shrink-0">
                    Demo
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => go('settings-connections')}
                  className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[14px] bg-[var(--z-surface-elevated)]/65 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Link2 className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-[12px] font-medium text-[var(--z-text)] leading-tight">
                        Roblox
                      </span>
                      <span className="block font-mono-tabular text-[10.5px] text-[var(--z-text-muted)] truncate">
                        {member.robloxHandle}
                      </span>
                    </span>
                  </span>
                  <span className="text-[10px] font-medium text-[var(--z-text-muted)] shrink-0">
                    Demo
                  </span>
                </button>
              </div>

              {/* Primary Member Actions (non-duplicated) */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => go('profile')}
                  className="flex items-center justify-center gap-2 px-3 h-10.5 rounded-[13px] bg-[var(--z-surface-elevated)]/75 text-[12.5px] font-medium text-[var(--z-text)] cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[var(--z-text-muted)]" />
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSetOpenSheet(null);
                    onSignOut();
                  }}
                  className="flex items-center justify-center gap-2 px-3 h-10.5 rounded-[13px] bg-[#C1121F]/10 text-[12.5px] font-medium text-[#C1121F] dark:text-[#FF7A82] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>

              {/* Development Role Preview */}
              <div>
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--z-text-muted)] mb-2 px-1">
                  <Shield className="w-3.5 h-3.5" />
                  Development Role Preview
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ROLE_OPTIONS.map((roleKey) => (
                    <button
                      key={roleKey}
                      type="button"
                      onClick={() => onChangeDemoRole(roleKey)}
                      className={`px-3 py-2.5 rounded-[13px] text-xs font-medium text-left transition-colors cursor-pointer ${
                        demoRole === roleKey
                          ? 'bg-[var(--z-nav-item-active)] text-[var(--z-text)] shadow-[var(--z-inner-highlight-soft)]'
                          : 'bg-[var(--z-surface-elevated)]/65 text-[var(--z-text-secondary)]'
                      }`}
                    >
                      {ROLE_PERMISSIONS[roleKey].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
