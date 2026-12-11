import { useEffect, useState } from 'react';
import { ArrowRight, Check, Clock, Lock, X } from 'lucide-react';
import type { MemberRecord } from '../../types/zenyth';
import {
  evaluateRedemption,
  formatCosmeticCategoryLabel,
  type CosmeticCatalogItem,
  type OwnedCosmeticRecord,
} from '../../lib/economy-logic';
import { CosmeticIdentityPreview } from '../economy/CosmeticIdentityPreview';
import { AnimatedTokenNumber } from '../economy/AnimatedTokenNumber';
import { ZenythTokenIcon } from '../navigation/NavIcons';
import { OriginModalSurface } from '../ui/OriginModalSurface';

interface ShopPreviewSheetProps {
  item: CosmeticCatalogItem | null;
  member: MemberRecord;
  ownedRecords: OwnedCosmeticRecord[];
  equippedFrame: string | null;
  equippedBackground: string | null;
  equippedEffect: string | null;
  reducedMotion: boolean;
  onRedeem: (itemId: string) => { ok: boolean; message: string };
  onEquip: (itemId: string) => { ok: boolean; message: string };
  onOpenInventory: (itemId?: string) => void;
  onClose: () => void;
}

export function ShopPreviewSheet({
  item,
  member,
  ownedRecords,
  equippedFrame,
  equippedBackground,
  equippedEffect,
  reducedMotion,
  onRedeem,
  onEquip,
  onOpenInventory,
  onClose,
}: ShopPreviewSheetProps) {
  const [confirming, setConfirming] = useState(false);
  const [justRedeemed, setJustRedeemed] = useState(false);
  const [justEquipped, setJustEquipped] = useState(false);

  useEffect(() => {
    setConfirming(false);
    setJustRedeemed(false);
    setJustEquipped(false);
  }, [item?.id]);

  const currentBalance = member.tokenBalance ?? 0;
  const evaluation = item
    ? evaluateRedemption({
        item,
        currentBalance,
        ownedRecords,
        memberRank: member.combatRank,
      })
    : null;

  const isOwned = item ? ownedRecords.some((r) => r.itemId === item.id && !r.expired) : false;
  const isEquipped = item
    ? (item.category === 'frames' && equippedFrame === item.value) ||
      (item.category === 'titles' && (member.selectedTitle ?? '') === item.value) ||
      (item.category === 'themes' && equippedBackground === item.value) ||
      (item.category === 'effects' && equippedEffect === item.value)
    : false;

  // Compose live temporary preview WITHOUT modifying saved member appearance
  const previewFrame = item && item.category === 'frames' ? item.value : equippedFrame;
  const previewTitle =
    item && item.category === 'titles' ? item.value : member.selectedTitle ?? '';
  const previewTheme = item && item.category === 'themes' ? item.value : equippedBackground;
  const previewEffect = item && item.category === 'effects' ? item.value : equippedEffect;

  const personalityLine = justRedeemed
    ? 'all yours.'
    : isOwned
      ? 'u already have this btw.'
      : evaluation?.message ?? '';

  const handleConfirmRedemption = () => {
    if (!item) return;
    const res = onRedeem(item.id);
    if (res.ok) {
      setJustRedeemed(true);
      setConfirming(false);
    }
  };

  const handleEquipNow = () => {
    if (!item) return;
    const res = onEquip(item.id);
    if (res.ok) {
      setJustEquipped(true);
    }
  };

  return (
    <OriginModalSurface
      open={Boolean(item)}
      onClose={onClose}
      reducedMotion={reducedMotion}
      zIndexClass="z-[80]"
      backdropClassName="bg-black/55 backdrop-blur-md"
      surfaceClassName="z-overview-surface z-overview-apple-type w-full max-w-[580px] max-h-[90vh] overflow-y-auto rounded-[34px] p-6 sm:p-7 space-y-6"
      testId="shop-preview-sheet"
      ariaLabelledBy="shop-preview-title"
    >
      {item && evaluation && (
        <>
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
              <span>{formatCosmeticCategoryLabel(item.category)}</span>
              <span aria-hidden="true">·</span>
              <span>{item.durationLabel ? `${item.durationLabel} duration` : 'permanent'}</span>
              {item.isDemoCosmetic && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>demo cosmetic</span>
                </>
              )}
            </div>
            <h2
              id="shop-preview-title"
              data-testid="shop-preview-name"
              className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.032em] text-[var(--z-text)] leading-tight"
            >
              {item.name}
            </h2>
            <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
              {item.summary}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close cosmetic preview"
            data-testid="shop-preview-close"
            onClick={onClose}
            className="z-capsule z-capsule-interactive w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Live Discord Identity Preview (Does NOT mutate saved appearance) */}
        <div data-shared-id="cosmetic-item" className="rounded-[28px]">
          <CosmeticIdentityPreview
            member={member}
            frameValue={previewFrame}
            titleValue={previewTitle}
            themeValue={previewTheme}
            effectValue={previewEffect}
            isPreviewing={!isEquipped}
            previewNote={
              isEquipped
                ? 'currently equipped on your profile'
                : 'live preview · your saved appearance is unchanged'
            }
            compact
          />
        </div>

        {/* Contextual Personality + Price / Balance Summary */}
        <div
          className="rounded-[24px] p-4 sm:p-5 space-y-3"
          style={{ backgroundColor: 'var(--z-capsule-well)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              data-testid="shop-preview-personality"
              className="text-[13.5px] font-medium text-[var(--z-text)]"
            >
              {personalityLine}
            </p>
            {item.durationLabel && (
              <span className="inline-flex items-center gap-1 text-[12px] text-[var(--z-text-muted)]">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>active for {item.durationLabel}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[var(--z-border)] text-[12.5px]">
            <div>
              <p className="text-[var(--z-text-muted)]">price</p>
              <p className="font-mono-tabular font-semibold text-[var(--z-text)] mt-0.5 inline-flex items-center gap-1">
                <ZenythTokenIcon className="w-3 h-3 opacity-80" />
                <span>{item.price.toLocaleString()} zt</span>
              </p>
            </div>

            <div>
              <p className="text-[var(--z-text-muted)]">current balance</p>
              <p
                data-testid="shop-preview-current-balance"
                className="font-mono-tabular font-semibold text-[var(--z-text)] mt-0.5"
              >
                <AnimatedTokenNumber
                  value={currentBalance}
                  reducedMotion={reducedMotion}
                  suffix=" zt"
                />
              </p>
            </div>

            <div>
              <p className="text-[var(--z-text-muted)]">
                {isOwned ? 'status' : 'after redemption'}
              </p>
              <p
                data-testid="shop-preview-remaining-balance"
                className={`font-mono-tabular font-semibold mt-0.5 ${
                  !isOwned && evaluation.remainingBalance < 0
                    ? 'text-[var(--z-text-muted)]'
                    : 'text-[var(--z-text)]'
                }`}
              >
                {isOwned
                  ? 'owned'
                  : evaluation.remainingBalance < 0
                    ? `${evaluation.remainingBalance.toLocaleString()} zt`
                    : `${evaluation.remainingBalance.toLocaleString()} zt`}
              </p>
            </div>
          </div>
        </div>

        {/* Explicit Redemption Confirmation or Post-Redemption Equip Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {isOwned ? (
            <>
              <button
                type="button"
                data-testid="shop-open-inventory-btn"
                onClick={() => {
                  const targetId = item.id;
                  onOpenInventory(targetId);
                  onClose();
                }}
                className="z-capsule z-capsule-interactive h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--z-text)] cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>open inventory</span>
                <ArrowRight className="w-4 h-4 text-[var(--z-text-muted)]" aria-hidden="true" />
              </button>

              {isEquipped || justEquipped ? (
                <span
                  data-testid="shop-preview-equipped-badge"
                  className="z-capsule h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--z-text-secondary)]"
                >
                  <Check className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                  <span>equipped</span>
                </span>
              ) : (
                <button
                  type="button"
                  data-testid="shop-equip-now-btn"
                  onClick={handleEquipNow}
                  className="h-11 px-6 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                  style={{
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                    boxShadow:
                      '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                  }}
                >
                  <span>equip now</span>
                </button>
              )}
            </>
          ) : !evaluation.ok ? (
            <>
              <span className="text-[12.5px] text-[var(--z-text-muted)] inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {evaluation.code === 'insufficient-balance'
                    ? `need ${(item.price - currentBalance).toLocaleString()} more zt`
                    : evaluation.message}
                </span>
              </span>

              <button
                type="button"
                onClick={onClose}
                className="z-capsule z-capsule-interactive h-11 px-5 rounded-full text-[13.5px] font-medium text-[var(--z-text)] cursor-pointer"
              >
                close preview
              </button>
            </>
          ) : !confirming ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="z-capsule z-capsule-interactive h-11 px-5 rounded-full text-[13.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer"
              >
                just looking
              </button>

              <button
                type="button"
                data-testid="shop-start-redeem-btn"
                onClick={() => setConfirming(true)}
                className="h-11 px-6 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                  boxShadow:
                    '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                }}
              >
                <span>redeem for {item.price.toLocaleString()} zt</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="z-capsule z-capsule-interactive h-11 px-5 rounded-full text-[13.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer"
              >
                cancel
              </button>

              <button
                type="button"
                data-testid="shop-confirm-redeem-btn"
                onClick={handleConfirmRedemption}
                className="h-11 px-6 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                  boxShadow:
                    '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                }}
              >
                <Check className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                <span>confirm redemption · {item.price.toLocaleString()} zt</span>
              </button>
            </>
          )}
        </div>
        </>
      )}
    </OriginModalSurface>
  );
}
