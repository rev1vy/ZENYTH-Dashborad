import type { ReactNode } from 'react';
import type { MemberRecord } from '../../types/zenyth';
import { LadderAvatar } from '../ladder/LadderAvatar';
import { CircularRankMark } from '../combat/CircularRankMark';
import {
  getEffectOverlayStyle,
  getFrameWrapperStyle,
  getThemeBackgroundStyle,
} from './CosmeticSwatch';

interface CosmeticIdentityPreviewProps {
  member: MemberRecord;
  frameValue?: string | null;
  titleValue?: string | null;
  themeValue?: string | null;
  effectValue?: string | null;
  /** Distinguishes live temporary preview from saved equipped appearance */
  isPreviewing?: boolean;
  previewNote?: string;
  compact?: boolean;
  elevatedSurface?: boolean;
  footer?: ReactNode;
}

/**
 * Shared Discord-integrated Zenyth identity preview surface.
 * Uses the member's real Discord avatar, display name, verified combat rank, and membership standing.
 * Cosmetics strictly affect Zenyth website presentation and never spoof rank or staff roles.
 */
export function CosmeticIdentityPreview({
  member,
  frameValue,
  titleValue,
  themeValue,
  effectValue,
  isPreviewing = false,
  previewNote,
  compact = false,
  elevatedSurface = false,
  footer,
}: CosmeticIdentityPreviewProps) {
  const themeStyle = getThemeBackgroundStyle(themeValue);
  const effectStyle = getEffectOverlayStyle(effectValue);
  const frameStyle = getFrameWrapperStyle(frameValue);

  const displayedTitle = titleValue ?? member.selectedTitle ?? '';

  return (
    <div
      data-testid="cosmetic-identity-preview"
      className={`relative overflow-hidden transition-all duration-300 ${
        elevatedSurface
          ? 'z-overview-surface rounded-[34px] p-6 sm:p-7'
          : `rounded-[30px] border border-[var(--z-border)] ${compact ? 'p-5' : 'p-6 sm:p-7'}`
      }`}
      style={{
        ...(elevatedSurface ? {} : { backgroundColor: 'var(--z-surface)' }),
        ...themeStyle,
      }}
    >
      {/* Subtle Cosmetic Surface Effect Overlay */}
      {effectStyle && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
            elevatedSurface ? 'rounded-[34px]' : 'rounded-[30px]'
          }`}
          style={effectStyle}
        />
      )}

      <div className="relative z-10 space-y-4">
        {/* Top Context Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--z-text-muted)]">
          <span>
            {isPreviewing
              ? previewNote ?? 'live preview · not yet saved'
              : 'current zenyth appearance'}
          </span>
          <span className="font-mono-tabular">
            level {member.memberLevel ?? 1} · {member.membershipStatus.toLowerCase()}
          </span>
        </div>

        {/* Main Discord Identity Lockup */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <div
            data-testid="identity-preview-frame"
            className="self-start rounded-full transition-all duration-300 shrink-0"
            style={frameStyle}
          >
            <LadderAvatar
              name={member.displayName}
              avatarUrl={member.avatarUrl}
              avatarZoom={member.avatarZoom}
              size={compact ? 'lg' : 'xl'}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] text-[var(--z-text)] leading-none">
                {member.displayName}
              </h2>
              <CircularRankMark rank={member.combatRank} size="sm" />
            </div>

            <p
              data-testid="identity-preview-title"
              className="text-[14.5px] font-medium text-[var(--z-text-secondary)] truncate"
            >
              {displayedTitle ? `“${displayedTitle.toLowerCase()}”` : 'no profile title equipped'}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--z-text-muted)] pt-0.5">
              <span>{member.orgRole.toLowerCase()}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">@{member.discordHandle}</span>
              <span aria-hidden="true">·</span>
              <span>rank {member.combatRank}</span>
            </div>
          </div>
        </div>

        {/* Honest Platform Boundary Note */}
        <p className="text-[11.5px] text-[var(--z-text-muted)] pt-2 border-t border-[var(--z-border)]">
          cosmetics customize your appearance on zenyth only — they do not alter your discord profile or competitive standing.
        </p>

        {footer && (
          <div className="pt-3 border-t border-[var(--z-border)]">{footer}</div>
        )}
      </div>
    </div>
  );
}
