import { useEffect, useRef, useState } from 'react';
import type { AdaptiveDockCategory, DockIndicatorState } from '../../lib/navigation-config';
import type { RouteId } from '../../types/zenyth';
import { SECONDARY_ICON_MAP } from './NavIcons';

interface ContextualMenuContentProps {
  category: AdaptiveDockCategory | null;
  activeRoute: RouteId;
  indicators: DockIndicatorState;
  reducedMotion: boolean;
  onSelectRoute: (route: RouteId) => void;
}

/**
 * Unstretched inner navigation content layer rendered inside UnifiedMorphSurface.
 * Swaps cleanly between categories without old and new headings ever overlapping,
 * and reveals items with a crisp 24ms directional stagger.
 */
export function ContextualMenuContent({
  category,
  activeRoute,
  indicators,
  reducedMotion,
  onSelectRoute,
}: ContextualMenuContentProps) {
  const [displayed, setDisplayed] = useState<AdaptiveDockCategory | null>(category);
  const [phase, setPhase] = useState<'visible' | 'swapping'>('visible');
  const swapTimerRef = useRef<number | null>(null);
  const lastIdRef = useRef<string | null>(category?.id ?? null);

  useEffect(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }

    if (!category) return;

    // Initial mount or reduced-motion: render immediately
    if (!displayed || lastIdRef.current === category.id || reducedMotion) {
      lastIdRef.current = category.id;
      setDisplayed(category);
      setPhase('visible');
      return;
    }

    // Mid-switch category change: clear old content cleanly (~45ms) before revealing new
    setPhase('swapping');
    swapTimerRef.current = window.setTimeout(() => {
      lastIdRef.current = category.id;
      setDisplayed(category);
      setPhase('visible');
      swapTimerRef.current = null;
    }, 45);

    return () => {
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
        swapTimerRef.current = null;
      }
    };
  }, [category, displayed, reducedMotion]);

  if (!displayed) return null;

  return (
    <div
      className={`px-3.5 py-3.5 transition-opacity duration-75 ${
        phase === 'swapping' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div
        key={displayed.id}
        className={reducedMotion ? '' : 'zenyth-dock-item-in'}
      >
        {/* Subtle vertical hairline inside the unified surface separating rail from wing items */}
        <div className="px-2.5 pt-0.5 pb-2.5">
          <h2 className="font-display text-[15.5px] font-semibold tracking-tight text-[var(--z-text)] leading-tight">
            {displayed.label}
          </h2>
          <p className="text-[11.5px] text-[var(--z-text-muted)] mt-0.5 leading-snug">
            {displayed.description}
          </p>
        </div>

        {/* Staggered Contextual Navigation Items (24ms stagger, zero stretching) */}
        <nav aria-label={`${displayed.label} destinations`} className="space-y-1">
          {displayed.items.map((item, idx) => {
            const Icon = SECONDARY_ICON_MAP[item.icon];
            const isActive =
              activeRoute === item.route || Boolean(item.matchRoutes?.includes(activeRoute));
            const routeIndicator = indicators.routes[item.route];

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectRoute(item.route)}
                aria-current={isActive ? 'page' : undefined}
                style={
                  reducedMotion
                    ? undefined
                    : { animationDelay: `${Math.min(idx, 6) * 24 + 25}ms` }
                }
                className={`group relative w-full flex items-center justify-between gap-2.5 pl-3.5 pr-3 h-[42px] rounded-[14px] text-[13.5px] font-medium transition-all duration-150 cursor-pointer active:scale-[0.975] ${
                  reducedMotion ? '' : 'zenyth-dock-item-in'
                } ${
                  isActive
                    ? 'bg-[var(--z-nav-item-active)] text-[var(--z-text)] shadow-[var(--z-inner-highlight-soft)]'
                    : 'text-[var(--z-text-secondary)] hover:text-[var(--z-text)] hover:bg-[var(--z-dock-hover)]'
                }`}
              >
                {/* Restrained Crimson Active Accent Bar */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 top-1/2 -translate-y-1/2 w-[3px] h-3.5 rounded-full bg-[#C1121F]"
                  />
                )}

                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                      isActive
                        ? 'text-[var(--z-text)]'
                        : 'text-[var(--z-text-muted)] group-hover:text-[var(--z-text-secondary)]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {routeIndicator && (
                  <span
                    title={routeIndicator}
                    aria-label={routeIndicator}
                    className="w-[6px] h-[6px] rounded-full bg-[#C1121F] shrink-0"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
