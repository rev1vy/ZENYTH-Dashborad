import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Check, ChevronRight } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useSharedTransition } from '../context/SharedTransitionContext';
import type { ZenythEvent } from '../types/zenyth';
import {
  computeCapacityPercent,
  EVENTS_FILTER_TABS,
  filterEventsByTab,
  getEventCategoryLabel,
  getEventPersonalityCopy,
  getEventStatusLabel,
  getFeaturedEvent,
  type EventsFilterTab,
} from '../lib/events-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { FeaturedEventSurface } from '../components/events/FeaturedEventSurface';
import { EventDetailView } from '../components/events/EventDetailView';
import { WithdrawEventSheet } from '../components/events/WithdrawEventSheet';

export function EventsPage() {
  const {
    events,
    members,
    currentMember,
    reducedMotion,
    toggleEventRegistration,
    inspectMember,
  } = usePlatform();
  const { consumeSharedPayload } = useSharedTransition();

  const [filter, setFilter] = useState<EventsFilterTab>('all');
  const [displayedFilter, setDisplayedFilter] = useState<EventsFilterTab>('all');
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const [expandedEventId, setExpandedEventId] = useState<string | null>(() => {
    const incomingId = consumeSharedPayload('events')?.eventId;
    if (incomingId && events.some((e) => e.id === incomingId)) {
      return incomingId;
    }
    return null;
  });
  const [pendingWithdrawEvent, setPendingWithdrawEvent] = useState<ZenythEvent | null>(null);

  const displayedFilterRef = useRef<EventsFilterTab>('all');
  const swapTimerRef = useRef<number | null>(null);
  const swapRafRef = useRef<number | null>(null);

  const featuredEvent = useMemo(() => getFeaturedEvent(events), [events]);

  const filteredEvents = useMemo(
    () => filterEventsByTab(events, displayedFilter),
    [events, displayedFilter]
  );

  const expandedEvent = useMemo(
    () => (expandedEventId ? events.find((e) => e.id === expandedEventId) ?? null : null),
    [events, expandedEventId]
  );

  const tabOptions = useMemo(
    () =>
      EVENTS_FILTER_TABS.map((t) => ({
        key: t.key,
        label: t.label,
        count: filterEventsByTab(events, t.key).length,
      })),
    [events]
  );

  // Ref-tracked coordinated tab transition
  useEffect(() => {
    if (displayedFilterRef.current === filter) return;

    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (swapRafRef.current !== null) {
      cancelAnimationFrame(swapRafRef.current);
      swapRafRef.current = null;
    }

    if (reducedMotion) {
      displayedFilterRef.current = filter;
      setDisplayedFilter(filter);
      setPhase('visible');
      return;
    }

    setPhase('exiting');
    swapTimerRef.current = window.setTimeout(() => {
      swapTimerRef.current = null;
      displayedFilterRef.current = filter;
      setDisplayedFilter(filter);
      setPhase('entering');
      swapRafRef.current = requestAnimationFrame(() => {
        swapRafRef.current = requestAnimationFrame(() => {
          swapRafRef.current = null;
          setPhase('visible');
        });
      });
    }, 85);
  }, [filter, reducedMotion]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (swapRafRef.current !== null) cancelAnimationFrame(swapRafRef.current);
    };
  }, []);

  const handleConfirmWithdraw = (eventId: string) => {
    toggleEventRegistration(eventId);
    setPendingWithdrawEvent(null);
  };

  const listMotionClass = reducedMotion
    ? ''
    : phase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[85ms] ease-out'
      : phase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[190ms] [transition-timing-function:var(--ease-out-expo)]';

  return (
    <div
      data-testid="events-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1">
        <h1
          data-testid="events-page-heading"
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          there goes ur weekend.
        </h1>
        <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
          apparently we have plans.
        </p>
      </header>

      {expandedEvent ? (
        <EventDetailView
          event={expandedEvent}
          members={members}
          currentMemberName={currentMember.displayName}
          onBack={() => setExpandedEventId(null)}
          onRegister={toggleEventRegistration}
          onRequestWithdraw={setPendingWithdrawEvent}
          onInspectMember={inspectMember}
        />
      ) : (
        <>
          {/* Layer 2: Typography-driven Featured Event */}
          {featuredEvent && (
            <FeaturedEventSurface
              event={featuredEvent}
              onRegister={toggleEventRegistration}
              onRequestWithdraw={setPendingWithdrawEvent}
              onOpenDetails={(id) => setExpandedEventId(id)}
            />
          )}

          {/* Layer 3: Animated Segmented Filter Capsule */}
          <div className="flex items-center justify-between gap-4">
            <SlidingSegmentedCapsule
              ariaLabel="Filter events"
              options={tabOptions}
              value={filter}
              onChange={setFilter}
              reducedMotion={reducedMotion}
              testIdPrefix="events-filter"
            />
          </div>

          {/* Layer 4: Spacious Horizontal Event Capsules */}
          <section
            aria-label="Events directory"
            className={`space-y-3 ${listMotionClass}`}
          >
            {filteredEvents.length === 0 ? (
              <div
                data-testid="events-empty-state"
                className="z-capsule rounded-[30px] px-6 py-12 text-center space-y-2.5"
              >
                <div className="w-11 h-11 rounded-full z-capsule-well mx-auto flex items-center justify-center text-[var(--z-text-muted)]">
                  <Calendar className="w-5 h-5" strokeWidth={1.7} aria-hidden="true" />
                </div>
                <p className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
                  u actually have free time.
                </p>
                <p className="text-[13.5px] text-[var(--z-text-muted)] max-w-sm mx-auto">
                  nothing is scheduled in this view right now. check back once event organizers lock the next fixture.
                </p>
                {filter !== 'all' && (
                  <div className="pt-2">
                    <button
                      type="button"
                      data-testid="events-empty-reset-btn"
                      onClick={() => setFilter('all')}
                      className="h-9 px-4 rounded-full z-capsule-active text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
                    >
                      show all events
                    </button>
                  </div>
                )}
              </div>
            ) : (
              filteredEvents.map((ev) => {
                const pct = computeCapacityPercent(ev.participantsCount, ev.maxParticipants);
                return (
                  <div
                    key={ev.id}
                    data-testid={`events-row-${ev.id}`}
                    className="z-capsule z-capsule-interactive rounded-[28px] px-5 sm:px-6 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <button
                      type="button"
                      data-testid={`events-open-${ev.id}`}
                      onClick={() => setExpandedEventId(ev.id)}
                      className="flex-1 min-w-0 text-left space-y-1.5 cursor-pointer group"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
                        <span className="text-[var(--z-text-secondary)] font-medium">
                          {getEventCategoryLabel(ev.type)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getEventStatusLabel(ev.status)}</span>
                        {ev.registered && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[var(--z-text)] font-medium">
                              <Check className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                              registered
                            </span>
                          </>
                        )}
                      </div>

                      <p className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--z-text)] group-hover:opacity-85 transition-opacity truncate">
                        {ev.title}
                      </p>

                      <p className="text-[13px] text-[var(--z-text-muted)]">
                        {ev.dateLabel} · {ev.format} · {getEventPersonalityCopy(ev.type)}
                      </p>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="w-28 space-y-1">
                        <p className="font-mono-tabular text-[11.5px] text-[var(--z-text-muted)] text-left sm:text-right">
                          {ev.participantsCount}/{ev.maxParticipants}
                        </p>
                        <div className="h-1.5 rounded-full overflow-hidden z-capsule-well">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: 'var(--z-text)',
                            }}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedEventId(ev.id)}
                        aria-label={`Open details for ${ev.title}`}
                        className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
                      >
                        <ChevronRight className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </>
      )}

      {/* Two-step confirmation before withdrawing registration */}
      <WithdrawEventSheet
        event={pendingWithdrawEvent}
        reducedMotion={reducedMotion}
        onCancel={() => setPendingWithdrawEvent(null)}
        onConfirmWithdraw={handleConfirmWithdraw}
      />
    </div>
  );
}
