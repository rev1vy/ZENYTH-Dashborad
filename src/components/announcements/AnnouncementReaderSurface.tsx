import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CircleDot,
  ExternalLink,
  Hash,
  Pin,
} from 'lucide-react';
import type { AnnouncementItem } from '../../types/zenyth';
import {
  formatAnnouncementDate,
  getDisplayCategoryLabel,
  isSafeDiscordMessageUrl,
  type ResolvedAnnouncementAuthor,
} from '../../lib/announcements-logic';
import { DiscordMarkdownContent } from './DiscordMarkdownContent';

interface AnnouncementReaderSurfaceProps {
  announcement: AnnouncementItem | null;
  author: ResolvedAnnouncementAuthor | null;
  emptyCopy: string | null;
  reducedMotion: boolean;
  onToggleRead: (announcementId: string) => void;
  showMobileBack?: boolean;
  onMobileBack?: () => void;
}

/**
 * Persistent floating reading surface.
 * Remains mounted across announcement switches and coordinates outgoing/incoming
 * content transitions cleanly without overlapping text or recreating the container.
 */
export function AnnouncementReaderSurface({
  announcement,
  author,
  emptyCopy,
  reducedMotion,
  onToggleRead,
  showMobileBack = false,
  onMobileBack,
}: AnnouncementReaderSurfaceProps) {
  const [displayed, setDisplayed] = useState<{
    announcement: AnnouncementItem | null;
    author: ResolvedAnnouncementAuthor | null;
  }>({ announcement, author });
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');
  const displayedIdRef = useRef<string | null>(announcement?.id ?? null);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const currentId = displayedIdRef.current;
    const nextId = announcement?.id ?? null;

    // Same announcement updated in place (e.g., read/unread toggle) — sync immediately without transition
    if (currentId === nextId) {
      setDisplayed({ announcement, author });
      return;
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (reducedMotion || currentId === null) {
      displayedIdRef.current = nextId;
      setDisplayed({ announcement, author });
      setPhase('visible');
      return;
    }

    setPhase('exiting');
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      displayedIdRef.current = nextId;
      setDisplayed({ announcement, author });
      setPhase('entering');
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          setPhase('visible');
        });
      });
    }, 115);
  }, [announcement, author, reducedMotion]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const activeItem = displayed.announcement;
  const activeAuthor = displayed.author;

  const contentMotionClass = reducedMotion
    ? ''
    : phase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[115ms] ease-out'
      : phase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[210ms] [transition-timing-function:var(--ease-out-expo)]';

  const hasValidDiscordUrl = activeItem
    ? isSafeDiscordMessageUrl(activeItem.discordMessageUrl)
    : false;

  const cleanChannel = activeItem
    ? activeItem.discordChannelRef.replace(/^#/, '')
    : '';

  return (
    <article
      data-testid="announcement-reader-surface"
      aria-live="polite"
      className="z-overview-surface rounded-[34px] p-6 sm:p-8 lg:p-9 min-h-[420px] lg:min-h-[520px] flex flex-col justify-between"
    >
      {showMobileBack && onMobileBack && (
        <div className="mb-5 lg:hidden">
          <button
            type="button"
            data-testid="announcement-mobile-back"
            onClick={onMobileBack}
            className="inline-flex items-center gap-2 h-9 pl-3 pr-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--z-text-secondary)]" strokeWidth={1.9} />
            <span>back</span>
          </button>
        </div>
      )}

      {!activeItem || !activeAuthor ? (
        <div
          data-testid="announcement-reader-empty"
          className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4"
        >
          <p className="text-[16px] font-medium text-[var(--z-text-secondary)]">
            {emptyCopy ?? 'nothing here rn.'}
          </p>
        </div>
      ) : (
        <div className={`flex-1 flex flex-col justify-between ${contentMotionClass}`}>
          <div>
            {/* Top metadata row: category, date, optional pinned / edited tags */}
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--z-text-muted)]">
              <span className="inline-flex items-center h-7 px-3 rounded-full z-capsule-well text-[var(--z-text-secondary)] font-medium">
                {getDisplayCategoryLabel(activeItem.category)}
              </span>

              <span className="font-mono-tabular px-1">
                {formatAnnouncementDate(activeItem.publishedAt)}
              </span>

              {activeItem.pinned && (
                <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full z-capsule-well text-[var(--z-text-secondary)]">
                  <Pin className="w-3 h-3" strokeWidth={1.8} aria-hidden="true" />
                  <span>pinned</span>
                </span>
              )}

              {activeItem.editedAt && (
                <span className="text-[12px] text-[var(--z-text-muted)]">
                  · edited {formatAnnouncementDate(activeItem.editedAt)}
                </span>
              )}
            </div>

            <div data-shared-id="announcement-item" className="rounded-[24px]">
              {/* Large readable official title (verbatim) */}
              <h2
                data-testid="announcement-reader-title"
                className="mt-5 text-[24px] sm:text-[28px] font-semibold tracking-[-0.028em] leading-[1.2] text-[var(--z-text)] text-balance"
              >
                {activeItem.title}
              </h2>

              {/* Author Discord avatar + display name + original Discord channel */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center overflow-hidden shrink-0">
                    {activeAuthor.avatarUrl ? (
                      <img
                        src={activeAuthor.avatarUrl}
                        alt={activeAuthor.displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[12px] font-semibold tracking-[0.02em] text-[var(--z-text-secondary)]">
                        {activeAuthor.initials}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p
                      data-testid="announcement-reader-author"
                      className="text-[14px] font-medium text-[var(--z-text)] leading-tight truncate"
                    >
                      {activeAuthor.displayName}
                    </p>
                    {activeAuthor.roleSuffix && (
                      <p className="text-[12px] text-[var(--z-text-muted)] leading-tight mt-0.5 truncate">
                        {activeAuthor.roleSuffix}
                      </p>
                    )}
                  </div>
                </div>

                <span
                  data-testid="announcement-reader-channel"
                  className="inline-flex items-center gap-1 h-7 px-3 rounded-full z-capsule-well font-mono-tabular text-[12px] text-[var(--z-text-secondary)]"
                >
                  <Hash className="w-3 h-3 text-[var(--z-text-muted)]" strokeWidth={2} aria-hidden="true" />
                  <span>{cleanChannel}</span>
                </span>
              </div>
            </div>

            {/* Hairline divider */}
            <div className="my-6 h-px bg-[var(--z-border-subtle)]" />

            {/* Complete formatted Discord message content */}
            <div
              data-testid="announcement-reader-body"
              className="lg:max-h-[420px] lg:overflow-y-auto lg:pr-2"
            >
              <DiscordMarkdownContent
                body={activeItem.body}
                attachments={activeItem.attachments}
                embeds={activeItem.embeds}
              />
            </div>
          </div>

          {/* Bottom calm action bar */}
          <div className="mt-8 pt-5 border-t border-[var(--z-border-subtle)] flex flex-wrap items-center justify-between gap-3">
            {hasValidDiscordUrl ? (
              <a
                data-testid="announcement-open-discord"
                href={activeItem.discordMessageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
              >
                <span>open in discord</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--z-text-secondary)]" strokeWidth={1.8} />
              </a>
            ) : (
              <span
                data-testid="announcement-open-discord"
                aria-disabled="true"
                title="Direct Discord message links activate once bot sync is connected"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-full z-capsule-well text-[13px] font-medium text-[var(--z-text-muted)] select-none"
              >
                <span>open in discord</span>
                <span className="text-[11.5px] opacity-75">· sync pending</span>
              </span>
            )}

            <button
              type="button"
              data-testid="announcement-toggle-read-btn"
              onClick={() => onToggleRead(activeItem.id)}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none"
            >
              {activeItem.read ? (
                <>
                  <CircleDot className="w-3.5 h-3.5 text-[var(--z-text-muted)]" strokeWidth={1.85} />
                  <span>mark unread</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--z-text)]" strokeWidth={2} />
                  <span>mark read</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
