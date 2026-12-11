import { Check, Clock, Lock } from 'lucide-react';
import { ZenythTokenIcon } from '../navigation/NavIcons';
import {
  formatCosmeticCategoryLabel,
  meetsRankRequirement,
  type CosmeticCatalogItem,
} from '../../lib/economy-logic';
import type { CombatRank } from '../../types/zenyth';
import { CosmeticSwatch } from '../economy/CosmeticSwatch';

interface ShopItemCardProps {
  item: CosmeticCatalogItem;
  owned: boolean;
  equipped: boolean;
  memberName: string;
  memberAvatarUrl?: string;
  memberAvatarZoom?: boolean;
  memberRank: CombatRank;
  tokenBalance: number;
  onSelect: (item: CosmeticCatalogItem) => void;
}

export function ShopItemCard({
  item,
  owned,
  equipped,
  memberName,
  memberAvatarUrl,
  memberAvatarZoom,
  memberRank,
  tokenBalance,
  onSelect,
}: ShopItemCardProps) {
  const rankEligible = meetsRankRequirement(memberRank, item.requiredRank);
  const canAfford = tokenBalance >= item.price;

  return (
    <button
      type="button"
      data-testid={`shop-item-${item.id}`}
      data-flip-id={item.id}
      onClick={() => onSelect(item)}
      className="z-capsule z-capsule-interactive rounded-[28px] p-4 text-left flex flex-col gap-3.5 cursor-pointer"
    >
      {/* Actual Cosmetic Visual Swatch */}
      <CosmeticSwatch
        item={item}
        memberName={memberName}
        memberAvatarUrl={memberAvatarUrl}
        memberAvatarZoom={memberAvatarZoom}
      />

      {/* Minimal Item Details */}
      <div className="px-1 space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--z-text-muted)]">
            <span>{formatCosmeticCategoryLabel(item.category)}</span>
            {item.durationLabel && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span>{item.durationLabel}</span>
              </span>
            )}
            {item.requiredRank && !item.durationLabel && (
              <span className="inline-flex items-center gap-1">
                {!rankEligible && <Lock className="w-3 h-3" aria-hidden="true" />}
                <span>rank {item.requiredRank}+</span>
              </span>
            )}
          </div>

          <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--z-text)] mt-0.5 leading-snug">
            {item.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--z-border)]">
          {owned ? (
            <span
              data-testid={`shop-item-owned-${item.id}`}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--z-text-secondary)]"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>{equipped ? 'equipped' : 'owned'}</span>
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 font-mono-tabular text-[13.5px] font-semibold ${
                canAfford && rankEligible
                  ? 'text-[var(--z-text)]'
                  : 'text-[var(--z-text-muted)]'
              }`}
            >
              <ZenythTokenIcon className="w-3.5 h-3.5 opacity-80" />
              <span>{item.price.toLocaleString()} zt</span>
            </span>
          )}

          <span className="text-[12px] text-[var(--z-text-muted)]">preview</span>
        </div>
      </div>
    </button>
  );
}
