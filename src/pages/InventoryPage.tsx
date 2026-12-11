import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useSharedTransition } from '../context/SharedTransitionContext';
import { useFlipList } from '../hooks/useMotionPrimitives';
import {
  SHOP_CATEGORY_TABS,
  type CosmeticCatalogItem,
  type OwnedCosmeticRecord,
  type ShopCategoryFilter,
} from '../lib/economy-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { InventoryPreviewHero } from '../components/inventory/InventoryPreviewHero';
import { InventoryItemCard } from '../components/inventory/InventoryItemCard';

interface OwnedCatalogEntry {
  item: CosmeticCatalogItem;
  record: OwnedCosmeticRecord;
}

export function InventoryPage() {
  const {
    currentMember,
    cosmeticCatalog,
    ownedCosmeticRecords,
    equippedFrame,
    equippedBackground,
    equippedEffect,
    reducedMotion,
    equipInventoryCosmetic,
    unequipCosmeticSlot,
    resetCosmeticAppearance,
  } = usePlatform();
  const { startSharedTransition, consumeSharedPayload } = useSharedTransition();

  const [category, setCategory] = useState<ShopCategoryFilter>('all');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(() => {
    return consumeSharedPayload('inventory')?.cosmeticId ?? null;
  });
  const gridRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const incomingId = consumeSharedPayload('inventory')?.cosmeticId;
    if (incomingId) {
      setSelectedItemId(incomingId);
    }
  }, [consumeSharedPayload]);

  const ownedEntries = useMemo<OwnedCatalogEntry[]>(() => {
    const byId = new Map(cosmeticCatalog.map((item) => [item.id, item]));
    const list: OwnedCatalogEntry[] = [];
    for (const record of ownedCosmeticRecords) {
      const item = byId.get(record.itemId);
      if (item) {
        list.push({ item, record });
      }
    }
    return list;
  }, [cosmeticCatalog, ownedCosmeticRecords]);

  const tabOptions = useMemo(
    () =>
      SHOP_CATEGORY_TABS.map((t) => ({
        key: t.key,
        label: t.label,
        count:
          t.key === 'all'
            ? ownedEntries.length
            : ownedEntries.filter((entry) => entry.item.category === t.key).length,
      })),
    [ownedEntries]
  );

  const visibleEntries = useMemo(() => {
    if (category === 'all') return ownedEntries;
    return ownedEntries.filter((entry) => entry.item.category === category);
  }, [ownedEntries, category]);

  const flipSignature = useMemo(
    () => visibleEntries.map((entry) => entry.item.id).join('|'),
    [visibleEntries]
  );
  useFlipList(gridRef, flipSignature, reducedMotion);

  const equippedTitle = currentMember.selectedTitle ?? '';

  const isItemEquipped = (item: CosmeticCatalogItem): boolean => {
    if (item.category === 'frames') return equippedFrame === item.value;
    if (item.category === 'titles') return equippedTitle === item.value;
    if (item.category === 'themes') return equippedBackground === item.value;
    if (item.category === 'effects') return equippedEffect === item.value;
    return false;
  };

  const equippedCount = useMemo(
    () => ownedEntries.filter((e) => !e.record.expired && isItemEquipped(e.item)).length,
    [ownedEntries, equippedFrame, equippedTitle, equippedBackground, equippedEffect]
  );

  const hasAnyEquipped = Boolean(
    equippedFrame || equippedTitle || equippedBackground || equippedEffect
  );

  const selectedEntry = useMemo(
    () =>
      selectedItemId
        ? ownedEntries.find((entry) => entry.item.id === selectedItemId) ?? null
        : null,
    [ownedEntries, selectedItemId]
  );

  const handleEquip = (itemId: string) => {
    const res = equipInventoryCosmetic(itemId);
    if (res.ok) {
      setSelectedItemId(null);
    }
  };

  const handleUnequipSlot = (slot: CosmeticCatalogItem['category']) => {
    unequipCosmeticSlot(slot);
    setSelectedItemId(null);
  };

  const handleRestoreDefaults = () => {
    resetCosmeticAppearance();
    setSelectedItemId(null);
  };

  const openShopConnected = () =>
    startSharedTransition({
      toRoute: 'shop',
      keys: ['cosmetic-item'],
    });

  return (
    <div
      data-testid="inventory-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="inventory-page-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            look what u got.
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            at least those tokens went somewhere.
          </p>
        </div>

        <button
          type="button"
          data-testid="inventory-open-shop-btn"
          onClick={openShopConnected}
          className="z-capsule z-capsule-interactive self-start sm:self-end h-11 px-4 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--z-text)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>open shop</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" aria-hidden="true" />
        </button>
      </header>

      {/* Layer 2: Prominent Live Profile Preview Surface (Shared Anchor from Shop) */}
      <div data-shared-id="cosmetic-item">
        <InventoryPreviewHero
          member={currentMember}
          equippedFrame={equippedFrame}
          equippedTitle={equippedTitle}
          equippedBackground={equippedBackground}
          equippedEffect={equippedEffect}
          selectedItem={selectedEntry?.item ?? null}
          selectedRecord={selectedEntry?.record ?? null}
          isSelectedEquipped={selectedEntry ? isItemEquipped(selectedEntry.item) : false}
          hasAnyEquipped={hasAnyEquipped}
          catalog={cosmeticCatalog}
          onEquip={handleEquip}
          onUnequipSlot={handleUnequipSlot}
          onCancelPreview={() => setSelectedItemId(null)}
          onRestoreDefaults={handleRestoreDefaults}
        />
      </div>

      {/* Layer 3: Sliding Segmented Category Capsule */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SlidingSegmentedCapsule
          ariaLabel="Owned cosmetic categories"
          options={tabOptions}
          value={category}
          onChange={setCategory}
          reducedMotion={reducedMotion}
          testIdPrefix="inventory"
        />

        <span className="text-[13px] text-[var(--z-text-muted)] font-mono-tabular whitespace-nowrap">
          {ownedEntries.length} owned · {equippedCount} equipped
        </span>
      </div>

      {/* Layer 4: Owned Cosmetic Collection */}
      <section>
        {ownedEntries.length === 0 ? (
          <div
            data-testid="inventory-empty-state"
            className="z-capsule rounded-[30px] px-6 py-14 text-center space-y-4"
          >
            <div className="space-y-1.5">
              <p className="text-[18px] font-semibold text-[var(--z-text)]">
                nothing here yet.
              </p>
              <p className="text-[14px] text-[var(--z-text-muted)]">
                alr we can change that.
              </p>
            </div>
            <button
              type="button"
              onClick={openShopConnected}
              className="h-10 px-5 rounded-full inline-flex items-center gap-1.5 text-[13.5px] font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
              }}
            >
              <span>open shop</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : visibleEntries.length === 0 ? (
          <div
            data-testid="inventory-category-empty"
            className="z-capsule rounded-[30px] px-6 py-12 text-center space-y-4"
          >
            <div className="space-y-1.5">
              <p className="text-[16px] font-semibold text-[var(--z-text)]">
                no {category} owned yet.
              </p>
              <p className="text-[13.5px] text-[var(--z-text-muted)]">
                alr we can change that.
              </p>
            </div>
            <button
              type="button"
              onClick={openShopConnected}
              className="h-10 px-5 rounded-full inline-flex items-center gap-1.5 text-[13.5px] font-semibold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
              }}
            >
              <span>browse in shop</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div
            ref={gridRef}
            data-testid="inventory-collection-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {visibleEntries.map(({ item, record }) => (
              <InventoryItemCard
                key={item.id}
                item={item}
                record={record}
                equipped={!record.expired && isItemEquipped(item)}
                selected={selectedItemId === item.id}
                memberName={currentMember.displayName}
                memberAvatarUrl={currentMember.avatarUrl}
                memberAvatarZoom={currentMember.avatarZoom}
                onSelect={(clicked) =>
                  setSelectedItemId((prev) => (prev === clicked.id ? null : clicked.id))
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
