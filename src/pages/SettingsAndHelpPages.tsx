import { Command, Keyboard, Shield } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { ROLE_PERMISSIONS } from '../lib/zenyth-logic';
import type { DemoRole } from '../types/zenyth';
import { Button, PageHeader, Surface } from '../components/ui/Primitives';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';

const ROLES: DemoRole[] = ['member', 'trainer', 'tester', 'officer', 'founder', 'provost'];

export function SettingsPage() {
  const {
    theme,
    setTheme,
    sidebarCollapsed,
    setSidebarCollapsed,
    reducedMotion,
    setReducedMotion,
    demoRole,
    setDemoRole,
    openAuth,
  } = usePlatform();

  return (
    <div data-testid="settings-page" className="space-y-6 max-w-3xl">
      <PageHeader
        title="Settings"
        subtitle="Interface preferences, accessibility controls, and development role preview settings."
      />

      {/* Appearance */}
      <Surface padding="lg" className="space-y-5">
        <h2 className="text-sm font-semibold text-[var(--z-text)]">Appearance & Motion</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--z-border)]">
          <div>
            <p className="text-sm font-medium text-[var(--z-text)]">Theme Surface</p>
            <p className="text-xs text-[var(--z-text-muted)]">
              Choose between Zenyth’s layered dark palette (#101010) and warm alabaster light mode (#F2F1ED).
            </p>
          </div>
          <SlidingSegmentedCapsule
            ariaLabel="Theme surface"
            options={[
              { key: 'dark', label: 'dark' },
              { key: 'light', label: 'light' },
            ]}
            value={theme}
            onChange={(next) => setTheme(next)}
            reducedMotion={reducedMotion}
            testIdPrefix="settings-theme"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--z-border)]">
          <div>
            <p className="text-sm font-medium text-[var(--z-text)]">Compact Sidebar</p>
            <p className="text-xs text-[var(--z-text-muted)]">
              Keep desktop navigation collapsed to icons with accessible hover labels.
            </p>
          </div>
          <SlidingSegmentedCapsule
            ariaLabel="Compact sidebar"
            options={[
              { key: 'expanded', label: 'expanded' },
              { key: 'collapsed', label: 'collapsed' },
            ]}
            value={sidebarCollapsed ? 'collapsed' : 'expanded'}
            onChange={(next) => setSidebarCollapsed(next === 'collapsed')}
            reducedMotion={reducedMotion}
            testIdPrefix="settings-sidebar"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[var(--z-text)]">Reduce Motion</p>
            <p className="text-xs text-[var(--z-text-muted)]">
              Minimize transitions and active-indicator spring animations across the workspace.
            </p>
          </div>
          <SlidingSegmentedCapsule
            ariaLabel="Reduce motion"
            options={[
              { key: 'standard', label: 'standard' },
              { key: 'reduced', label: 'reduced' },
            ]}
            value={reducedMotion ? 'reduced' : 'standard'}
            onChange={(next) => setReducedMotion(next === 'reduced')}
            reducedMotion={reducedMotion}
            testIdPrefix="settings-motion"
          />
        </div>
      </Surface>

      {/* Development-Only Role Preview */}
      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#C1121F]" />
          <h2 className="text-sm font-semibold text-[var(--z-text)]">
            Development Role Preview (Frontend Only)
          </h2>
        </div>
        <p className="text-xs text-[var(--z-text-muted)] leading-relaxed">
          Inspect how navigation, Academy tools, Management queues, and the restricted Provost Directorate adapt to different roles. This switcher is strictly for frontend review and will be removed once server-side authorization is connected.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ROLES.map((roleKey) => {
            const rp = ROLE_PERMISSIONS[roleKey];
            const active = demoRole === roleKey;
            return (
              <button
                key={roleKey}
                type="button"
                onClick={() => setDemoRole(roleKey)}
                className={`p-3.5 rounded-[14px] border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--z-surface-elevated)] border-[#C1121F]/65'
                    : 'bg-transparent border-[var(--z-border)] hover:bg-[var(--z-surface-elevated)]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--z-text)]">{rp.label}</span>
                  {active && <span className="text-[11px] font-medium text-[#C1121F]">Active</span>}
                </div>
                <p className="text-[11px] text-[var(--z-text-muted)] mt-1 leading-relaxed">
                  {rp.description}
                </p>
              </button>
            );
          })}
        </div>
      </Surface>

      {/* Authentication & Storage Transparency */}
      <Surface padding="lg" className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--z-text)]">
          Authentication Preview & Local Storage Policy
        </h2>
        <p className="text-xs text-[var(--z-text-muted)] leading-relaxed">
          Only non-sensitive interface preferences (theme, sidebar state, reduced motion) are stored in browser local storage. No passwords, session secrets, member databases, or confidential records are persisted locally.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button variant="secondary" size="sm" pill onClick={() => openAuth('sign-in')}>
            Open Sign-In Frontend
          </Button>
          <Button variant="outline" size="sm" pill onClick={() => openAuth('onboarding')}>
            Open Onboarding Wizard
          </Button>
          <Button variant="outline" size="sm" pill onClick={() => openAuth('public-gateway')}>
            Public Website Handoff
          </Button>
        </div>
      </Surface>
    </div>
  );
}

export function HelpPage() {
  const { setCommandPaletteOpen } = usePlatform();

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Help & Shortcuts"
        subtitle="Keyboard navigation, platform orientation, and Discord/backend integration notes."
        action={
          <Button variant="primary" size="sm" pill onClick={() => setCommandPaletteOpen(true)}>
            <Command className="w-3.5 h-3.5" />
            Open Command Palette
          </Button>
        }
      />

      <Surface padding="lg" className="space-y-4">
        <div className="flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-[#C1121F]" />
          <h2 className="text-sm font-semibold text-[var(--z-text)]">Keyboard Shortcuts</h2>
        </div>
        <div className="divide-y divide-[var(--z-border)] text-xs">
          {[
            { keys: '⌘K / Ctrl+K', action: 'Open global Command Palette from anywhere' },
            { keys: '↑ / ↓', action: 'Move selection inside Command Palette' },
            { keys: 'Enter', action: 'Jump to selected module, member profile, or action' },
            { keys: 'Esc', action: 'Close Command Palette, dialogs, or member profile drawer' },
          ].map((row) => (
            <div key={row.keys} className="py-3 flex items-center justify-between gap-4">
              <span className="text-[var(--z-text-muted)]">{row.action}</span>
              <kbd className="px-2.5 py-1 rounded-[8px] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] font-mono-tabular text-[11px] text-[var(--z-text)] shrink-0">
                {row.keys}
              </kbd>
            </div>
          ))}
        </div>
      </Surface>

      <Surface padding="lg" className="space-y-3">
        <h2 className="text-sm font-semibold text-[var(--z-text)]">
          Discord Ecosystem & Backend Architecture
        </h2>
        <p className="text-xs text-[var(--z-text-muted)] leading-relaxed">
          Zenyth’s member platform complements our Discord server rather than replacing it. Announcements mirror official Discord channels, onboarding connects Discord and Roblox identities through the eventual shared backend, and all role permissions, rank rules, merit formulas, and reward ledgers will be served authoritatively from the central API.
        </p>
      </Surface>
    </div>
  );
}
