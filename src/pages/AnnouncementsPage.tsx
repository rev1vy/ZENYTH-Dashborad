import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlatform } from '../context/PlatformContext';
import { useSharedTransition } from '../context/SharedTransitionContext';
import {
  filterAnnouncementsByTab,
  getAnnouncementStatusCopy,
  resolveAnnouncementAuthor,
  type AnnouncementFilterKey,
} from '../lib/announcements-logic';
import { CategoryFilterCapsule } from '../components/announcements/CategoryFilterCapsule';
import { AnnouncementListCapsule } from '../components/announcements/AnnouncementListCapsule';
import { AnnouncementReaderSurface } from '../components/announcements/AnnouncementReaderSurface';

export function AnnouncementsPage() {
  const {
    announcements,
    members,
    reducedMotion,
    toggleAnnouncementRead,
    markAnnouncementRead,
    markAllAnnouncementsRead,
  } = usePlatform();
  const { consumeSharedPayload } = useSharedTransition();

  const initialPayloadRef = useRef<string | null>(
    consumeSharedPayload('announcements')?.announcementId ?? null
  );

  const [activeFilter, setActiveFilter] = useState<AnnouncementFilterKey>('all');
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const incomingId = initialPayloadRef.current;
    if (incomingId && announcements.some((item) => item.id === incomingId)) {
      return incomingId;
    }
    return filterAnnouncementsByTab(announcements, 'all')[0]?.id ?? null;
  });
  const [mobileReadingOpen, setMobileReadingOpen] = useState<boolean>(() =>
    Boolean(
      initialPayloadRef.current &&
        announcements.some((item) => item.id === initialPayloadRef.current)
    )
  );

  useEffect(() => {
    const incomingId = initialPayloadRef.current;
    if (incomingId && announcements.some((item) => item.id === incomingId)) {
      markAnnouncementRead(incomingId);
    }
    initialPayloadRef.current = null;
  }, [announcements, markAnnouncementRead]);

  const filtered = useMemo(
    () => filterAnnouncementsByTab(announcements, activeFilter),
    [announcements, activeFilter]
  );

  const unreadCount = useMemo(
    () => announcements.reduce((count, item) => count + (item.read ? 0 : 1), 0),
    [announcements]
  );

  const { listEmptyCopy, allReadWhisper } = useMemo(
    () =>
      getAnnouncementStatusCopy({
        totalCount: announcements.length,
        filteredCount: filtered.length,
        unreadCount,
      }),
    [announcements.length, filtered.length, unreadCount]
  );

  const selectedAnnouncement = useMemo(
    () => filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  const authorById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof resolveAnnouncementAuthor>>();
    for (const item of announcements) {
      map.set(item.id, resolveAnnouncementAuthor(item, members));
    }
    return map;
  }, [announcements, members]);

  const selectedAuthor = selectedAnnouncement
    ? authorById.get(selectedAnnouncement.id) ?? null
    : null;

  // Escape returns from mobile dedicated reading view to the list
  useEffect(() => {
    if (!mobileReadingOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileReadingOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileReadingOpen]);

  const handleSelectFilter = (nextFilter: AnnouncementFilterKey) => {
    setActiveFilter(nextFilter);
    setMobileReadingOpen(false);
    const nextList = filterAnnouncementsByTab(announcements, nextFilter);
    if (nextList.length > 0 && !nextList.some((item) => item.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleSelectAnnouncement = (announcementId: string) => {
    setSelectedId(announcementId);
    markAnnouncementRead(announcementId);
    setMobileReadingOpen(true);
  };

  return (
    <div
      data-testid="announcements-page"
      className="z-overview-apple-type max-w-[1120px] mx-auto space-y-7 sm:space-y-8 pb-10"
    >
      {/* Layer 1: Minimal Apple-inspired Header */}
      <header className="pt-2 sm:pt-4 pb-1 max-w-2xl">
        <h1
          data-testid="announcements-page-heading"
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          in case u missed it.
        </h1>
        <p
          data-testid="announcements-page-subtitle"
          className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)]"
        >
          no, we&apos;re not explaining it again in general.
        </p>
      </header>

      {/* Layer 2: Floating Category Filter Capsule + Read All Pill */}
      <div className={mobileReadingOpen ? 'hidden lg:block' : 'block'}>
        <CategoryFilterCapsule
          activeFilter={activeFilter}
          onSelectFilter={handleSelectFilter}
          unreadCount={unreadCount}
          onMarkAllRead={markAllAnnouncementsRead}
          allReadWhisper={allReadWhisper}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Layer 3: Desktop Split-View (List Capsules + Persistent Reading Surface) · Mobile List-First */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Announcement Capsule List */}
        <section
          aria-label="Announcement list"
          data-testid="announcements-list"
          className={`lg:col-span-5 ${mobileReadingOpen ? 'hidden lg:block' : 'block'}`}
        >
          {filtered.length === 0 ? (
            <div
              data-testid="announcements-list-empty"
              className="z-capsule rounded-[28px] px-6 py-10 text-center"
            >
              <p className="text-[15px] font-medium text-[var(--z-text-secondary)]">
                {listEmptyCopy ?? 'nothing here rn.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const author =
                  authorById.get(item.id) ?? resolveAnnouncementAuthor(item, members);
                const isSelected = selectedAnnouncement?.id === item.id;
                return (
                  <AnnouncementListCapsule
                    key={item.id}
                    announcement={item}
                    author={author}
                    selected={isSelected}
                    reducedMotion={reducedMotion}
                    onSelect={() => handleSelectAnnouncement(item.id)}
                  />
                );
              })}
            </div>
          )}
        </section>

        {/* Persistent Reading Surface */}
        <section
          aria-label="Announcement details"
          className={`lg:col-span-7 ${mobileReadingOpen ? 'block' : 'hidden lg:block'}`}
        >
          <AnnouncementReaderSurface
            announcement={selectedAnnouncement}
            author={selectedAuthor}
            emptyCopy={listEmptyCopy}
            reducedMotion={reducedMotion}
            onToggleRead={toggleAnnouncementRead}
            showMobileBack={mobileReadingOpen}
            onMobileBack={() => setMobileReadingOpen(false)}
          />
        </section>
      </div>
    </div>
  );
}
