import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  Swords,
  Target,
  Trophy,
} from 'lucide-react';
import {
  filterUpNextItems,
  UP_NEXT_FILTER_TABS,
  type UpNextFilterKey,
  type UpNextItem,
  type UpNextKind,
} from '../../lib/overview-logic';
import type { RouteId } from '../../types/zenyth';
import { SlidingSegmentedCapsule } from '../ui/SlidingSegmentedCapsule';
import { LadderAvatar } from '../ladder/LadderAvatar';

interface UpNextSectionProps {
  items: UpNextItem[];
  reducedMotion: boolean;
  onOpenItem: (item: UpNextItem) => void;
  onNavigate: (route: RouteId) => void;
}

const KIND_ICON: Record<UpNextKind, typeof Swords> = {
  challenge: Swords,
  evaluation: Target,
  event: Trophy,
  academy: GraduationCap,
};

export function UpNextSection({
  items,
  reducedMotion,
  onOpenItem,
  onNavigate,
}: UpNextSectionProps) {
  const [activeFilter, setActiveFilter] = useState<UpNextFilterKey>('all');
  const rowRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const prevTopsRef = useRef<Map<string, number>>(new Map());
  const runningAnimsRef = useRef<Map<string, Animation>>(new Map());

  const visibleItems = useMemo(
    () => filterUpNextItems(items, activeFilter, 3),
    [items, activeFilter]
  );

  const handleFilterChange = (next: UpNextFilterKey) => {
    if (next === activeFilter) return;
    // Capture live row positions before React updates the filtered list
    const snapshot = new Map<string, number>();
    rowRefs.current.forEach((el, id) => {
      if (el && el.isConnected) {
        snapshot.set(id, el.getBoundingClientRect().top);
      }
    });
    prevTopsRef.current = snapshot;
    setActiveFilter(next);
  };

  // FLIP-glide persisting rows into their new positions & smoothly settle incoming rows
  useLayoutEffect(() => {
    if (reducedMotion) {
      prevTopsRef.current.clear();
      return;
    }

    const prevTops = prevTopsRef.current;
    if (prevTops.size === 0) return;

    visibleItems.forEach((item, index) => {
      const el = rowRefs.current.get(item.id);
      if (!el || typeof el.animate !== 'function') return;

      const existing = runningAnimsRef.current.get(item.id);
      if (existing) {
        existing.cancel();
        runningAnimsRef.current.delete(item.id);
      }

      const prevTop = prevTops.get(item.id);
      let anim: Animation | null = null;

      if (typeof prevTop === 'number') {
        const nextTop = el.getBoundingClientRect().top;
        const dy = prevTop - nextTop;
        if (Math.abs(dy) >= 0.75) {
          anim = el.animate(
            [
              { transform: `translate3d(0, ${dy.toFixed(2)}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration: 320,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }
          );
        }
      } else {
        anim = el.animate(
          [
            {
              opacity: 0,
              transform: 'translate3d(0, 8px, 0) scale(0.985)',
            },
            {
              opacity: 1,
              transform: 'translate3d(0, 0, 0) scale(1)',
            },
          ],
          {
            duration: 240,
            delay: Math.min(index * 28, 84),
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          }
        );
      }

      if (anim) {
        runningAnimsRef.current.set(item.id, anim);
        anim.onfinish = () => {
          if (runningAnimsRef.current.get(item.id) === anim) {
            runningAnimsRef.current.delete(item.id);
          }
        };
      }
    });

    prevTopsRef.current.clear();
  }, [visibleItems, reducedMotion]);

  const emptyMessageByFilter: Record<UpNextFilterKey, string> = {
    all: 'you actually have free time.',
    ladder: 'nobody is challenging your spot right now.',
    events: 'nothing on the weekend calendar yet.',
    academy: 'no training sessions lined up.',
  };

  const emptyActionByFilter: Record<UpNextFilterKey, { label: string; route: RouteId }> = {
    all: { label: 'browse events', route: 'events' },
    ladder: { label: 'open ladder', route: 'ladder' },
    events: { label: 'browse events', route: 'events' },
    academy: { label: 'open academy', route: 'academy' },
  };

  const emptyAction = emptyActionByFilter[activeFilter];

  return (
    <section aria-label="Up next" data-testid="overview-up-next" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <h2 className="text-[20px] sm:text-[21px] font-semibold tracking-[-0.022em] text-[var(--z-text)] shrink-0">
          up next.
        </h2>

        {/* Segmented capsule with one continuously sliding warm-ivory indicator */}
        <SlidingSegmentedCapsule
          ariaLabel="Filter upcoming activities"
          options={UP_NEXT_FILTER_TABS}
          value={activeFilter}
          onChange={handleFilterChange}
          reducedMotion={reducedMotion}
          testIdPrefix="up-next-filter"
          compact
        />
      </div>

      {visibleItems.length === 0 ? (
        <div
          data-testid="up-next-empty"
          className="z-capsule rounded-[28px] px-6 py-6 flex items-center justify-between gap-4"
        >
          <p className="text-[14.5px] text-[var(--z-text-secondary)]">
            {emptyMessageByFilter[activeFilter]}
          </p>
          <button
            type="button"
            onClick={() => onNavigate(emptyAction.route)}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full z-capsule-well text-[13px] font-medium text-[var(--z-text)] hover:opacity-85 transition-opacity cursor-pointer shrink-0"
          >
            {emptyAction.label}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-3" data-testid="up-next-list">
          {visibleItems.map((item) => {
            const Icon = KIND_ICON[item.kind];
            const hasPersonAvatar = Boolean(item.personName);

            return (
              <button
                key={item.id}
                ref={(el) => {
                  if (el) {
                    rowRefs.current.set(item.id, el);
                  } else {
                    rowRefs.current.delete(item.id);
                  }
                }}
                type="button"
                data-testid={`up-next-item-${item.kind}`}
                data-shared-id={item.kind === 'event' ? 'event-surface' : undefined}
                onClick={() => onOpenItem(item)}
                className="group w-full text-left z-capsule z-capsule-interactive rounded-[28px] px-5 py-4 flex items-center gap-4 cursor-pointer"
              >
                {/* Leading Visual: Actual Discord Avatar for member-associated activities, outline icon otherwise */}
                {hasPersonAvatar ? (
                  <div className="relative shrink-0">
                    <LadderAvatar
                      name={item.personName!}
                      avatarUrl={item.avatarUrl}
                      avatarZoom={item.avatarZoom}
                      size="md"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[var(--z-surface)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text-secondary)]"
                    >
                      <Icon className="w-2.5 h-2.5" strokeWidth={2} />
                    </span>
                  </div>
                ) : (
                  <span className="w-11 h-11 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)] group-hover:text-[var(--z-text)] transition-colors">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                )}

                {/* Main info */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <p className="text-[15px] sm:text-[16px] font-semibold tracking-[-0.015em] text-[var(--z-text)] truncate">
                      {item.title}
                    </p>
                    <span className="text-[12px] text-[var(--z-text-muted)] font-mono-tabular shrink-0">
                      {item.meta}
                    </span>
                  </div>
                  <p className="text-[13px] sm:text-[14px] text-[var(--z-text-secondary)] mt-0.5 line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>

                {/* Circular trailing arrow */}
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-muted)] group-hover:text-[var(--z-text)] group-hover:translate-x-0.5 transition-all duration-200"
                >
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
