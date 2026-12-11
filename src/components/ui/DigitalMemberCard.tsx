import { useState } from 'react';
import { Check, Copy, FlipHorizontal2, ShieldCheck } from 'lucide-react';
import type { MemberRecord } from '../../types/zenyth';
import { Avatar } from './Primitives';
import { RankEmblem } from './RankEmblem';

/**
 * Apple Wallet-inspired Zenyth Digital Member Credential.
 * Monochromatic architectural surface, restrained layered depth, selective crimson
 * accent bar, Zenyth display typography, and interactive credential flip.
 */
export function DigitalMemberCard({
  member,
  compact = false,
  onOpenProfile,
}: {
  member: Omit<MemberRecord, 'internalProvostClearance'>;
  compact?: boolean;
  onOpenProfile?: () => void;
}) {
  const [showBack, setShowBack] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyUid = () => {
    try {
      navigator.clipboard?.writeText(member.uid);
    } catch {
      // Clipboard may be unavailable in restricted frames
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  // Subtle rank-specific card rim & hairline treatment
  const rankAccentLine =
    member.combatRank === 'SSS' || member.combatRank === 'X'
      ? 'from-[#C1121F] via-[#C1121F]/70 to-transparent'
      : member.combatRank === 'SS'
      ? 'from-[#C8B08A]/80 via-[#C8B08A]/30 to-transparent'
      : 'from-[#C1121F]/80 via-[#EDEAE2]/25 to-transparent';

  return (
    <div
      className="relative overflow-hidden rounded-[24px] bg-[#161617] text-[#EDEAE2] border border-[#2C2C2E] shadow-[var(--z-shadow-card)] transition-transform duration-200 ease-out hover:-translate-y-0.5 select-none"
      aria-label={`Zenyth digital member card for ${member.displayName}`}
    >
      {/* Subtle architectural top specular line */}
      <div
        aria-hidden="true"
        className={`h-[2px] w-full bg-gradient-to-r ${rankAccentLine}`}
      />

      {/* Restrained geometric corner watermark (minimal hairline SVG, no text clutter) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        className="pointer-events-none absolute -right-10 -bottom-10 w-44 h-44 opacity-[0.045]"
        fill="none"
      >
        <path d="M90 10L170 90L90 170L10 90L90 10Z" stroke="#EDEAE2" strokeWidth="1.5" />
        <path d="M90 36L144 90L90 144L36 90L90 36Z" stroke="#EDEAE2" strokeWidth="1.2" />
      </svg>

      <div className={compact ? 'p-5' : 'p-6 sm:p-7'}>
        {/* Card Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-[9px] bg-[#222224] border border-[#343438] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 20 20" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
                <path
                  d="M4 5.5H15.5L5 14.5H16"
                  stroke="#EDEAE2"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="15.5" cy="5.5" r="1.5" fill="#C1121F" />
              </svg>
            </span>
            <div>
              <p className="font-display text-xs font-semibold tracking-[0.18em] text-[#EDEAE2]">
                ZENYTH
              </p>
              <p className="text-[11px] text-[#A1A1AA]">Member Credential</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <RankEmblem rank={member.combatRank} size={compact ? 'sm' : 'md'} />
            <button
              type="button"
              onClick={() => setShowBack((prev) => !prev)}
              aria-label={showBack ? 'Show front of member card' : 'Inspect credential details'}
              title={showBack ? 'Show front' : 'Credential details'}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#A1A1AA] hover:text-[#EDEAE2] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Main Identity Body */}
        {!showBack ? (
          <div className={compact ? 'mt-5' : 'mt-7'}>
            <div className="flex items-center gap-4">
              <div
                data-shared-id={compact ? undefined : 'profile-avatar'}
                className="rounded-full shrink-0"
              >
                <Avatar
                  src={member.avatarUrl}
                  name={member.displayName}
                  size={compact ? 'md' : 'lg'}
                  zoom={member.avatarZoom}
                  className="border-[#343438]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    className={`font-display font-semibold tracking-tight text-[#EDEAE2] truncate ${
                      compact ? 'text-xl' : 'text-2xl sm:text-[28px] leading-tight'
                    }`}
                  >
                    {member.displayName}
                  </h2>
                  {member.verified && (
                    <ShieldCheck
                      className="w-4 h-4 text-[#C1121F] shrink-0"
                      aria-label="Verified Zenyth Member"
                    />
                  )}
                </div>
                <p className="text-xs text-[#A1A1AA] mt-0.5 truncate">
                  {member.orgRole}
                  {member.selectedTitle ? ` · ${member.selectedTitle}` : ''}
                </p>
              </div>
            </div>

            {/* Credential Metadata Strip */}
            <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-[11px] text-[#8E8E93]">Zenyth UID</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-mono-tabular text-xs font-medium text-[#EDEAE2]">
                    {member.uid}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUid}
                    aria-label="Copy Zenyth UID"
                    className="text-[#8E8E93] hover:text-[#EDEAE2] transition-colors cursor-pointer p-0.5"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[11px] text-[#8E8E93]">Standing</p>
                <p className="text-xs font-medium text-[#EDEAE2] mt-0.5 tabular-nums">
                  {member.membershipStatus} · #{member.leaderboardPosition}
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <p className="text-[11px] text-[#8E8E93]">Member Since</p>
                <p className="font-mono-tabular text-xs font-medium text-[#EDEAE2] mt-0.5">
                  {member.joinedDate}
                </p>
              </div>
            </div>

            {onOpenProfile && (
              <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between">
                <span className="text-[11px] text-[#8E8E93]">
                  Discord & Roblox linked (Demo)
                </span>
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="text-xs font-medium text-[#EDEAE2] hover:text-[#C1121F] transition-colors cursor-pointer"
                >
                  Open full profile →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className={compact ? 'mt-5 space-y-3' : 'mt-6 space-y-3.5'}>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-[12px] bg-white/[0.04] border border-white/10 p-3">
                <p className="text-[11px] text-[#8E8E93]">Discord Identity</p>
                <p className="font-mono-tabular text-[#EDEAE2] mt-1 truncate">
                  {member.discordHandle}
                </p>
              </div>
              <div className="rounded-[12px] bg-white/[0.04] border border-white/10 p-3">
                <p className="text-[11px] text-[#8E8E93]">Roblox Identity</p>
                <p className="font-mono-tabular text-[#EDEAE2] mt-1 truncate">
                  @{member.robloxHandle}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
              <span className="text-[#8E8E93]">Verification</span>
              <span className="text-[#EDEAE2] font-medium">
                {member.verified ? 'Verified Credential · Demo Fixture' : 'Pending Verification'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8E8E93]">Region</span>
              <span className="text-[#EDEAE2] font-medium">{member.region}</span>
            </div>
            <p className="text-[11px] text-[#8E8E93] pt-1 leading-relaxed">
              Public credential displays only authorized identity fields. Private account credentials are never exposed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
