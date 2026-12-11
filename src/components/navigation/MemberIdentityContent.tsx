import {
  ArrowUpRight,
  HelpCircle,
  Link2,
  LogOut,
  Palette,
  Settings,
  User,
} from 'lucide-react';
import type { MemberRecord, RouteId } from '../../types/zenyth';
import { Avatar } from '../ui/Primitives';
import { ZenythTokenIcon } from './NavIcons';

interface MemberIdentityContentProps {
  member: MemberRecord;
  reducedMotion: boolean;
  onNavigate: (route: RouteId) => void;
  onSignOut: () => void;
  onClose: () => void;
}

/**
 * Unstretched Member Identity Hub content rendered directly inside the Utilities
 * capsule's unified morphing surface — expanding seamlessly from the member avatar.
 */
export function MemberIdentityContent({
  member,
  reducedMotion,
  onNavigate,
  onSignOut,
  onClose,
}: MemberIdentityContentProps) {
  const tokenBalance = member.tokenBalance ?? 0;
  const memberLevel = member.memberLevel ?? 1;

  const go = (route: RouteId) => {
    onClose();
    onNavigate(route);
  };

  return (
    <div
      className={`px-3.5 py-3 ${reducedMotion ? '' : 'zenyth-dock-item-in'}`}
    >
      {/* Miniature Membership Credential Header */}
      <div className="p-2.5 rounded-[16px] bg-[var(--z-surface-elevated)]/70 shadow-[var(--z-inner-highlight-soft)]">
        <div className="flex items-center gap-2.5">
          <Avatar
            src={member.avatarUrl}
            name={member.displayName}
            size="sm"
            zoom={member.avatarZoom}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-[15px] font-semibold text-[var(--z-text)] truncate leading-tight">
                {member.displayName}
              </p>
              <span className="font-mono-tabular text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[var(--z-dock-hover)] text-[var(--z-text)] shrink-0">
                Lv. {memberLevel}
              </span>
            </div>
            <p className="text-[11.5px] text-[var(--z-text-secondary)] truncate mt-0.5">
              {member.orgRole} · Rank {member.combatRank} ·{' '}
              <span className="font-mono-tabular text-[var(--z-text-muted)]">{member.uid}</span>
            </p>
          </div>
        </div>

        {/* Zenyth Token (ZT) Balance Strip — distinct from Robux, XP, Merit */}
        <button
          type="button"
          onClick={() => go('vault')}
          className="group mt-2.5 w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[12px] bg-[var(--z-bg)]/85 hover:bg-[var(--z-nav-item-active)] shadow-[var(--z-inner-highlight-soft)] transition-colors cursor-pointer active:scale-[0.985]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-[9px] bg-[var(--z-surface-elevated)] flex items-center justify-center text-[var(--z-text)] shrink-0">
              <ZenythTokenIcon className="w-3.5 h-3.5" />
            </span>
            <div className="text-left min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-tabular text-[14.5px] font-semibold text-[var(--z-text)] tracking-tight leading-none">
                  {tokenBalance.toLocaleString()}
                </span>
                <span className="font-mono-tabular text-[10.5px] font-semibold tracking-wider text-[var(--z-text-muted)]">
                  ZT
                </span>
              </div>
              <p className="text-[10.5px] text-[var(--z-text-muted)] leading-tight mt-0.5">
                Zenyth Wallet · Demo balance
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)] group-hover:text-[var(--z-text)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
        </button>
      </div>

      {/* Connected Accounts — Compact 2-Column Strip (Honest Demo Status) */}
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => go('settings-connections')}
          className="flex flex-col px-2.5 py-1.5 rounded-[12px] bg-[var(--z-surface-elevated)]/45 hover:bg-[var(--z-dock-hover)] text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--z-text)]">
              <Link2 className="w-3 h-3 text-[var(--z-text-muted)] shrink-0" />
              Discord
            </span>
            <span className="text-[9.5px] font-medium text-[var(--z-text-muted)]">
              {member.discordHandle ? 'Demo' : 'Unlinked'}
            </span>
          </div>
          <p className="font-mono-tabular text-[10.5px] text-[var(--z-text-muted)] truncate mt-0.5">
            {member.discordHandle || 'Not connected'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => go('settings-connections')}
          className="flex flex-col px-2.5 py-1.5 rounded-[12px] bg-[var(--z-surface-elevated)]/45 hover:bg-[var(--z-dock-hover)] text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--z-text)]">
              <Link2 className="w-3 h-3 text-[var(--z-text-muted)] shrink-0" />
              Roblox
            </span>
            <span className="text-[9.5px] font-medium text-[var(--z-text-muted)]">
              {member.robloxHandle ? 'Demo' : 'Unlinked'}
            </span>
          </div>
          <p className="font-mono-tabular text-[10.5px] text-[var(--z-text-muted)] truncate mt-0.5">
            {member.robloxHandle || 'Not connected'}
          </p>
        </button>
      </div>

      {/* Primary Account Actions */}
      <div className="mt-1.5 space-y-0.5">
        <button
          type="button"
          onClick={() => go('profile')}
          className="w-full flex items-center gap-2.5 px-2.5 h-8 rounded-[11px] text-[12.5px] font-medium text-[var(--z-text)] hover:bg-[var(--z-dock-hover)] transition-colors cursor-pointer active:scale-[0.985]"
        >
          <User className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" />
          <span>View Profile</span>
        </button>
        <button
          type="button"
          onClick={() => go('settings-account')}
          className="w-full flex items-center gap-2.5 px-2.5 h-8 rounded-[11px] text-[12.5px] font-medium text-[var(--z-text)] hover:bg-[var(--z-dock-hover)] transition-colors cursor-pointer active:scale-[0.985]"
        >
          <Settings className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" />
          <span>Account Settings</span>
        </button>
        <button
          type="button"
          onClick={() => go('settings')}
          className="w-full flex items-center gap-2.5 px-2.5 h-8 rounded-[11px] text-[12.5px] font-medium text-[var(--z-text)] hover:bg-[var(--z-dock-hover)] transition-colors cursor-pointer active:scale-[0.985]"
        >
          <Palette className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" />
          <span>Appearance</span>
        </button>
        <button
          type="button"
          onClick={() => go('help')}
          className="w-full flex items-center gap-2.5 px-2.5 h-8 rounded-[11px] text-[12.5px] font-medium text-[var(--z-text)] hover:bg-[var(--z-dock-hover)] transition-colors cursor-pointer active:scale-[0.985]"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" />
          <span>Help and Support</span>
        </button>
      </div>

      <div className="my-1.5 border-t border-[var(--z-border)]" />

      <button
        type="button"
        onClick={() => {
          onClose();
          onSignOut();
        }}
        className="w-full flex items-center gap-2.5 px-2.5 h-8 rounded-[11px] text-[12.5px] font-medium text-[#C1121F] dark:text-[#FF7A82] hover:bg-[#C1121F]/10 transition-colors cursor-pointer active:scale-[0.985]"
      >
        <LogOut className="w-3.5 h-3.5 shrink-0" />
        <span>Sign Out</span>
      </button>
    </div>
  );
}
