import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  computeFlipDelta,
  resolveHallOfLegendsState,
  type FlipRect,
  type LegendInductee,
} from '../../lib/community-logic';
import { formatEconomyDate } from '../../lib/economy-logic';
import { CircularRankMark } from '../combat/CircularRankMark';
import { LadderAvatar } from '../ladder/LadderAvatar';
import { LegendRecordSheet } from './LegendRecordSheet';

interface HallOfLegendsSectionProps {
  inductees: readonly LegendInductee[];
  reducedMotion: boolean;
}

interface PendingLegendSwap {
  incomingId: string;
  outgoingId: string;
  fromStripRect: FlipRect | null;
  fromFeaturedRect: FlipRect | null;
}

function captureRect(el: HTMLElement | null): FlipRect | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

export function HallOfLegendsEmptyState({
  heading,
  subtext,
}: {
  heading: string;
  subtext: string;
}) {
  return (
    <div
      data-testid="hall-of-legends-empty"
      className="z-overview-surface rounded-[36px] px-7 py-20 sm:py-24 text-center space-y-3"
    >
      <div
        className="w-8 h-[2px] rounded-full mx-auto mb-4"
        style={{ backgroundColor: 'rgba(193, 18, 31, 0.72)' }}
        aria-hidden="true"
      />
      <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.032em] text-[var(--z-text)]">
        {heading}
      </h2>
      <p className="text-[14.5px] text-[var(--z-text-muted)] max-w-md mx-auto">
        {subtext}
      </p>
    </div>
  );
}

/**
 * Hall of Legends — Ceremonial Editorial Archive & Signature FLIP Portrait Transition.
 * Selecting another legend continuously flies their circular portrait into the featured composition
 * while returning the outgoing portrait to the collection strip, fully interruptible on rapid clicks.
 */
export function HallOfLegendsSection({
  inductees,
  reducedMotion,
}: HallOfLegendsSectionProps) {
  const archiveState = resolveHallOfLegendsState(inductees);
  const [activeId, setActiveId] = useState<string>(inductees[0]?.id ?? '');
  const [recordLegend, setRecordLegend] = useState<LegendInductee | null>(null);
  const [copySettled, setCopySettled] = useState(true);

  const featuredPortraitRef = useRef<HTMLDivElement | null>(null);
  const stripPortraitMapRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const pendingSwapRef = useRef<PendingLegendSwap | null>(null);
  const raf1Ref = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const activeLegend =
    inductees.find((item) => item.id === activeId) ?? inductees[0] ?? null;

  const cancelInFlightTransition = useCallback(() => {
    if (raf1Ref.current !== null) {
      cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  useEffect(() => cancelInFlightTransition, [cancelInFlightTransition]);

  const handleSelectLegend = useCallback(
    (nextId: string) => {
      if (!activeLegend || nextId === activeLegend.id) return;
      cancelInFlightTransition();

      // Clear any active mid-flight transform before measuring so rapid switches start smoothly
      if (featuredPortraitRef.current) {
        featuredPortraitRef.current.style.transition = 'none';
        featuredPortraitRef.current.style.transform = '';
      }
      const incomingStripEl = stripPortraitMapRef.current.get(nextId) ?? null;
      if (incomingStripEl) {
        incomingStripEl.style.transition = 'none';
        incomingStripEl.style.transform = '';
      }

      pendingSwapRef.current = {
        incomingId: nextId,
        outgoingId: activeLegend.id,
        fromStripRect: captureRect(incomingStripEl),
        fromFeaturedRect: captureRect(featuredPortraitRef.current),
      };

      setCopySettled(reducedMotion);
      setActiveId(nextId);
    },
    [activeLegend, cancelInFlightTransition, reducedMotion]
  );

  useLayoutEffect(() => {
    const swap = pendingSwapRef.current;
    if (!swap || swap.incomingId !== activeId) return;
    pendingSwapRef.current = null;

    if (reducedMotion) {
      setCopySettled(true);
      return;
    }

    const featuredEl = featuredPortraitRef.current;
    const outgoingStripEl = stripPortraitMapRef.current.get(swap.outgoingId) ?? null;

    const toFeaturedRect = captureRect(featuredEl);
    const toOutgoingStripRect = captureRect(outgoingStripEl);

    const incomingDelta = computeFlipDelta(swap.fromStripRect, toFeaturedRect);
    const outgoingDelta = computeFlipDelta(swap.fromFeaturedRect, toOutgoingStripRect);

    // Frame 0: position incoming featured portrait at its strip slot and outgoing strip portrait at the hero slot
    if (featuredEl && incomingDelta.valid) {
      featuredEl.style.transition = 'none';
      featuredEl.style.transform = `translate3d(${incomingDelta.dx}px, ${incomingDelta.dy}px, 0) scale(${incomingDelta.scaleX}, ${incomingDelta.scaleY})`;
      featuredEl.style.zIndex = '30';
    }
    if (outgoingStripEl && outgoingDelta.valid) {
      outgoingStripEl.style.transition = 'none';
      outgoingStripEl.style.transform = `translate3d(${outgoingDelta.dx}px, ${outgoingDelta.dy}px, 0) scale(${outgoingDelta.scaleX}, ${outgoingDelta.scaleY})`;
      outgoingStripEl.style.zIndex = '20';
    }

    raf1Ref.current = requestAnimationFrame(() => {
      raf2Ref.current = requestAnimationFrame(() => {
        const springCurve = 'cubic-bezier(0.22, 1, 0.36, 1)';
        if (featuredEl && incomingDelta.valid) {
          featuredEl.style.transition = `transform 460ms ${springCurve}`;
          featuredEl.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
        }
        if (outgoingStripEl && outgoingDelta.valid) {
          outgoingStripEl.style.transition = `transform 420ms ${springCurve}`;
          outgoingStripEl.style.transform = 'translate3d(0, 0, 0) scale(1, 1)';
        }
        setCopySettled(true);

        settleTimerRef.current = window.setTimeout(() => {
          if (featuredEl) {
            featuredEl.style.transition = '';
            featuredEl.style.transform = '';
            featuredEl.style.zIndex = '';
          }
          if (outgoingStripEl) {
            outgoingStripEl.style.transition = '';
            outgoingStripEl.style.transform = '';
            outgoingStripEl.style.zIndex = '';
          }
        }, 480);
      });
    });
  }, [activeId, reducedMotion]);

  if (archiveState.isEmpty || !activeLegend) {
    return (
      <HallOfLegendsEmptyState
        heading={archiveState.emptyHeading}
        subtext={archiveState.emptySubtext}
      />
    );
  }

  return (
    <div data-testid="hall-of-legends-section" className="space-y-6">
      {/* Featured Legend Editorial Composition */}
      <article
        data-testid="legend-featured-surface"
        className="z-overview-surface rounded-[38px] p-7 sm:p-10 lg:p-11 relative overflow-hidden"
      >
        {/* Ultra-Restrained Ambient Radial Highlight (Zero Clutter) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-[360px] h-[360px] rounded-full opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle, var(--z-text) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-7 sm:gap-10">
          {/* Monumental Circular Discord Portrait */}
          <div className="shrink-0 self-start md:self-center">
            <div
              ref={featuredPortraitRef}
              data-testid="legend-featured-portrait"
              className="relative w-[132px] h-[132px] sm:w-[156px] sm:h-[156px] rounded-full p-1.5 ring-1 ring-[var(--z-border-strong)] will-change-transform"
              style={{ backgroundColor: 'var(--z-capsule-well)' }}
            >
              <div className="w-full h-full rounded-full overflow-hidden">
                <LadderAvatar
                  name={activeLegend.displayName}
                  avatarUrl={activeLegend.avatarUrl}
                  avatarZoom={activeLegend.avatarZoom}
                  size="full"
                />
              </div>
            </div>
          </div>

          {/* Editorial Archival Typography */}
          <div
            className={`min-w-0 flex-1 space-y-5 transition-all duration-300 ${
              copySettled ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
          >
            <div className="space-y-2">
              {/* Restrained Crimson Distinction Hairline + Induction Year */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--z-text-muted)]">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-6 h-[2px] rounded-full shrink-0"
                    style={{ backgroundColor: 'rgba(193, 18, 31, 0.85)' }}
                    aria-hidden="true"
                  />
                  <span className="font-mono-tabular">
                    inducted {formatEconomyDate(activeLegend.inductionDate)}
                  </span>
                </span>
                <span>{activeLegend.era}</span>
                {activeLegend.isDemoArchive && <span>demo archive</span>}
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-0.5">
                <h2
                  data-testid="legend-featured-name"
                  className="text-[36px] sm:text-[44px] font-semibold tracking-[-0.04em] leading-none text-[var(--z-text)]"
                >
                  {activeLegend.displayName}
                </h2>
                <CircularRankMark rank={activeLegend.highestRank} size="md" />
              </div>

              <p className="text-[16px] sm:text-[17px] font-medium text-[var(--z-text-secondary)]">
                {activeLegend.inductionTitle}
              </p>
            </div>

            <p className="text-[15px] leading-[1.65] text-[var(--z-text-secondary)] max-w-2xl">
              {activeLegend.reasonForRecognition}
            </p>

            {/* Quiet Archival Footnote + Primary Record CTA */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[var(--z-border)]">
              <p className="text-[13px] text-[var(--z-text-muted)] leading-relaxed max-w-lg pt-3 sm:pt-2">
                {activeLegend.archivalNote}
              </p>

              <button
                type="button"
                data-testid="legend-read-record"
                onClick={() => setRecordLegend(activeLegend)}
                className="self-start sm:self-center mt-1 sm:mt-2 h-10 px-5 rounded-full text-[13.5px] font-medium inline-flex items-center gap-2 shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                }}
              >
                <span>read full record</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* The Hall — Horizontal Magnetic-Snap Legend Collection */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[14px] font-semibold tracking-[-0.015em] text-[var(--z-text)]">
            the hall
          </h3>
          <span className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
            {inductees.length} inducted · select to feature
          </span>
        </div>

        <div
          data-testid="legend-collection-strip"
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-1 px-1"
        >
          {inductees.map((legend) => {
            const isActive = legend.id === activeLegend.id;
            return (
              <button
                key={legend.id}
                type="button"
                data-testid={`legend-card-${legend.id}`}
                aria-pressed={isActive}
                onClick={() => handleSelectLegend(legend.id)}
                className={`group relative snap-start min-w-[250px] sm:min-w-[280px] flex-1 z-capsule z-capsule-interactive rounded-[30px] p-5 text-left flex items-center gap-4 cursor-pointer transition-all duration-200 active:scale-[0.988] ${
                  isActive ? 'ring-1 ring-[var(--z-border-strong)]' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <div
                  ref={(el) => {
                    if (el) stripPortraitMapRef.current.set(legend.id, el);
                    else stripPortraitMapRef.current.delete(legend.id);
                  }}
                  className="w-[64px] h-[64px] rounded-full overflow-hidden shrink-0 ring-1 ring-[var(--z-border)] will-change-transform transition-transform duration-300 group-hover:scale-[1.04]"
                >
                  <LadderAvatar
                    name={legend.displayName}
                    avatarUrl={legend.avatarUrl}
                    avatarZoom={legend.avatarZoom}
                    size="full"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[17px] font-semibold tracking-[-0.025em] text-[var(--z-text)] truncate">
                      {legend.displayName}
                    </span>
                    <span className="font-mono-tabular text-[11.5px] text-[var(--z-text-muted)] shrink-0">
                      {legend.inductionYear}
                    </span>
                  </div>

                  <p className="text-[12.5px] text-[var(--z-text-secondary)] truncate">
                    {legend.inductionTitle}
                  </p>

                  <div className="flex items-center gap-2 pt-0.5 text-[11.5px] text-[var(--z-text-muted)]">
                    {isActive && (
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: '#C1121F' }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{isActive ? 'currently featured' : `rank ${legend.highestRank}`}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Individual Archival Record Sheet */}
      <LegendRecordSheet
        legend={recordLegend}
        onClose={() => setRecordLegend(null)}
      />
    </div>
  );
}
