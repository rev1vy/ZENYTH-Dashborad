import { useRef } from 'react';
import { ArrowRight, CheckCircle2, Megaphone } from 'lucide-react';
import type { RecentUpdateItem } from '../../lib/overview-logic';
import type { RouteId } from '../../types/zenyth';
import { LadderAvatar } from '../ladder/LadderAvatar';

interface WhatsNewSectionProps {
  updates: RecentUpdateItem[];
  onOpenUpdate: (item: RecentUpdateItem) => void;
  onViewAll: (route: RouteId) => void;
}

/**
 * Intentionally unboxed lightweight updates list directly on the calm canvas
 * (no enclosing dashboard card), preserving official announcement titles verbatim
 * and showing real author Discord avatars for connected announcement transitions.
 */
export function WhatsNewSection({
  updates,
  onOpenUpdate,
  onViewAll,
}: WhatsNewSectionProps) {
  const rowRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const firstAnnouncementId = updates.find((u) => u.kind === 'announcement')?.id ?? null;

  const focusAnnouncementAnchor = (targetId: string) => {
    rowRefs.current.forEach((btn, id) => {
      if (!btn) return;
      if (id === targetId) {
        btn.setAttribute('data-shared-id', 'announcement-item');
      } else if (btn.getAttribute('data-shared-id') === 'announcement-item') {
        btn.removeAttribute('data-shared-id');
      }
    });
  };

  return (
    <section aria-label="What'd I miss" className="space-y-4">
      <div className="flex items-end justify-between gap-4 px-1">
        <div>
          <h2 className="text-[20px] sm:text-[21px] font-semibold tracking-[-0.022em] text-[var(--z-text)]">
            what&apos;d i miss?
          </h2>
          <p className="text-[13px] text-[var(--z-text-muted)] mt-0.5">
            reading these is generally a good idea.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onViewAll('announcements')}
          className="inline-flex items-center gap-1 text-[13px] text-[var(--z-text-muted)] hover:text-[var(--z-text)] transition-colors cursor-pointer shrink-0 pb-0.5"
        >
          <span>all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {updates.length === 0 ? (
        <p className="px-1 py-4 text-[14px] text-[var(--z-text-secondary)]">
          surprisingly peaceful today.
        </p>
      ) : (
        <div className="space-y-1">
          {updates.map((item) => {
            const Icon = item.kind === 'announcement' ? Megaphone : CheckCircle2;
            const hasAvatar = Boolean(item.authorName && (item.authorAvatarUrl || item.kind === 'announcement'));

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
                data-testid={`whats-new-item-${item.id}`}
                data-shared-id={item.id === firstAnnouncementId ? 'announcement-item' : undefined}
                onPointerDown={() => {
                  if (item.kind === 'announcement') {
                    focusAnnouncementAnchor(item.id);
                  }
                }}
                onClick={() => {
                  if (item.kind === 'announcement') {
                    focusAnnouncementAnchor(item.id);
                  }
                  onOpenUpdate(item);
                }}
                className="group w-full text-left rounded-[24px] px-3 py-3 hover:bg-[var(--z-surface-elevated)]/75 active:scale-[0.99] transition-all duration-180 flex items-start gap-3.5 cursor-pointer"
              >
                <span className="relative shrink-0 mt-0.5">
                  {hasAvatar ? (
                    <LadderAvatar
                      name={item.authorName!}
                      avatarUrl={item.authorAvatarUrl}
                      avatarZoom={item.authorAvatarZoom}
                      size="sm"
                    />
                  ) : (
                    <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] group-hover:text-[var(--z-text)] transition-colors">
                      <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                  )}

                  {item.unread && (
                    <span
                      aria-label="Unread"
                      className="absolute top-0 right-0 w-2 h-2 rounded-full bg-[#C1121F] ring-2 ring-[var(--z-bg)]"
                    />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium leading-snug text-[var(--z-text)] line-clamp-2">
                    {item.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 text-[12px] text-[var(--z-text-muted)]">
                    <span className="truncate">{item.meta}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular shrink-0">{item.timestamp}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
