import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { computeClipSliceForButton } from '../../lib/genie-geometry';
import type {
  AdaptiveDockCategory,
  DockIndicatorState,
} from '../../lib/navigation-config';
import {
  computeSliderStretch,
  createSpringController,
  getDistanceAdaptedIndicatorSpring,
  SPRING_INDICATOR,
  type SpringController,
} from '../../lib/spring-physics';
import type { MemberRecord, NavCategoryId, RouteId } from '../../types/zenyth';
import { Avatar } from '../ui/Primitives';
import { ContextualMenuContent } from './ContextualMenuContent';
import { GenieFloatingPanel } from './GenieFloatingPanel';
import { MagneticDockButton } from './MagneticDockButton';
import { MemberIdentityContent } from './MemberIdentityContent';
import { DOCK_ICON_MAP, ZenythMark } from './NavIcons';

interface AdaptiveDockProps {
  categories: AdaptiveDockCategory[];
  activeCategory: NavCategoryId;
  activeRoute: RouteId;
  expanded: boolean;
  member: MemberRecord;
  indicators: DockIndicatorState;
  reducedMotion: boolean;
  onToggleExpanded: () => void;
  onNavigate: (route: RouteId) => void;
  onSignOut: () => void;
}

interface FloatingTooltipState {
  label: string;
  centerY: number;
  visible: boolean;
}

export const DOCK_COMPACT_WIDTH = 76;
export const DOCK_EXPANDED_WIDTH = 220;
const VIEWPORT_MARGIN = 16;
const FLOATING_ISLAND_GAP = 14;
const CONTEXT_PANEL_WIDTH = 244;
const IDENTITY_PANEL_WIDTH = 292;
const BASE_INDICATOR_HEIGHT = 52;

/**
 * Zenyth Adaptive Dock — Final Navigation Motion Architecture:
 *  - Three independent separated floating dock islands (Branding, Primary, Utilities & Identity)
 *  - One continuously sliding physical ivory active-route indicator with distance-sensitive
 *    spring physics, subtle directional velocity stretch, and dual-layer pixel-exact clip-path
 *    color inversion as it passes over intermediate icons
 *  - Horizontal macOS Genie Effect for contextual category panels & Member Identity Hub,
 *    resolving into independent separated floating islands with a consistent 14px gap
 */
export function AdaptiveDock({
  categories,
  activeCategory,
  activeRoute,
  expanded,
  member,
  indicators,
  reducedMotion,
  onToggleExpanded,
  onNavigate,
  onSignOut,
}: AdaptiveDockProps) {
  const asideRef = useRef<HTMLElement | null>(null);
  const indicatorElRef = useRef<HTMLSpanElement | null>(null);
  const indicatorSpringRef = useRef<SpringController | null>(null);
  const indicatorInitializedRef = useRef(false);

  const buttonRefs = useRef<Partial<Record<NavCategoryId, HTMLButtonElement | null>>>({});
  const invertedLayerRefs = useRef<Partial<Record<NavCategoryId, HTMLSpanElement | null>>>({});
  const avatarBtnRef = useRef<HTMLButtonElement | null>(null);

  // Open contextual exploration state (STRICTLY separate from activeCategory!)
  const [openContextId, setOpenContextId] = useState<NavCategoryId | null>(null);
  const [contextOriginY, setContextOriginY] = useState<number>(280);
  const [lastContextCategory, setLastContextCategory] = useState<AdaptiveDockCategory | null>(null);

  // Member Identity Hub state (independent floating Genie panel emerging from avatar)
  const [identityOpen, setIdentityOpen] = useState(false);
  const [identityOriginY, setIdentityOriginY] = useState<number>(840);

  // Non-competing smart tooltip state
  const [tooltip, setTooltip] = useState<FloatingTooltipState>({
    label: '',
    centerY: 0,
    visible: false,
  });
  const tooltipTimerRef = useRef<number | null>(null);
  const tooltipWarmUntilRef = useRef<number>(0);

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const mainCategories = categories.filter((c) => c.placement === 'main');
  const restrictedCategories = categories.filter((c) => c.placement === 'restricted');
  const utilityCategories = categories.filter((c) => c.placement === 'utility');

  const dockWidth = expanded ? DOCK_EXPANDED_WIDTH : DOCK_COMPACT_WIDTH;
  const dockRightEdge = VIEWPORT_MARGIN + dockWidth;
  const floatingPanelLeft = dockRightEdge + FLOATING_ISLAND_GAP;
  const genieOriginX = dockRightEdge - 24;

  const activeContextCategory =
    openContextId !== null && !identityOpen
      ? categories.find((c) => c.id === openContextId) ?? null
      : null;

  useEffect(() => {
    if (activeContextCategory) {
      setLastContextCategory(activeContextCategory);
    }
  }, [activeContextCategory]);

  // Suppress tooltips whenever ANY floating Genie panel is open or dock is expanded
  const clearTooltipTimer = () => {
    if (tooltipTimerRef.current !== null) {
      window.clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = null;
    }
  };

  const hideTooltip = useCallback(() => {
    clearTooltipTimer();
    setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  const showTooltipForElement = useCallback(
    (label: string, el: HTMLElement, immediate = false) => {
      if (expanded || openContextId !== null || identityOpen) return;
      clearTooltipTimer();

      const rect = el.getBoundingClientRect();
      const centerY = Math.round(rect.top + rect.height / 2);
      const isWarm = Date.now() < tooltipWarmUntilRef.current;

      if (immediate || isWarm || reducedMotion) {
        tooltipWarmUntilRef.current = Date.now() + 380;
        setTooltip({ label, centerY, visible: true });
      } else {
        tooltipTimerRef.current = window.setTimeout(() => {
          tooltipWarmUntilRef.current = Date.now() + 380;
          setTooltip({ label, centerY, visible: true });
        }, 160);
      }
    },
    [expanded, openContextId, identityOpen, reducedMotion]
  );

  const handleTooltipLeave = useCallback(() => {
    clearTooltipTimer();
    if (tooltip.visible) {
      tooltipWarmUntilRef.current = Date.now() + 320;
    }
    setTooltip((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, [tooltip.visible]);

  useEffect(() => {
    if (expanded || openContextId !== null || identityOpen) {
      hideTooltip();
    }
  }, [expanded, openContextId, identityOpen, hideTooltip]);

  // Close contextual menu if its category disappears after a demo role change
  useEffect(() => {
    if (openContextId && !categories.some((c) => c.id === openContextId)) {
      setOpenContextId(null);
    }
  }, [categories, openContextId]);

  // Update the physical ivory slider geometry AND pixel-exact dual-layer clip masks
  // on EVERY dock button so intermediate icons illuminate & invert as the slider passes!
  const applyIndicatorFrame = useCallback((baseTop: number, velocity: number) => {
    const aside = asideRef.current;
    const indEl = indicatorElRef.current;
    if (!aside || !indEl) return;

    const stretch = reducedMotionRef.current
      ? { height: BASE_INDICATOR_HEIGHT, topOffset: 0, scaleX: 1 }
      : computeSliderStretch(velocity, BASE_INDICATOR_HEIGHT);

    const visualTop = baseTop + stretch.topOffset;
    const visualHeight = stretch.height;

    indEl.style.transform = `translate3d(0px, ${visualTop.toFixed(2)}px, 0) scaleX(${stretch.scaleX.toFixed(
      4
    )})`;
    indEl.style.height = `${visualHeight.toFixed(2)}px`;
    indEl.setAttribute('data-slider-top', visualTop.toFixed(1));
    indEl.setAttribute('data-slider-height', visualHeight.toFixed(1));

    const asideRect = aside.getBoundingClientRect();

    (Object.keys(buttonRefs.current) as NavCategoryId[]).forEach((catId) => {
      const btn = buttonRefs.current[catId];
      const invLayer = invertedLayerRefs.current[catId];
      if (!btn || !invLayer) return;

      const btnRect = btn.getBoundingClientRect();
      const btnTop = btnRect.top - asideRect.top;
      const btnHeight = btnRect.height || BASE_INDICATOR_HEIGHT;

      const slice = computeClipSliceForButton(
        visualTop,
        visualHeight,
        btnTop,
        btnHeight,
        17
      );

      if (slice.visible) {
        invLayer.style.opacity = '1';
        invLayer.style.clipPath = slice.clipPath;
      } else {
        invLayer.style.opacity = '0';
        invLayer.style.clipPath = 'inset(100% 0px 0px 0px)';
      }
    });
  }, []);

  // Initialize ONE single physical velocity-preserving spring slider across the vertical rail
  useLayoutEffect(() => {
    const controller = createSpringController(
      0,
      (val, vel) => {
        applyIndicatorFrame(val, vel);
      },
      SPRING_INDICATOR
    );
    indicatorSpringRef.current = controller;

    return () => {
      controller.stop();
      indicatorSpringRef.current = null;
      indicatorInitializedRef.current = false;
    };
  }, [applyIndicatorFrame]);

  // Drive slider target strictly from `activeCategory` (NEVER from openContextId!)
  const syncIndicatorPosition = useCallback(
    (allowSpring: boolean) => {
      const aside = asideRef.current;
      const btn = buttonRefs.current[activeCategory];
      const ctrl = indicatorSpringRef.current;
      if (!aside || !btn || !ctrl) return;

      const asideRect = aside.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const targetTop = btnRect.top - asideRect.top;

      if (!indicatorInitializedRef.current || !allowSpring || reducedMotion) {
        ctrl.snap(targetTop);
        indicatorInitializedRef.current = true;
      } else {
        const travelDistance = Math.abs(targetTop - ctrl.getValue());
        const adaptedSpring = getDistanceAdaptedIndicatorSpring(travelDistance);
        ctrl.setTarget(targetTop, adaptedSpring);
      }

      if (indicatorElRef.current) {
        indicatorElRef.current.style.opacity = '1';
      }
    },
    [activeCategory, reducedMotion]
  );

  useLayoutEffect(() => {
    syncIndicatorPosition(true);
  }, [syncIndicatorPosition, categories.length, expanded]);

  const syncIndicatorRef = useRef(syncIndicatorPosition);
  syncIndicatorRef.current = syncIndicatorPosition;
  const lastAsideHeightRef = useRef<number>(0);

  // Re-snap slider ONLY when aside height genuinely changes (viewport resize), never on route change!
  useLayoutEffect(() => {
    const aside = asideRef.current;
    if (!aside || typeof ResizeObserver === 'undefined') return;
    lastAsideHeightRef.current = Math.round(aside.getBoundingClientRect().height);
    const obs = new ResizeObserver((entries) => {
      const nextH = Math.round(entries[0]?.contentRect.height ?? aside.getBoundingClientRect().height);
      if (nextH !== lastAsideHeightRef.current) {
        lastAsideHeightRef.current = nextH;
        syncIndicatorRef.current(false);
      }
    });
    obs.observe(aside);
    return () => obs.disconnect();
  }, []);

  // Keep Genie origin Y anchored to the live button center on resize / role changes
  useLayoutEffect(() => {
    if (openContextId) {
      const btn = buttonRefs.current[openContextId];
      if (btn) {
        const rect = btn.getBoundingClientRect();
        setContextOriginY(Math.round(rect.top + rect.height / 2));
      }
    }
    if (identityOpen && avatarBtnRef.current) {
      const rect = avatarBtnRef.current.getBoundingClientRect();
      setIdentityOriginY(Math.round(rect.top + rect.height / 2));
    }
  }, [openContextId, identityOpen, categories.length, expanded]);

  const handleCategoryPress = (cat: AdaptiveDockCategory) => {
    hideTooltip();
    setIdentityOpen(false);

    // Direct single-destination restricted item (Provost Directorate) navigates immediately
    if (cat.directRoute && cat.items.length === 1) {
      setOpenContextId(null);
      onNavigate(cat.directRoute);
      return;
    }

    // Toggle closed cleanly via reverse Genie if clicking the already-open contextual category
    if (openContextId === cat.id) {
      setOpenContextId(null);
      return;
    }

    const btn = buttonRefs.current[cat.id];
    if (btn) {
      const rect = btn.getBoundingClientRect();
      setContextOriginY(Math.round(rect.top + rect.height / 2));
    }
    setOpenContextId(cat.id);
  };

  const handleContextualSelectRoute = (route: RouteId) => {
    // Coordinated moment: reverse Genie absorption + route navigation + ivory slider travel!
    setOpenContextId(null);
    onNavigate(route);
  };

  const handleContextClose = useCallback(
    (restoreFocus = false) => {
      const returningId = openContextId;
      setOpenContextId(null);
      if (restoreFocus && returningId) {
        requestAnimationFrame(() => {
          buttonRefs.current[returningId]?.focus();
        });
      }
    },
    [openContextId]
  );

  const handleIdentityClose = useCallback((restoreFocus = false) => {
    setIdentityOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        avatarBtnRef.current?.focus();
      });
    }
  }, []);

  const renderCategoryItem = (cat: AdaptiveDockCategory) => {
    const Icon = DOCK_ICON_MAP[cat.icon];
    const isActiveRoute = cat.id === activeCategory;
    const isContextualOpen = openContextId === cat.id;
    const indicatorTitle = indicators.categories[cat.id];

    return (
      <MagneticDockButton
        key={cat.id}
        buttonRef={(el) => {
          buttonRefs.current[cat.id] = el;
        }}
        invertedLayerRef={(el) => {
          invertedLayerRefs.current[cat.id] = el;
        }}
        label={cat.label}
        expanded={expanded}
        isActiveRoute={isActiveRoute}
        isContextualOpen={isContextualOpen}
        indicatorTitle={indicatorTitle}
        reducedMotion={reducedMotion}
        onClick={() => handleCategoryPress(cat)}
        onTooltipEnter={(el) => showTooltipForElement(cat.label, el, false)}
        onTooltipLeave={handleTooltipLeave}
        onTooltipFocus={(el) => showTooltipForElement(cat.label, el, true)}
        onTooltipBlur={hideTooltip}
      >
        <Icon className="w-[26px] h-[26px] stroke-[1.9]" />
      </MagneticDockButton>
    );
  };

  return (
    <>
      {/* =====================================================================
          THREE SEPARATED FLOATING NAVIGATION ISLANDS (Fragmented visionOS Aesthetic)
          Group 1: Branding Island (Top)
          Group 2: Primary Navigation Island (Vertically Balanced Center)
          Group 3: Utilities & Identity Island (Bottom)
          NOTE: Each island renders its frosted backdrop at z-0 so the single
          physical z-10 ivory slider travels continuously beneath all z-20 icons!
          ===================================================================== */}
      <aside
        ref={asideRef}
        data-adaptive-dock-root="true"
        data-dock-mode={expanded ? 'expanded' : 'compact'}
        aria-label="Zenyth adaptive navigation dock"
        style={{ width: `${dockWidth}px` }}
        className={`hidden md:flex flex-col justify-between items-start fixed left-4 top-4 bottom-4 z-30 pointer-events-none select-none ${
          reducedMotion
            ? ''
            : 'transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
        }`}
      >
        {/* SINGLE CONTINUOUSLY SLIDING PHYSICAL IVORY SELECTION INDICATOR */}
        <span
          ref={indicatorElRef}
          data-active-route-indicator="true"
          data-active-category={activeCategory}
          aria-hidden="true"
          style={{
            opacity: 0,
            left: '12px',
            width: `${dockWidth - 24}px`,
            height: `${BASE_INDICATOR_HEIGHT}px`,
            backgroundColor: 'var(--z-dock-active-bg)',
            transformOrigin: 'center center',
            transition: reducedMotion
              ? 'none'
              : 'width 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-none absolute top-0 rounded-[17px] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.45)] z-10 will-change-[transform,height]"
        />

        {/* -------------------------------------------------------------------
            ISLAND 1: COMPACT BRANDING CAPSULE (Top)
            ------------------------------------------------------------------- */}
        <div
          data-dock-group="branding"
          style={{
            width: `${dockWidth}px`,
            transition: reducedMotion
              ? 'none'
              : 'width 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-auto relative p-[12px] shrink-0"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[26px] z-adaptive-dock"
          />
          <div className="relative z-20 flex items-center justify-between h-[52px] overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setOpenContextId(null);
                setIdentityOpen(false);
                onNavigate('overview');
              }}
              onMouseEnter={(e) => showTooltipForElement('ZENYTH · Home', e.currentTarget, false)}
              onMouseLeave={handleTooltipLeave}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) {
                  showTooltipForElement('ZENYTH · Home', e.currentTarget, true);
                }
              }}
              onBlur={hideTooltip}
              aria-label="Zenyth Home"
              className="flex items-center h-[52px] rounded-[17px] cursor-pointer group active:scale-[0.94] transition-transform duration-120 shrink-0"
            >
              <span className="w-[52px] h-[52px] rounded-[17px] bg-[#141417] text-[#EDEAE2] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_4px_10px_-4px_rgba(0,0,0,0.42)] flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.03]">
                <ZenythMark className="w-[23px] h-[23px]" />
              </span>
              <span
                aria-hidden={!expanded}
                className={`font-display font-semibold text-[15px] tracking-[0.18em] text-[var(--z-text)] whitespace-nowrap pl-3 transition-[opacity,transform] duration-220 ${
                  expanded
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 -translate-x-2 pointer-events-none'
                }`}
              >
                ZENYTH
              </span>
            </button>

            {expanded && (
              <button
                type="button"
                onClick={onToggleExpanded}
                aria-label="Switch dock to compact mode"
                title="Compact dock"
                className="w-8 h-8 rounded-[11px] flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] hover:bg-[var(--z-dock-hover)] transition-colors cursor-pointer shrink-0 active:scale-[0.94]"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* -------------------------------------------------------------------
            ISLAND 2: PRIMARY NAVIGATION CAPSULE (Vertically Balanced Center)
            ------------------------------------------------------------------- */}
        <div
          data-dock-group="primary"
          style={{
            width: `${dockWidth}px`,
            transition: reducedMotion
              ? 'none'
              : 'width 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-auto relative my-auto p-[12px] shrink-0"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[26px] z-adaptive-dock"
          />
          <div className="relative flex flex-col gap-1.5">
            {mainCategories.map(renderCategoryItem)}

            {restrictedCategories.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-2.5">
                {restrictedCategories.map(renderCategoryItem)}
              </div>
            )}
          </div>
        </div>

        {/* -------------------------------------------------------------------
            ISLAND 3: UTILITIES & IDENTITY CAPSULE (Compact Bottom Island)
            ------------------------------------------------------------------- */}
        <div
          data-dock-group="utilities"
          style={{
            width: `${dockWidth}px`,
            transition: reducedMotion
              ? 'none'
              : 'width 300ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-auto relative p-[12px] shrink-0"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[26px] z-adaptive-dock"
          />
          <div className="relative flex flex-col gap-1.5">
            {!expanded && (
              <button
                type="button"
                onClick={onToggleExpanded}
                onMouseEnter={(e) =>
                  showTooltipForElement('Expand Dock', e.currentTarget, false)
                }
                onMouseLeave={handleTooltipLeave}
                onFocus={(e) => {
                  if (e.currentTarget.matches(':focus-visible')) {
                    showTooltipForElement('Expand Dock', e.currentTarget, true);
                  }
                }}
                onBlur={hideTooltip}
                aria-label="Expand dock with labels"
                className="relative z-20 w-full h-[42px] rounded-[15px] flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] hover:bg-[var(--z-dock-hover)] transition-colors duration-150 cursor-pointer active:scale-[0.94]"
              >
                <PanelLeftOpen className="w-[19px] h-[19px]" />
              </button>
            )}

            {utilityCategories.map(renderCategoryItem)}

            {/* Member Avatar — Originating Icon for Horizontal Genie Member Identity Hub */}
            <button
              ref={avatarBtnRef}
              data-identity-hub-trigger="true"
              type="button"
              onClick={() => {
                hideTooltip();
                setOpenContextId(null);
                if (avatarBtnRef.current) {
                  const rect = avatarBtnRef.current.getBoundingClientRect();
                  setIdentityOriginY(Math.round(rect.top + rect.height / 2));
                }
                setIdentityOpen((prev) => !prev);
              }}
              onMouseEnter={(e) =>
                showTooltipForElement(`${member.displayName} · Identity Hub`, e.currentTarget, false)
              }
              onMouseLeave={handleTooltipLeave}
              onFocus={(e) => {
                if (e.currentTarget.matches(':focus-visible')) {
                  showTooltipForElement(`${member.displayName} · Identity Hub`, e.currentTarget, true);
                }
              }}
              onBlur={hideTooltip}
              aria-label={`Open member identity hub for ${member.displayName}`}
              aria-expanded={identityOpen}
              className={`relative z-20 w-full h-[52px] rounded-[17px] flex items-center transition-all duration-150 cursor-pointer active:scale-[0.95] ${
                identityOpen
                  ? 'bg-[var(--z-dock-explore)] shadow-[var(--z-inner-highlight-soft)]'
                  : 'hover:bg-[var(--z-dock-hover)]'
              }`}
            >
              <span className="w-[52px] h-[52px] shrink-0 flex items-center justify-center">
                <Avatar
                  src={member.avatarUrl}
                  name={member.displayName}
                  size="sm"
                  zoom={member.avatarZoom}
                />
              </span>
              <span
                aria-hidden={!expanded}
                className={`min-w-0 text-left pr-3 transition-[opacity,transform] duration-220 ${
                  expanded
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 -translate-x-2 pointer-events-none'
                }`}
              >
                <span className="block text-[13.5px] font-semibold text-[var(--z-text)] truncate leading-tight">
                  {member.displayName}
                </span>
                <span className="block font-mono-tabular text-[11px] text-[var(--z-text-muted)] truncate mt-0.5 leading-tight">
                  Lv. {member.memberLevel ?? 1} · {(member.tokenBalance ?? 0).toLocaleString()} ZT
                </span>
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* =====================================================================
          SEPARATE FLOATING CONTEXTUAL ISLAND (Horizontal macOS Genie Effect)
          Emerges from the exact clicked category icon, resolves into an
          independent floating island 14px to the right, glides smoothly on
          category switch, and absorbs back into the icon via reverse Genie.
          ===================================================================== */}
      <GenieFloatingPanel
        open={Boolean(activeContextCategory)}
        panelKey={activeContextCategory?.id ?? null}
        originX={genieOriginX}
        originCenterY={contextOriginY}
        panelLeft={floatingPanelLeft}
        panelWidth={CONTEXT_PANEL_WIDTH}
        anchorMode="centered"
        ariaLabel={
          activeContextCategory
            ? `${activeContextCategory.label} contextual navigation`
            : 'Contextual navigation'
        }
        panelType="contextual"
        reducedMotion={reducedMotion}
        onClose={handleContextClose}
      >
        <ContextualMenuContent
          category={activeContextCategory ?? lastContextCategory}
          activeRoute={activeRoute}
          indicators={indicators}
          reducedMotion={reducedMotion}
          onSelectRoute={handleContextualSelectRoute}
        />
      </GenieFloatingPanel>

      {/* =====================================================================
          SEPARATE FLOATING MEMBER IDENTITY ISLAND (Horizontal macOS Genie Effect)
          Emerges directly from the Member Avatar island & absorbs back into it.
          ===================================================================== */}
      <GenieFloatingPanel
        open={identityOpen}
        panelKey={identityOpen ? 'identity' : null}
        originX={genieOriginX}
        originCenterY={identityOriginY}
        panelLeft={floatingPanelLeft}
        panelWidth={IDENTITY_PANEL_WIDTH}
        anchorMode="bottom-aligned"
        ariaLabel="Member identity hub"
        panelType="identity"
        reducedMotion={reducedMotion}
        onClose={handleIdentityClose}
      >
        <MemberIdentityContent
          member={member}
          reducedMotion={reducedMotion}
          onNavigate={onNavigate}
          onSignOut={onSignOut}
          onClose={() => handleIdentityClose(false)}
        />
      </GenieFloatingPanel>

      {/* =====================================================================
          SHARED NON-COMPETING FLOATING TOOLTIP
          Instantly dismissed & suppressed whenever any Genie panel is open
          ===================================================================== */}
      <div
        role="tooltip"
        aria-hidden={!tooltip.visible}
        style={{
          left: `${dockRightEdge + 12}px`,
          top: `${tooltip.centerY}px`,
          transform: tooltip.visible
            ? 'translate3d(0px, -50%, 0) scale(1)'
            : 'translate3d(-6px, -50%, 0) scale(0.95)',
          opacity: tooltip.visible ? 1 : 0,
          transition: reducedMotion
            ? 'none'
            : 'top 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 155ms cubic-bezier(0.22, 1, 0.36, 1), opacity 125ms ease-out',
        }}
        className="hidden md:block pointer-events-none fixed z-50 px-3 py-1.5 rounded-[12px] z-adaptive-tooltip text-[12.5px] font-medium text-[var(--z-text)] whitespace-nowrap will-change-transform"
      >
        {tooltip.label}
      </div>
    </>
  );
}
