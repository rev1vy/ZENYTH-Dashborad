import { Check, RotateCcw, X } from 'lucide-react';
import type { MemberRecord } from '../../types/zenyth';
import {
  formatCosmeticCategoryLabel,
  formatEconomyDate,
  type CosmeticCatalogItem,
  type CosmeticCategory,
  type OwnedCosmeticRecord,
} from '../../lib/economy-logic';
import { CosmeticIdentityPreview } from '../economy/CosmeticIdentityPreview';

interface InventoryPreviewHeroProps {
  member: MemberRecord;
  equippedFrame: string | null;
  equippedTitle: string;
  equippedBackground: string | null;
  equippedEffect: string | null;
  selectedItem: CosmeticCatalogItem | null;
  selectedRecord: OwnedCosmeticRecord | null;
  isSelectedEquipped: boolean;
  hasAnyEquipped: boolean;
  catalog: CosmeticCatalogItem[];
  onEquip: (itemId: string) => void;
  onUnequipSlot: (slot: CosmeticCategory) => void;
  onCancelPreview: () => void;
  onRestoreDefaults: () => void;
}

export function InventoryPreviewHero({
  member,
  equippedFrame,
  equippedTitle,
  equippedBackground,
  equippedEffect,
  selectedItem,
  selectedRecord,
  isSelectedEquipped,
  hasAnyEquipped,
  catalog,
  onEquip,
  onUnequipSlot,
  onCancelPreview,
  onRestoreDefaults,
}: InventoryPreviewHeroProps) {
  const isPreviewingUnsaved = Boolean(selectedItem && !isSelectedEquipped);
  const isSelectedExpired = Boolean(selectedRecord?.expired);

  const previewFrame =
    selectedItem?.category === 'frames' ? selectedItem.value : equippedFrame;
  const previewTitle =
    selectedItem?.category === 'titles' ? selectedItem.value : equippedTitle;
  const previewTheme =
    selectedItem?.category === 'themes' ? selectedItem.value : equippedBackground;
  const previewEffect =
    selectedItem?.category === 'effects' ? selectedItem.value : equippedEffect;

  const findName = (value: string | null | undefined, category: CosmeticCategory) => {
    if (!value) return 'default';
    return (
      catalog.find((c) => c.category === category && c.value === value)?.name ??
      value.toLowerCase()
    );
  };

  const actionFooter = (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {selectedItem && selectedRecord ? (
        <>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
              <span>{formatCosmeticCategoryLabel(selectedItem.category)}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedRecord.source.toLowerCase()}</span>
              <span aria-hidden="true">·</span>
              <span>{formatEconomyDate(selectedRecord.acquiredAt)}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedItem.durationLabel ?? 'permanent'}</span>
            </div>
            <p className="text-[15px] font-semibold text-[var(--z-text)] leading-snug">
              {selectedItem.name}
              <span className="font-normal text-[var(--z-text-secondary)]">
                {' '}
                — {selectedItem.summary.toLowerCase()}
              </span>
            </p>
            {isSelectedExpired && (
              <p className="text-[12.5px] text-[var(--z-text-muted)]">
                it was nice while it lasted.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isSelectedExpired ? (
              <button
                type="button"
                onClick={onCancelPreview}
                className="z-capsule z-capsule-interactive h-10 px-4 rounded-full text-[13px] font-medium text-[var(--z-text)] cursor-pointer whitespace-nowrap"
              >
                close preview
              </button>
            ) : isSelectedEquipped ? (
              <>
                <button
                  type="button"
                  data-testid="inventory-unequip-btn"
                  onClick={() => onUnequipSlot(selectedItem.category)}
                  className="z-capsule z-capsule-interactive h-10 px-4 rounded-full text-[13px] font-medium text-[var(--z-text)] cursor-pointer whitespace-nowrap"
                >
                  unequip
                </button>
                <button
                  type="button"
                  onClick={onCancelPreview}
                  aria-label="Clear selected item"
                  className="w-10 h-10 rounded-full z-capsule z-capsule-interactive inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  data-testid="inventory-cancel-preview-btn"
                  onClick={onCancelPreview}
                  className="z-capsule z-capsule-interactive h-10 px-4 rounded-full text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer whitespace-nowrap"
                >
                  cancel preview
                </button>
                <button
                  type="button"
                  data-testid="inventory-equip-btn"
                  onClick={() => onEquip(selectedItem.id)}
                  className="h-10 px-5 rounded-full inline-flex items-center gap-1.5 text-[13.5px] font-semibold cursor-pointer whitespace-nowrap transition-transform duration-150 active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                  }}
                >
                  <Check className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                  <span>equip</span>
                </button>
              </>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Quiet Unboxed Equipped Slot Summary */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[var(--z-text-muted)]">
            <span>
              frame{' '}
              <strong className="font-medium text-[var(--z-text-secondary)]">
                {findName(equippedFrame, 'frames')}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              title{' '}
              <strong className="font-medium text-[var(--z-text-secondary)]">
                {findName(equippedTitle || null, 'titles')}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              theme{' '}
              <strong className="font-medium text-[var(--z-text-secondary)]">
                {findName(equippedBackground, 'themes')}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              effect{' '}
              <strong className="font-medium text-[var(--z-text-secondary)]">
                {findName(equippedEffect, 'effects')}
              </strong>
            </span>
          </div>

          {hasAnyEquipped && (
            <button
              type="button"
              data-testid="inventory-restore-defaults-btn"
              onClick={onRestoreDefaults}
              className="z-capsule z-capsule-interactive self-start sm:self-auto h-9 px-3.5 rounded-full inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>restore defaults</span>
            </button>
          )}
        </>
      )}
    </div>
  );

  return (
    <section data-testid="inventory-preview-hero">
      <CosmeticIdentityPreview
        member={member}
        frameValue={previewFrame}
        titleValue={previewTitle}
        themeValue={previewTheme}
        effectValue={previewEffect}
        isPreviewing={isPreviewingUnsaved}
        previewNote={
          selectedItem
            ? `previewing ${selectedItem.name} · not yet equipped`
            : undefined
        }
        elevatedSurface
        footer={actionFooter}
      />
    </section>
  );
}
