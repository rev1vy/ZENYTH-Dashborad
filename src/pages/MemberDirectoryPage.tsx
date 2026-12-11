import { useCallback, useMemo, useRef, useState } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  DIRECTORY_VIEW_TABS,
  filterDirectoryMembers,
  getDirectoryEmptyCopy,
  isNewDirectoryMember,
  resolveMemberPublicCosmetics,
  type DirectoryStandingFilter,
  type DirectoryViewMode,
  type PublicMemberCosmetics,
} from '../lib/community-logic';
import {
  type AvatarAtmospherePalette,
} from '../lib/avatar-palette';
import { useAvatarAtmosphere } from '../hooks/useAvatarAtmosphere';
import { buildClanRankings } from '../lib/rankings-logic';
import { RANK_ORDER } from '../lib/zenyth-logic';
import type { CombatRank, MemberRecord, ThemeMode } from '../types/zenyth';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { CircularRankMark } from '../components/combat/CircularRankMark';
import { DirectoryFilterPopover } from '../components/directory/DirectoryFilterPopover';
import { DirectoryPortrait } from '../components/directory/DirectoryPortrait';
import {
  MemberIdentityCard,
  type MemberCardOriginRefs,
} from '../components/directory/MemberIdentityCard';
import {
  MemberExpandedProfile,
  type MemberExpansionOrigin,
} from '../components/directory/MemberExpandedProfile';

interface DirectoryListRowProps {
  member: Omit<MemberRecord, 'internalProvostClearance'>;
  cosmetics: PublicMemberCosmetics;
  theme: ThemeMode;
  isCurrentMember: boolean;
  isNewMember: boolean;
  isExpandedTarget: boolean;
  registerOrigin: (memberId: string, refs: MemberCardOriginRefs) => void;
  onSelect: (memberId: string, atmosphere: AvatarAtmospherePalette) => void;
}

function DirectoryListRow({
  member,
  cosmetics,
  theme,
  isCurrentMember,
  isNewMember,
  isExpandedTarget,
  registerOrigin,
  onSelect,
}: DirectoryListRowProps) {
  const atmosphere = useAvatarAtmosphere(member.avatarUrl);
  const tokens = theme === 'dark' ? atmosphere.dark : atmosphere.light;

  const rowRef = useRef<HTMLButtonElement | null>(null);
  const avatarRef = useRef<HTMLDivElement | null>(null);

  const syncRefs = () => {
    registerOrigin(member.id, { cardEl: rowRef.current, avatarEl: avatarRef.current });
  };

  return (
    <button
      ref={(el) => {
        rowRef.current = el;
        syncRefs();
      }}
      type="button"
      data-testid={`directory-list-row-${member.id}`}
      onClick={() => onSelect(member.id, atmosphere)}
      className={`relative overflow-hidden w-full rounded-[24px] px-4 sm:px-5 py-3 text-left flex items-center justify-between gap-4 cursor-pointer transition-all duration-150 active:scale-[0.992] ${
        isExpandedTarget ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        backgroundImage: tokens.baseWash,
        boxShadow: `inset 0 1px 0 ${tokens.rimHighlight}, 0 0 0 1px var(--z-border)`,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[24px] opacity-65"
        style={{ backgroundImage: tokens.primaryGlow }}
      />

      <div className="relative z-10 flex items-center gap-3.5 min-w-0 flex-1">
        <div
          ref={(el) => {
            avatarRef.current = el;
            syncRefs();
          }}
          className="shrink-0"
        >
          <DirectoryPortrait
            name={member.displayName}
            avatarUrl={member.avatarUrl}
            avatarZoom={member.avatarZoom}
            rank={member.combatRank}
            frameStyleKey={cosmetics.frameValue}
            size="sm"
            showOverlappingRank={false}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[15.5px] font-semibold tracking-[-0.024em] text-[var(--z-text)] truncate">
              {member.displayName}
            </p>
            {isCurrentMember && (
              <span className="text-[11.5px] text-[var(--z-text-muted)]">
                that&apos;s u btw.
              </span>
            )}
            {!isCurrentMember && isNewMember && (
              <span className="text-[11.5px] text-[var(--z-text-muted)]">
                new arrival
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-[var(--z-text-secondary)] mt-0.5">
            <span className="font-medium">{member.orgRole.toLowerCase()}</span>
            {cosmetics.titleValue && (
              <>
                <span aria-hidden="true" className="text-[var(--z-text-muted)]">·</span>
                <span className="text-[var(--z-text-muted)] truncate">
                  “{cosmetics.titleValue.toLowerCase()}”
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-3 shrink-0">
        <CircularRankMark rank={member.combatRank} size="sm" />
        <ChevronRight
          className="w-4 h-4 text-[var(--z-text-muted)]"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

export function MemberDirectoryPage() {
  const {
    members,
    currentMember,
    ladderStandings,
    equippedFrame,
    equippedBackground,
    equippedEffect,
    reducedMotion,
    theme,
  } = usePlatform();

  const [query, setQuery] = useState('');
  const [rankFilter, setRankFilter] = useState<CombatRank | 'ALL'>('ALL');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [standingFilter, setStandingFilter] = useState<DirectoryStandingFilter>('ALL');
  const [viewMode, setViewMode] = useState<DirectoryViewMode>('grid');

  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);
  const [expandedAtmosphere, setExpandedAtmosphere] =
    useState<AvatarAtmospherePalette | null>(null);
  const [expansionOrigin, setExpansionOrigin] = useState<MemberExpansionOrigin | null>(null);

  const originMapRef = useRef<Map<string, MemberCardOriginRefs>>(new Map());

  const registerOrigin = useCallback((memberId: string, refs: MemberCardOriginRefs) => {
    originMapRef.current.set(memberId, refs);
  }, []);

  const getLiveOrigin = useCallback((memberId: string): MemberExpansionOrigin => {
    const refs = originMapRef.current.get(memberId);
    const cardRect = refs?.cardEl?.getBoundingClientRect() ?? null;
    const avatarRect = refs?.avatarEl?.getBoundingClientRect() ?? null;
    return {
      cardRect: cardRect
        ? {
            left: cardRect.left,
            top: cardRect.top,
            width: cardRect.width,
            height: cardRect.height,
          }
        : null,
      avatarRect: avatarRect
        ? {
            left: avatarRect.left,
            top: avatarRect.top,
            width: avatarRect.width,
            height: avatarRect.height,
          }
        : null,
    };
  }, []);

  const handleOpenMember = useCallback(
    (memberId: string, atmosphere: AvatarAtmospherePalette) => {
      setExpansionOrigin(getLiveOrigin(memberId));
      setExpandedAtmosphere(atmosphere);
      setExpandedMemberId(memberId);
    },
    [getLiveOrigin]
  );

  const activeMembers = useMemo(
    () => members.filter((m) => m.membershipStatus !== 'Suspended'),
    [members]
  );

  const rankingsMap = useMemo(() => {
    const rows = buildClanRankings({
      members,
      ladderStandings,
      currentMemberId: currentMember.id,
    });
    return new Map(rows.map((r) => [r.memberId, r]));
  }, [members, ladderStandings, currentMember.id]);

  const rankOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of activeMembers) {
      counts.set(m.combatRank, (counts.get(m.combatRank) ?? 0) + 1);
    }
    return [
      { value: 'ALL' as const, label: 'all ranks', count: activeMembers.length },
      ...[...RANK_ORDER].reverse().map((rank) => ({
        value: rank as CombatRank | 'ALL',
        label: `rank ${rank}`,
        count: counts.get(rank) ?? 0,
      })),
    ];
  }, [activeMembers]);

  const roleOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of activeMembers) {
      counts.set(m.orgRole, (counts.get(m.orgRole) ?? 0) + 1);
    }
    return [
      { value: 'ALL', label: 'all roles', count: activeMembers.length },
      ...Array.from(counts.entries()).map(([role, count]) => ({
        value: role,
        label: role.toLowerCase(),
        count,
      })),
    ];
  }, [activeMembers]);

  const standingOptions = useMemo(
    () => [
      { value: 'ALL' as DirectoryStandingFilter, label: 'all standing', count: activeMembers.length },
      {
        value: 'Active' as DirectoryStandingFilter,
        label: 'active',
        count: activeMembers.filter((m) => m.membershipStatus === 'Active').length,
      },
      {
        value: 'Probationary' as DirectoryStandingFilter,
        label: 'new / probationary',
        count: activeMembers.filter((m) => m.membershipStatus === 'Probationary').length,
      },
    ],
    [activeMembers]
  );

  const filteredMembers = useMemo(
    () =>
      filterDirectoryMembers({
        members,
        query,
        rankFilter,
        roleFilter,
        standingFilter,
      }),
    [members, query, rankFilter, roleFilter, standingFilter]
  );

  const hasActiveFilters =
    rankFilter !== 'ALL' || roleFilter !== 'ALL' || standingFilter !== 'ALL';

  const currentEquipped = useMemo(
    () => ({
      frame: equippedFrame,
      title: currentMember.selectedTitle ?? null,
      background: equippedBackground,
      effect: equippedEffect,
    }),
    [equippedFrame, currentMember.selectedTitle, equippedBackground, equippedEffect]
  );

  const expandedMember = useMemo(
    () =>
      expandedMemberId
        ? members.find((m) => m.id === expandedMemberId) ?? null
        : null,
    [members, expandedMemberId]
  );

  const expandedCosmetics = useMemo(() => {
    if (!expandedMember) return null;
    return resolveMemberPublicCosmetics({
      member: expandedMember,
      currentMemberId: currentMember.id,
      currentEquipped,
    });
  }, [expandedMember, currentMember.id, currentEquipped]);

  const emptyCopy = getDirectoryEmptyCopy({ query, hasActiveFilters });

  return (
    <div
      data-testid="directory-page"
      className="z-overview-apple-type max-w-[1160px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="directory-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            the usual suspects.
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            some of them are actually cracked.
          </p>
        </div>

        <span className="font-mono-tabular text-[13px] text-[var(--z-text-muted)] whitespace-nowrap self-start sm:self-end pb-1">
          {filteredMembers.length} of {activeMembers.length} members
        </span>
      </header>

      {/* Layer 2: Pill Search, Rounded Contextual Popover Filters & Sliding View-Mode Capsule */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Pill-Shaped Member Search */}
          <div className="relative flex-1 min-w-[220px] max-w-[340px]">
            <Search
              className="w-4 h-4 text-[var(--z-text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              data-testid="directory-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="search name, discord, or rank..."
              aria-label="Search verified members"
              className="z-capsule w-full h-10 pl-10 pr-9 rounded-full text-[13.5px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--z-border-strong)]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="w-6 h-6 rounded-full absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Rounded Contextual Popover Filters */}
          <DirectoryFilterPopover
            label="rank"
            value={rankFilter}
            allValue="ALL"
            options={rankOptions}
            onChange={setRankFilter}
            testId="directory-filter-rank"
          />

          <DirectoryFilterPopover
            label="role"
            value={roleFilter}
            allValue="ALL"
            options={roleOptions}
            onChange={setRoleFilter}
            testId="directory-filter-role"
          />

          <DirectoryFilterPopover
            label="standing"
            value={standingFilter}
            allValue="ALL"
            options={standingOptions}
            onChange={setStandingFilter}
            testId="directory-filter-standing"
          />

          {(hasActiveFilters || query) && (
            <button
              type="button"
              data-testid="directory-clear-filters"
              onClick={() => {
                setQuery('');
                setRankFilter('ALL');
                setRoleFilter('ALL');
                setStandingFilter('ALL');
              }}
              className="h-10 px-3 text-[12.5px] font-medium text-[var(--z-text-muted)] hover:text-[var(--z-text)] transition-colors cursor-pointer whitespace-nowrap"
            >
              clear
            </button>
          )}
        </div>

        {/* Sliding View-Mode Selector */}
        <div className="self-start lg:self-auto shrink-0">
          <SlidingSegmentedCapsule
            ariaLabel="Directory layout mode"
            options={DIRECTORY_VIEW_TABS}
            value={viewMode}
            onChange={setViewMode}
            reducedMotion={reducedMotion}
            testIdPrefix="directory-view"
          />
        </div>
      </section>

      {/* Layer 3: Compact Collectible Member Grid (4–5 per row on wide desktop) or List */}
      <section>
        {filteredMembers.length === 0 ? (
          <div
            data-testid="directory-empty-state"
            className="z-capsule rounded-[32px] px-6 py-16 text-center space-y-3"
          >
            <p className="text-[19px] font-semibold tracking-[-0.025em] text-[var(--z-text)]">
              {emptyCopy.heading}
            </p>
            <p className="text-[14px] text-[var(--z-text-muted)]">{emptyCopy.subtext}</p>
            {(hasActiveFilters || query) && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setRankFilter('ALL');
                    setRoleFilter('ALL');
                    setStandingFilter('ALL');
                  }}
                  className="z-capsule z-capsule-interactive h-9 px-4 rounded-full text-[13px] font-medium text-[var(--z-text)] cursor-pointer"
                >
                  reset filters
                </button>
              </div>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div
            data-testid="directory-grid"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4"
          >
            {filteredMembers.map((member) => {
              const cosmetics = resolveMemberPublicCosmetics({
                member,
                currentMemberId: currentMember.id,
                currentEquipped,
              });
              return (
                <MemberIdentityCard
                  key={member.id}
                  member={member}
                  cosmetics={cosmetics}
                  theme={theme}
                  isCurrentMember={member.id === currentMember.id}
                  isNewMember={isNewDirectoryMember(member)}
                  isExpandedTarget={expandedMemberId === member.id}
                  reducedMotion={reducedMotion}
                  registerOrigin={registerOrigin}
                  onSelect={handleOpenMember}
                />
              );
            })}
          </div>
        ) : (
          <div data-testid="directory-list" className="space-y-2">
            {filteredMembers.map((member) => {
              const cosmetics = resolveMemberPublicCosmetics({
                member,
                currentMemberId: currentMember.id,
                currentEquipped,
              });
              return (
                <DirectoryListRow
                  key={member.id}
                  member={member}
                  cosmetics={cosmetics}
                  theme={theme}
                  isCurrentMember={member.id === currentMember.id}
                  isNewMember={isNewDirectoryMember(member)}
                  isExpandedTarget={expandedMemberId === member.id}
                  registerOrigin={registerOrigin}
                  onSelect={handleOpenMember}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Continuous Shared-Layout Collectible Profile Transformation */}
      <MemberExpandedProfile
        member={expandedMember}
        cosmetics={expandedCosmetics}
        atmosphere={expandedAtmosphere}
        theme={theme}
        isCurrentMember={expandedMember?.id === currentMember.id}
        isNewMember={expandedMember ? isNewDirectoryMember(expandedMember) : false}
        overallRankingPosition={
          expandedMember ? rankingsMap.get(expandedMember.id)?.overallPosition ?? null : null
        }
        rankLadderPosition={
          expandedMember ? rankingsMap.get(expandedMember.id)?.rankLadderPosition ?? null : null
        }
        origin={expansionOrigin}
        getLiveOrigin={getLiveOrigin}
        reducedMotion={reducedMotion}
        onCloseComplete={() => {
          setExpandedMemberId(null);
          setExpandedAtmosphere(null);
          setExpansionOrigin(null);
        }}
      />
    </div>
  );
}
