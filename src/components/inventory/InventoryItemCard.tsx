import { Check, Clock, Eye } from 'lucide-react';
import {
  formatCosmeticCategoryLabel,
  formatEconomyDate,
  type CosmeticCatalogItem,
  type OwnedCosmeticRecord,
} from '../../lib/economy-logic';
import { CosmeticSwatch } from '../economy/CosmeticSwatch';

interface InventoryItemCardProps {
  item: CosmeticCatalogItem;
  record: OwnedCosmeticRecord;
  equipped: boolean;
  selected: boolean;
  memberName: string;
  memberAvatarUrl?: string;
  memberAvatarZoom?: boolean;
  onSelect: (item: CosmeticCatalogItem) => void;
}

export function InventoryItemCard({
  item,
  record,
  equipped,
  selected,
  memberName,
  memberAvatarUrl,
  memberAvatarZoom,
  onSelect,
}: InventoryItemCardProps) {
  const isExpired = Boolean(record.expired);

  return (
    <button
      type="button"
      data-testid={`inventory-item-${item.id}`}
      data-flip-id={item.id}
      data-equipped={equipped ? 'true' : 'false'}
      data-selected={selected ? 'true' : 'false'}
      onClick={() => onSelect(item)}
      aria-pressed={selected}
      className={`z-capsule z-capsule-interactive rounded-[28px] p-4 text-left flex flex-col gap-3.5 cursor-pointer ${
        isExpired ? 'opacity-65' : ''
      }`}
      style={
        selected
          ? {
              boxShadow: '0 0 0 1.5px var(--z-dock-active-bg), var(--z-shadow-sm)',
            }
          : equipped
            ? {
                boxShadow: '0 0 0 1px var(--z-border-strong), var(--z-shadow-sm)',
              }
            : undefined
      }
    >
      {/* Clean Visual Swatch */}
      <CosmeticSwatch
        item={item}
        memberName={memberName}
        memberAvatarUrl={memberAvatarUrl}
        memberAvatarZoom={memberAvatarZoom}
      />

      {/* Minimal Owned Details */}
      <div className="px-1 space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--z-text-muted)]">
            <span>{formatCosmeticCategoryLabel(item.category)}</span>
            <span className="truncate">
              {item.durationLabel ? item.durationLabel : 'permanent'}
            </span>
          </div>

          <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--z-text)] mt-0.5 leading-snug">
            {item.name}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--z-border)]">
          {isExpired ? (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--z-text-muted)]">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>expired</span>
            </span>
          ) : equipped ? (
            <span
              data-testid={`inventory-equipped-marker-${item.id}`}
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--z-text)]"
            >
              <span
                className="w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                }}
              >
                <Check className="w-2.5 h-2.5" strokeWidth={2.75} aria-hidden="true" />
              </span>
              <span>equipped</span>
            </span>
          ) : selected ? (
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--z-text)]">
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>previewing</span>
            </span>
          ) : (
            <span className="text-[12px] text-[var(--z-text-muted)]">
              {record.source.toLowerCase()} · {formatEconomyDate(record.acquiredAt)}
            </span>
          )}

          <span className="text-[12px] text-[var(--z-text-muted)] whitespace-nowrap">
            {selected ? 'selected' : equipped ? 'manage' : 'preview'}
          </span>
        </div>
      </div>
    </button>
  );
}
