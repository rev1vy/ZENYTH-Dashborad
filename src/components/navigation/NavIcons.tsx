import React from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Compass,
  FileSearch,
  Gift,
  GraduationCap,
  HelpCircle,
  Home,
  Layers,
  LayoutGrid,
  Link2,
  Megaphone,
  Package,
  Palette,
  Scale,
  Settings,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Sliders,
  Sparkles,
  Swords,
  Ticket,
  TrendingUp,
  Trophy,
  UserCheck,
  UserCircle,
  Users,
  Wallet,
} from 'lucide-react';
import type { DockIconKey, SecondaryIconKey } from '../../lib/navigation-config';

export const DOCK_ICON_MAP: Record<DockIconKey, React.ComponentType<{ className?: string }>> = {
  home: Home,
  swords: Swords,
  layers: Layers,
  'shopping-bag': ShoppingBag,
  users: Users,
  shield: Shield,
  'shield-alert': ShieldAlert,
  settings: Settings,
};

export const SECONDARY_ICON_MAP: Record<
  SecondaryIconKey,
  React.ComponentType<{ className?: string }>
> = {
  overview: Compass,
  'daily-rewards': Gift,
  announcements: Megaphone,
  combat: Swords,
  academy: GraduationCap,
  rankings: Trophy,
  ladder: TrendingUp,
  events: Calendar,
  missions: Sparkles,
  'battle-pass': Ticket,
  achievements: Award,
  shop: ShoppingBag,
  inventory: Package,
  wallet: Wallet,
  rewards: Gift,
  roster: Users,
  legacy: Award,
  'clan-info': BookOpen,
  command: LayoutGrid,
  recruitment: UserCheck,
  'members-admin': Users,
  evaluations: Scale,
  'events-admin': Calendar,
  'merit-admin': ClipboardCheck,
  'rewards-admin': Gift,
  audit: FileSearch,
  provost: ShieldAlert,
  account: UserCircle,
  connections: Link2,
  appearance: Palette,
  preferences: Sliders,
  help: HelpCircle,
};

/** Original Zenyth geometric monogram emblem */
export function ZenythMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 5.5H15.5L5 14.5H16"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="15.5" cy="5.5" r="1.65" fill="#C1121F" />
    </svg>
  );
}

/** Original Zenyth Token (ZT) hexagonal crest icon — strictly distinct from Robux, XP, and Merit */
export function ZenythTokenIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" aria-hidden="true">
      <path
        d="M10 2.25L16.75 6.125V13.875L10 17.75L3.25 13.875V6.125L10 2.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M7.2 7.4H12.8L7.4 12.6H12.8"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12.8" cy="7.4" r="1.15" fill="#C1121F" />
    </svg>
  );
}
