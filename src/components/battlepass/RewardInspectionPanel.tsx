import { Check, Lock, Sparkles } from 'lucide-react';
import { ZenythTokenIcon } from '../navigation/NavIcons';
import { LadderAvatar } from '../ladder/LadderAvatar';
import {
  formatRewardKindLabel,
  type BattlePassRewardItem,
  type BattlePassTileState,
} from '../../lib/battle-pass-logic';
import type { MemberRecord } from '../../types/zenyth';

interface RewardInspectionPanelProps {
  reward: BattlePassRewardItem;
  tileState: BattlePassTileState;
  currentMember: MemberRecord;
  currentTier: number;
  ownedCosmetics: string[];
  equippedFrame: string | null;
  equippedBackground: string | null;
  equippedEffect: string | null;
  onClaim: (tier: number, track: 'free' | 'premium') => void;
  onEquip: (reward: BattlePassRewardItem) => void;
}

function RewardPreviewStage({
  reward,
  currentMember,
}: {
  reward: BattlePassRewardItem;
  currentMember: MemberRecord;
}) {
  if (reward.kind === 'zt') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-2">
        <span
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{
            backgroundColor: 'var(--z-dock-active-bg)',
            color: 'var(--z-dock-active-fg)',
            boxShadow: '0 12px 26px -12px rgba(0, 0, 0, 0.45)',
          }}
        >
          <ZenythTokenIcon className="w-7 h-7" />
        </span>
        <div className="text-center">
          <p className="font-mono-tabular text-[26px] font-semibold tracking-[-0.03em] text-[var(--z-text)] leading-none">
            +{(reward.ztAmount ?? 0).toLocaleString()} zt
          </p>
          <p className="text-[12px] text-[var(--z-text-muted)] mt-1.5">
            zenyth tokens · internal currency
          </p>
        </div>
      </div>
    );
  }

  if (reward.kind === 'title') {
    return (
      <div className="flex flex-col items-center justify-center gap-2.5 py-2 text-center">
        <LadderAvatar
          name={currentMember.displayName}
          avatarUrl={currentMember.avatarUrl}
          avatarZoom={currentMember.avatarZoom}
          size="md"
        />
        <div>
          <p className="text-[16px] font-semibold text-[var(--z-text)] leading-tight">
            {currentMember.displayName}
          </p>
          <p className="mt-1 text-[13px] font-medium text-[var(--z-text-secondary)] tracking-[-0.01em]">
            “{reward.cosmeticValue ?? reward.name}”
          </p>
        </div>
      </div>
    );
  }

  if (reward.kind === 'frame') {
    const isIvory = reward.previewAccent === 'ivory';
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-2">
        <div
          className="p-1.5 rounded-full"
          style={{
            border: isIvory
              ? '2px solid var(--z-dock-active-bg)'
              : '2px solid var(--z-border-strong)',
            boxShadow: isIvory
              ? '0 0 0 4px var(--z-capsule-well)'
              : 'inset 0 0 0 1px var(--z-border)',
          }}
        >
          <LadderAvatar
            name={currentMember.displayName}
            avatarUrl={currentMember.avatarUrl}
            avatarZoom={currentMember.avatarZoom}
            size="lg"
          />
        </div>
        <p className="text-[12px] text-[var(--z-text-muted)]">avatar frame preview</p>
      </div>
    );
  }

  if (reward.kind === 'background') {
    const gradientByAccent =
      reward.previewAccent === 'ivory'
        ? 'linear-gradient(135deg, rgba(237,234,226,0.22) 0%, rgba(160,156,148,0.08) 100%)'
        : reward.previewAccent === 'fog'
          ? 'linear-gradient(135deg, rgba(168,176,188,0.20) 0%, rgba(44,47,54,0.12) 100%)'
          : 'linear-gradient(135deg, rgba(38,38,44,0.75) 0%, rgba(18,18,22,0.92) 100%)';

    return (
      <div className="w-full max-w-[220px] space-y-2">
        <div
          className="h-24 w-full rounded-[20px] border border-[var(--z-border)] flex items-end p-3.5"
          style={{ background: gradientByAccent }}
        >
          <span className="text-[12px] font-medium text-[var(--z-text)]">
            {currentMember.displayName}
          </span>
        </div>
        <p className="text-[11.5px] text-center text-[var(--z-text-muted)]">
          profile backdrop preview
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-2">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center border border-[var(--z-border-strong)]"
        style={{
          background:
            'radial-gradient(circle at 30% 30%, rgba(237,234,226,0.22), transparent 70%)',
        }}
      >
        <Sparkles className="w-6 h-6 text-[var(--z-text)]" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <p className="text-[12px] text-[var(--z-text-muted)]">member card sheen preview</p>
    </div>
  );
}

export function RewardInspectionPanel({
  reward,
  tileState,
  currentMember,
  currentTier,
  ownedCosmetics,
  equippedFrame,
  equippedBackground,
  equippedEffect,
  onClaim,
  onEquip,
}: RewardInspectionPanelProps) {
  const isOwned =
    tileState === 'claimed' ||
    (reward.cosmeticValue ? ownedCosmetics.includes(reward.cosmeticValue) : false);

  const isEquipped =
    reward.kind === 'title'
      ? currentMember.selectedTitle === reward.cosmeticValue
      : reward.kind === 'frame'
        ? equippedFrame === reward.cosmeticValue
        : reward.kind === 'background'
          ? equippedBackground === reward.cosmeticValue
          : reward.kind === 'effect'
            ? equippedEffect === reward.cosmeticValue
            : false;

  const canEquip = isOwned && reward.kind !== 'zt' && Boolean(reward.cosmeticValue);

  const statusText =
    tileState === 'ready'
      ? 'unlocked · ready to claim'
      : tileState === 'claimed'
        ? isEquipped
          ? 'owned · equipped'
          : 'claimed'
        : tileState === 'premium-preview'
          ? 'premium cosmetic preview · pass purchase opens with backend'
          : `locked · reach tier ${reward.tier} (currently tier ${currentTier})`;

  return (
    <section
      aria-label="Selected reward inspection"
      data-testid="bp-inspection-panel"
      className="z-overview-surface rounded-[32px] p-6 sm:p-7 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-center"
    >
      {/* Tactile Visual Preview Well */}
      <div
        className="rounded-[24px] p-5 min-h-[168px] flex items-center justify-center"
        style={{ backgroundColor: 'var(--z-capsule-well)' }}
      >
        <RewardPreviewStage reward={reward} currentMember={currentMember} />
      </div>

      {/* Reward Details & Action */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
            <span className="font-mono-tabular font-medium text-[var(--z-text-secondary)]">
              tier {reward.tier}
            </span>
            <span aria-hidden="true">·</span>
            <span>{reward.track === 'free' ? 'free track' : 'premium track (cosmetic only)'}</span>
            <span aria-hidden="true">·</span>
            <span>{formatRewardKindLabel(reward.kind)}</span>
          </div>

          <h2
            data-testid="bp-inspect-title"
            className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] text-[var(--z-text)] leading-tight"
          >
            {reward.name}
          </h2>

          <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed max-w-xl">
            {reward.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--z-border)]">
          <div className="text-[12.5px] text-[var(--z-text-muted)]">
            <span data-testid="bp-inspect-status">{statusText}</span>
          </div>

          <div className="flex items-center gap-2.5">
            {tileState === 'ready' && (
              <button
                type="button"
                data-testid="bp-claim-reward-btn"
                onClick={() => onClaim(reward.tier, reward.track)}
                className="h-11 px-6 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                  boxShadow:
                    '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                }}
              >
                <span>claim reward</span>
              </button>
            )}

            {canEquip && !isEquipped && (
              <button
                type="button"
                data-testid="bp-equip-cosmetic-btn"
                onClick={() => onEquip(reward)}
                className="h-11 px-6 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.97]"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                  boxShadow:
                    '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                }}
              >
                <span>equip {reward.kind}</span>
              </button>
            )}

            {canEquip && isEquipped && (
              <span
                data-testid="bp-equipped-badge"
                className="z-capsule h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--z-text-secondary)]"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>equipped</span>
              </span>
            )}

            {tileState === 'claimed' && reward.kind === 'zt' && (
              <span
                data-testid="bp-claimed-zt-label"
                className="z-capsule h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--z-text-secondary)]"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                <span>credited to wallet</span>
              </span>
            )}

            {tileState === 'locked' && (
              <span className="z-capsule h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-[12.5px] text-[var(--z-text-muted)]">
                <Lock className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
                <span>reach tier {reward.tier}</span>
              </span>
            )}

            {tileState === 'premium-preview' && (
              <span className="z-capsule h-10 px-4 rounded-full inline-flex items-center gap-1.5 text-[12.5px] text-[var(--z-text-muted)]">
                <Lock className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
                <span>cosmetic preview</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
