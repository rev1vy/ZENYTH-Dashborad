import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Coins,
  Gift,
  GraduationCap,
  Layers,
  ShoppingBag,
  Swords,
  Trophy,
} from 'lucide-react';
import { HOW_THINGS_WORK_ITEMS, type ClanSystemGuide } from '../../lib/community-logic';
import type { RouteId } from '../../types/zenyth';

interface ClanSystemsListProps {
  onNavigate: (route: RouteId) => void;
}

function getSystemIcon(key: ClanSystemGuide['iconKey']) {
  switch (key) {
    case 'ranks':
      return Swords;
    case 'ladder':
      return Layers;
    case 'academy':
      return GraduationCap;
    case 'events':
      return Trophy;
    case 'missions':
      return Gift;
    case 'economy':
      return ShoppingBag;
    case 'rewards':
      return Coins;
  }
}

export function ClanSystemsList({ onNavigate }: ClanSystemsListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(HOW_THINGS_WORK_ITEMS[0].id);

  return (
    <div data-testid="clan-systems-list" className="space-y-2.5">
      {HOW_THINGS_WORK_ITEMS.map((item) => {
        const Icon = getSystemIcon(item.iconKey);
        const isOpen = expandedId === item.id;

        return (
          <div
            key={item.id}
            data-testid={`clan-system-row-${item.id}`}
            className="z-capsule rounded-[26px] overflow-hidden transition-colors duration-200"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setExpandedId((prev) => (prev === item.id ? null : item.id))}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <span
                  className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--z-capsule-well)' }}
                >
                  <Icon
                    className="w-4 h-4 text-[var(--z-text-secondary)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--z-text)] truncate">
                    {item.title}
                  </p>
                  <p className="text-[13px] text-[var(--z-text-muted)] truncate mt-0.5">
                    {item.shortLine}
                  </p>
                </div>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-[var(--z-text-muted)] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              className="grid transition-[grid-template-rows,opacity] duration-250 [transition-timing-function:var(--ease-out-expo)]"
              style={{
                gridTemplateRows: isOpen ? '1fr' : '0fr',
                opacity: isOpen ? 1 : 0,
              }}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-5 pt-1 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-[var(--z-border)] mx-5 px-0 pt-4">
                  <p className="text-[14px] leading-[1.6] text-[var(--z-text-secondary)] max-w-2xl">
                    {item.details}
                  </p>

                  <button
                    type="button"
                    data-testid={`clan-system-link-${item.route}`}
                    onClick={() => onNavigate(item.route)}
                    className="h-9 px-4 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 self-start sm:self-end cursor-pointer transition-transform duration-150 active:scale-[0.98]"
                    style={{
                      backgroundColor: 'var(--z-dock-active-bg)',
                      color: 'var(--z-dock-active-fg)',
                    }}
                  >
                    <span>{item.routeLabel}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
