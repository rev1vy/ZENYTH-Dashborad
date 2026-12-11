import type { ContextualGreeting } from '../../lib/overview-logic';
import type { MemberRecord } from '../../types/zenyth';
import { getFrameWrapperStyle } from '../economy/CosmeticSwatch';
import { LadderAvatar } from '../ladder/LadderAvatar';

interface GreetingHeaderProps {
  greeting: ContextualGreeting;
  member: MemberRecord;
  equippedFrame: string | null;
  reducedMotion: boolean;
  onOpenProfile: () => void;
}

/**
 * Unboxed, spacious personal greeting with the member's circular Discord
 * portrait (and equipped cosmetic frame) composed directly into the header.
 * Clicking the avatar serves as the continuous shared-element origin into Profile.
 */
export function GreetingHeader({
  greeting,
  member,
  equippedFrame,
  reducedMotion,
  onOpenProfile,
}: GreetingHeaderProps) {
  const hasEquippedFrame = Boolean(equippedFrame);
  const frameStyle = hasEquippedFrame
    ? getFrameWrapperStyle(equippedFrame)
    : {
        padding: '3px',
        border: '1px solid var(--z-border-strong)',
        boxShadow: '0 8px 22px -12px rgba(0, 0, 0, 0.32)',
      };

  return (
    <header className="pt-2 sm:pt-4 pb-1 flex items-center gap-5 sm:gap-6">
      {/* Integrated Personal Portrait Origin -> Profile Shared Transition */}
      <button
        type="button"
        data-testid="overview-greeting-avatar"
        data-shared-id="profile-avatar"
        onClick={onOpenProfile}
        aria-label={`Open ${member.displayName}'s profile`}
        title={`${member.displayName} · open profile`}
        className={`group relative rounded-full shrink-0 cursor-pointer select-none focus-visible:outline-none ${
          reducedMotion
            ? ''
            : 'transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.035] active:scale-[0.965]'
        }`}
        style={frameStyle}
      >
        <div className="w-[66px] h-[66px] sm:w-[74px] sm:h-[74px] rounded-full overflow-hidden">
          <LadderAvatar
            name={member.displayName}
            avatarUrl={member.avatarUrl}
            avatarZoom={member.avatarZoom}
            size="full"
          />
        </div>
      </button>

      {/* Unboxed Contextual Greeting */}
      <div className="min-w-0 max-w-2xl">
        <h1
          data-testid="overview-greeting-headline"
          className="text-[34px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.04] text-[var(--z-text)] text-balance"
        >
          {greeting.headline}
        </h1>
        <p
          data-testid="overview-greeting-subtext"
          className="mt-2 text-[15.5px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)]"
        >
          {greeting.subtext}
        </p>
      </div>
    </header>
  );
}
