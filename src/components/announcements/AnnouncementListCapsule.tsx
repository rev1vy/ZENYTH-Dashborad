import { GraduationCap, Megaphone, Pin, Swords } from 'lucide-react';
import type { AnnouncementItem } from '../../types/zenyth';
import {
  formatAnnouncementDate,
  getDisplayCategoryLabel,
  type ResolvedAnnouncementAuthor,
} from '../../lib/announcements-logic';

interface AnnouncementListCapsuleProps {
  announcement: AnnouncementItem;
  author: ResolvedAnnouncementAuthor;
  selected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

function CategoryOutlineIcon({ category }: { category: AnnouncementItem['category'] }) {
  switch (category) {
    case 'Competitive':
      return <Swords className="w-[17px] h-[17px]" strokeWidth={1.7} aria-hidden="true" />;
    case 'Academy':
      return <GraduationCap className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />;
    case 'Governance':
    case 'Community':
    default:
      return <Megaphone className="w-[17px] h-[17px]" strokeWidth={1.7} aria-hidden="true" />;
  }
}

export function AnnouncementListCapsule({
  announcement,
  author,
  selected,
  reducedMotion,
  onSelect,
}: AnnouncementListCapsuleProps) {
  const categoryLabel = getDisplayCategoryLabel(announcement.category);
  const dateLabel = formatAnnouncementDate(announcement.publishedAt);

  return (
    <button
      type="button"
      data-testid={`announcement-capsule-${announcement.id}`}
      data-selected={selected ? 'true' : 'false'}
      data-unread={!announcement.read ? 'true' : 'false'}
      aria-pressed={selected}
      onClick={onSelect}
      className={`group w-full text-left flex items-center gap-3.5 px-4 py-3.5 rounded-[28px] cursor-pointer select-none ${
        selected
          ? 'z-capsule-active'
          : 'z-capsule z-capsule-interactive'
      }`}
    >
      {/* Circular author avatar (when available) or minimal outline category icon */}
      <div className="w-11 h-11 rounded-full z-capsule-well flex items-center justify-center shrink-0 overflow-hidden text-[var(--z-text-secondary)]">
        {author.avatarUrl ? (
          <img
            src={author.avatarUrl}
            alt={author.displayName}
            className="w-full h-full object-cover"
          />
        ) : (
          <CategoryOutlineIcon category={announcement.category} />
        )}
      </div>

      {/* Concise official title + lowercase metadata (no long excerpts) */}
      <div className="min-w-0 flex-1">
        <p
          className={`text-[15px] leading-[1.35] tracking-[-0.014em] line-clamp-2 ${
            !announcement.read || selected
              ? 'font-semibold text-[var(--z-text)]'
              : 'font-medium text-[var(--z-text-secondary)] group-hover:text-[var(--z-text)]'
          }`}
        >
          {announcement.title}
        </p>

        <div className="mt-1 flex items-center gap-2 text-[12.5px] text-[var(--z-text-muted)]">
          <span>{categoryLabel}</span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="font-mono-tabular">{dateLabel}</span>
          {announcement.pinned && (
            <>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span
                className="inline-flex items-center gap-1 text-[var(--z-text-secondary)]"
                title="Pinned announcement"
              >
                <Pin className="w-3 h-3" strokeWidth={1.8} aria-hidden="true" />
                <span>pinned</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Subtle unread dot that dismisses smoothly when read */}
      <div className="w-4 flex items-center justify-center shrink-0" aria-hidden="true">
        <span
          data-testid={`announcement-unread-dot-${announcement.id}`}
          className={`w-2 h-2 rounded-full bg-[var(--z-accent)] ${
            reducedMotion ? '' : 'transition-all duration-200 ease-out'
          } ${
            announcement.read
              ? 'opacity-0 scale-0'
              : 'opacity-100 scale-100'
          }`}
        />
      </div>
    </button>
  );
}
