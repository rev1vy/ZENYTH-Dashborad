import type { CosmeticCatalogItem } from '../../lib/economy-logic';
import { LadderAvatar } from '../ladder/LadderAvatar';

interface CosmeticSwatchProps {
  item: CosmeticCatalogItem;
  memberName: string;
  memberAvatarUrl?: string;
  memberAvatarZoom?: boolean;
  compact?: boolean;
}

export function getFrameWrapperStyle(styleKey?: string | null): React.CSSProperties {
  switch (styleKey) {
    case 'obsidian-halo':
    case 'frame-obsidian-halo':
      return {
        padding: '4px',
        border: '1.5px solid var(--z-dock-active-bg)',
        boxShadow: '0 0 0 3px var(--z-capsule-well), 0 8px 20px -10px rgba(0, 0, 0, 0.5)',
      };
    case 'porcelain-arc':
    case 'frame-porcelain-arc':
      return {
        padding: '4px',
        border: '2px solid var(--z-dock-active-bg)',
        boxShadow: 'inset 0 0 0 2px var(--z-surface), 0 10px 24px -12px rgba(0, 0, 0, 0.42)',
      };
    case 'apex-caliper':
    case 'frame-apex-caliper':
      return {
        padding: '5px',
        border: '2px dashed var(--z-dock-active-bg)',
        boxShadow: '0 0 0 2px var(--z-border-strong)',
      };
    case 'monolith-veil':
    case 'frame-monolith-veil':
      return {
        padding: '4px',
        border: '2px solid var(--z-border-strong)',
        boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.08)',
      };
    case 'solstice-rim':
    case 'frame-solstice-rim':
      return {
        padding: '5px',
        border: '2.5px solid var(--z-dock-active-bg)',
        boxShadow: '0 0 0 4px var(--z-border), 0 14px 28px -12px rgba(0, 0, 0, 0.5)',
      };
    default:
      return {
        padding: '2px',
        border: '1px solid transparent',
      };
  }
}

export function getThemeBackgroundStyle(styleKey?: string | null): React.CSSProperties {
  switch (styleKey) {
    case 'brushed-graphite':
    case 'theme-brushed-graphite':
      return {
        backgroundImage:
          'linear-gradient(135deg, rgba(128,132,140,0.16) 0%, rgba(28,30,36,0.12) 52%, rgba(237,234,226,0.08) 100%)',
      };
    case 'warm-alabaster':
    case 'theme-warm-alabaster':
      return {
        backgroundImage:
          'radial-gradient(circle at 18% 20%, rgba(237,234,226,0.22), transparent 62%), linear-gradient(145deg, rgba(237,234,226,0.14) 0%, rgba(164,158,148,0.06) 100%)',
      };
    case 'midnight-horizon':
    case 'theme-midnight-horizon':
      return {
        backgroundImage:
          'linear-gradient(180deg, rgba(16,17,21,0.34) 0%, rgba(44,47,56,0.16) 60%, rgba(237,234,226,0.1) 100%)',
      };
    default:
      return {};
  }
}

export function getEffectOverlayStyle(styleKey?: string | null): React.CSSProperties | null {
  switch (styleKey) {
    case 'soft-refraction':
    case 'effect-soft-refraction':
      return {
        backgroundImage:
          'linear-gradient(118deg, transparent 22%, rgba(237,234,226,0.13) 48%, rgba(237,234,226,0.04) 55%, transparent 72%)',
      };
    case 'matte-grain':
    case 'effect-matte-grain':
      return {
        backgroundImage:
          'radial-gradient(rgba(237,234,226,0.14) 0.75px, transparent 0.75px)',
        backgroundSize: '8px 8px',
        opacity: 0.45,
      };
    case 'rim-luminance':
    case 'effect-rim-luminance':
      return {
        boxShadow: 'inset 0 1.5px 0 rgba(237,234,226,0.55), inset 0 14px 28px -18px rgba(237,234,226,0.25)',
      };
    default:
      return null;
  }
}

export function CosmeticSwatch({
  item,
  memberName,
  memberAvatarUrl,
  memberAvatarZoom,
  compact = false,
}: CosmeticSwatchProps) {
  const heightClass = compact ? 'h-[104px]' : 'h-[126px]';

  if (item.category === 'frames') {
    return (
      <div
        className={`${heightClass} w-full rounded-[20px] flex items-center justify-center relative overflow-hidden`}
        style={{ backgroundColor: 'var(--z-capsule-well)' }}
      >
        <div
          className="rounded-full transition-all duration-300"
          style={getFrameWrapperStyle(item.styleKey)}
        >
          <LadderAvatar
            name={memberName}
            avatarUrl={memberAvatarUrl}
            avatarZoom={memberAvatarZoom}
            size={compact ? 'md' : 'lg'}
          />
        </div>
      </div>
    );
  }

  if (item.category === 'titles') {
    return (
      <div
        className={`${heightClass} w-full rounded-[20px] px-4 flex flex-col items-center justify-center text-center gap-1`}
        style={{ backgroundColor: 'var(--z-capsule-well)' }}
      >
        <span className="text-[12px] text-[var(--z-text-muted)]">{memberName}</span>
        <span className="text-[15.5px] font-semibold tracking-[-0.02em] text-[var(--z-text)] leading-snug">
          “{item.value}”
        </span>
      </div>
    );
  }

  if (item.category === 'themes') {
    return (
      <div
        className={`${heightClass} w-full rounded-[20px] p-3.5 flex items-end justify-between border border-[var(--z-border)] relative overflow-hidden`}
        style={{
          backgroundColor: 'var(--z-capsule-well)',
          ...getThemeBackgroundStyle(item.styleKey),
        }}
      >
        <div className="flex items-center gap-2">
          <LadderAvatar
            name={memberName}
            avatarUrl={memberAvatarUrl}
            avatarZoom={memberAvatarZoom}
            size="sm"
          />
          <span className="text-[12px] font-medium text-[var(--z-text)]">{memberName}</span>
        </div>
        <span className="text-[11px] text-[var(--z-text-muted)]">theme</span>
      </div>
    );
  }

  const effectStyle = getEffectOverlayStyle(item.styleKey);
  return (
    <div
      className={`${heightClass} w-full rounded-[20px] p-3.5 flex items-center justify-center border border-[var(--z-border)] relative overflow-hidden`}
      style={{ backgroundColor: 'var(--z-capsule-well)' }}
    >
      {effectStyle && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[20px]"
          style={effectStyle}
        />
      )}
      <div className="relative z-10 flex items-center gap-2.5">
        <LadderAvatar
          name={memberName}
          avatarUrl={memberAvatarUrl}
          avatarZoom={memberAvatarZoom}
          size="sm"
        />
        <div className="text-left">
          <p className="text-[12.5px] font-semibold text-[var(--z-text)] leading-none">
            {memberName}
          </p>
          <p className="text-[11px] text-[var(--z-text-muted)] mt-1">{item.name}</p>
        </div>
      </div>
    </div>
  );
}
