import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { useSharedTransition } from '../context/SharedTransitionContext';
import { useFlipList } from '../hooks/useMotionPrimitives';
import {
  filterShopCatalog,
  SHOP_CATEGORY_TABS,
  type CosmeticCatalogItem,
  type ShopCategoryFilter,
} from '../lib/economy-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { ZenythTokenIcon } from '../components/navigation/NavIcons';
import { AnimatedTokenNumber } from '../components/economy/AnimatedTokenNumber';
import { ShopItemCard } from '../components/shop/ShopItemCard';
import { ShopPreviewSheet } from '../components/shop/ShopPreviewSheet';

export function ShopPage() {
  const {
    currentMember,
    cosmeticCatalog,
    ownedCosmeticRecords,
    equippedFrame,
    equippedBackground,
    equippedEffect,
    reducedMotion,
    redeemShopCosmetic,
    equipInventoryCosmetic,
  } = usePlatform();
  const { startSharedTransition } = useSharedTransition();

  const [category, setCategory] = useState<ShopCategoryFilter>('all');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const ownedIdSet = useMemo(
    () => new Set(ownedCosmeticRecords.filter((r) => !r.expired).map((r) => r.itemId)),
    [ownedCosmeticRecords]
  );

  const tabOptions = useMemo(
    () =>
      SHOP_CATEGORY_TABS.map((t) => ({
        key: t.key,
        label: t.label,
        count:
          t.key === 'all'
            ? cosmeticCatalog.length
            : cosmeticCatalog.filter((c) => c.category === t.key).length,
      })),
    [cosmeticCatalog]
  );

  const visibleItems = useMemo(
    () => filterShopCatalog(cosmeticCatalog, category),
    [cosmeticCatalog, category]
  );

  const flipSignature = useMemo(
    () => visibleItems.map((item) => item.id).join('|'),
    [visibleItems]
  );
  useFlipList(gridRef, flipSignature, reducedMotion);

  const selectedItem: CosmeticCatalogItem | null = useMemo(
    () => (selectedItemId ? cosmeticCatalog.find((c) => c.id === selectedItemId) ?? null : null),
    [cosmeticCatalog, selectedItemId]
  );

  const tokenBalance = currentMember.tokenBalance ?? 0;

  return (
    <div
      data-testid="shop-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="shop-page-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            financially questionable decisions.
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            at least it's not real money.
          </p>
        </div>

        {/* Interactive ZT Balance Capsule linking directly to Wallet with shared continuity */}
        <button
          type="button"
          data-testid="shop-balance-pill"
          data-shared-id="economy-balance-zt"
          onClick={() =>
            startSharedTransition({
              toRoute: 'vault',
              keys: ['economy-balance-zt'],
            })
          }
          aria-label={`Zenyth Token balance: ${tokenBalance.toLocaleString()} ZT. Open Wallet`}
          className="z-capsule z-capsule-interactive self-start sm:self-end h-11 px-4 rounded-full inline-flex items-center gap-2.5 text-[13.5px] font-medium text-[var(--z-text)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span
            className="w-6 h-6 rounded-full inline-flex items-center justify-center"
            style={{ backgroundColor: 'var(--z-capsule-well)' }}
          >
            <ZenythTokenIcon className="w-3.5 h-3.5 text-[var(--z-text)]" />
          </span>
          <AnimatedTokenNumber
            value={tokenBalance}
            reducedMotion={reducedMotion}
            className="font-mono-tabular"
            suffix=" zt"
          />
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" aria-hidden="true" />
        </button>
      </header>

      {/* Layer 2: Sliding Segmented Category Capsule */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SlidingSegmentedCapsule
          ariaLabel="Shop cosmetic categories"
          options={tabOptions}
          value={category}
          onChange={setCategory}
          reducedMotion={reducedMotion}
          testIdPrefix="shop"
        />

        <button
          type="button"
          onClick={() =>
            startSharedTransition({
              toRoute: 'inventory',
              keys: ['cosmetic-item'],
            })
          }
          className="text-[13px] font-medium text-[var(--z-text-muted)] hover:text-[var(--z-text)] transition-colors cursor-pointer whitespace-nowrap"
        >
          view owned ({ownedIdSet.size})
        </button>
      </div>

      {/* Layer 3: Spacious Minimal Cosmetic Catalog */}
      <section>
        {visibleItems.length === 0 ? (
          <div
            data-testid="shop-empty-state"
            className="z-capsule rounded-[30px] px-6 py-14 text-center space-y-2"
          >
            <p className="text-[16px] font-semibold text-[var(--z-text)]">
              rev hasn't stocked the shelves yet.
            </p>
            <p className="text-[13.5px] text-[var(--z-text-muted)]">
              check back once new seasonal cosmetics are added.
            </p>
          </div>
        ) : (
          <div
            ref={gridRef}
            data-testid="shop-catalog-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {visibleItems.map((item) => {
              const isOwned = ownedIdSet.has(item.id);
              const isEquipped =
                (item.category === 'frames' && equippedFrame === item.value) ||
                (item.category === 'titles' &&
                  (currentMember.selectedTitle ?? '') === item.value) ||
                (item.category === 'themes' && equippedBackground === item.value) ||
                (item.category === 'effects' && equippedEffect === item.value);

              return (
                <ShopItemCard
                  key={item.id}
                  item={item}
                  owned={isOwned}
                  equipped={isEquipped}
                  memberName={currentMember.displayName}
                  memberAvatarUrl={currentMember.avatarUrl}
                  memberAvatarZoom={currentMember.avatarZoom}
                  memberRank={currentMember.combatRank}
                  tokenBalance={tokenBalance}
                  onSelect={(c) => setSelectedItemId(c.id)}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Transparent Frontend Demo & Economy Policy Note */}
      <p className="text-[12.5px] text-[var(--z-text-muted)] px-1 leading-relaxed">
        demonstration cosmetic catalog · all items are purely cosmetic previews redeemed with earnable zenyth tokens. prices and ownership records become server-authoritative when connected to the economy backend.
      </p>

      {/* Dedicated Preview & Redemption Portal Sheet */}
      <ShopPreviewSheet
        item={selectedItem}
        member={currentMember}
        ownedRecords={ownedCosmeticRecords}
        equippedFrame={equippedFrame}
        equippedBackground={equippedBackground}
        equippedEffect={equippedEffect}
        reducedMotion={reducedMotion}
        onRedeem={redeemShopCosmetic}
        onEquip={equipInventoryCosmetic}
        onOpenInventory={(itemId) =>
          startSharedTransition({
            toRoute: 'inventory',
            keys: ['cosmetic-item'],
            payload: itemId ? { cosmeticId: itemId } : undefined,
          })
        }
        onClose={() => setSelectedItemId(null)}
      />
    </div>
  );
}
