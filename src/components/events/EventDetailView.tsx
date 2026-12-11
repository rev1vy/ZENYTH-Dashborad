import { ArrowLeft, Calendar, Check, Hash, ShieldCheck, Trophy, Users } from 'lucide-react';
import type { MemberRecord, ZenythEvent } from '../../types/zenyth';
import {
  computeCapacityPercent,
  getDefaultEventRules,
  getEventCategoryLabel,
  getEventPersonalityCopy,
  getEventStatusLabel,
  resolveEventParticipant,
} from '../../lib/events-logic';
import { LadderAvatar } from '../ladder/LadderAvatar';
import { TournamentBracketView } from './TournamentBracketView';

interface EventDetailViewProps {
  event: ZenythEvent;
  members: readonly MemberRecord[];
  currentMemberName: string;
  onBack: () => void;
  onRegister: (eventId: string) => void;
  onRequestWithdraw: (event: ZenythEvent) => void;
  onInspectMember: (memberId: string) => void;
}

/**
 * Full-width contextual event detail experience (no permanent cramped side pane).
 * Presents rules, schedule, registration/withdrawal, Discord-avatar participant roster,
 * confirmed prizes where applicable, and the interactive tournament bracket.
 */
export function EventDetailView({
  event,
  members,
  currentMemberName,
  onBack,
  onRegister,
  onRequestWithdraw,
  onInspectMember,
}: EventDetailViewProps) {
  const capacityPct = computeCapacityPercent(event.participantsCount, event.maxParticipants);
  const isFull = event.participantsCount >= event.maxParticipants;
  const canModifyReg = event.status !== 'Completed' && event.status !== 'Unscheduled';
  const rules = getDefaultEventRules(event);

  return (
    <div data-testid="events-detail-view" className="space-y-6 sm:space-y-7">
      {/* Back navigation pill */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          data-testid="events-detail-back-btn"
          onClick={onBack}
          className="inline-flex items-center gap-2 h-10 pl-3 pr-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text)] cursor-pointer select-none"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          <span>all events</span>
        </button>

        <span className="text-[12.5px] font-medium text-[var(--z-text-muted)]">
          {getEventCategoryLabel(event.type)} · {getEventStatusLabel(event.status)}
        </span>
      </div>

      {/* Event Summary Feature Surface */}
      <section
        data-shared-id="event-surface"
        className="z-overview-surface rounded-[34px] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.032em] leading-[1.1] text-[var(--z-text)] text-balance">
              {event.title}
            </h2>
            <p className="text-[15px] text-[var(--z-text-secondary)]">
              {getEventPersonalityCopy(event.type)}
            </p>
            <p className="text-[14px] leading-[1.6] text-[var(--z-text-muted)] pt-1">
              {event.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {canModifyReg && !event.registered && (
              <button
                type="button"
                data-testid="events-detail-register-btn"
                disabled={isFull}
                onClick={() => onRegister(event.id)}
                className="h-11 px-6 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium cursor-pointer select-none whitespace-nowrap transition-transform duration-150 active:scale-[0.97] disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                  boxShadow:
                    '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                }}
              >
                <span>{isFull ? 'slots full' : 'register'}</span>
              </button>
            )}

            {canModifyReg && event.registered && (
              <>
                <span
                  data-testid="events-detail-registered-copy"
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full z-capsule-active text-[13px] font-medium text-[var(--z-text)]"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  <span>now actually show up.</span>
                </span>
                <button
                  type="button"
                  data-testid="events-detail-withdraw-btn"
                  onClick={() => onRequestWithdraw(event)}
                  className="h-11 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
                >
                  withdraw
                </button>
              </>
            )}
          </div>
        </div>

        {/* Schedule, Format, Capacity, Discord/Roblox coordination */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-2">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] shrink-0">
              <Calendar className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[12px] text-[var(--z-text-muted)]">schedule</p>
              <p className="text-[14px] font-medium text-[var(--z-text)] mt-0.5">
                {event.dateLabel}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] shrink-0">
              <Trophy className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[12px] text-[var(--z-text-muted)]">format</p>
              <p className="text-[14px] font-medium text-[var(--z-text)] mt-0.5">
                {event.format}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] shrink-0">
              <Hash className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[12px] text-[var(--z-text-muted)]">lobby &amp; coordination</p>
              <p className="text-[14px] font-medium text-[var(--z-text)] mt-0.5">
                {event.discordChannel ?? '#events-desk'} · {event.robloxLobbyLabel ?? 'roblox private server'}
              </p>
            </div>
          </div>
        </div>

        {/* Capacity Progress */}
        <div className="space-y-2 max-w-lg">
          <div className="flex items-center justify-between text-[12px] text-[var(--z-text-muted)]">
            <span>registered entrants</span>
            <span className="font-mono-tabular text-[var(--z-text-secondary)]">
              {event.participantsCount} / {event.maxParticipants} ({capacityPct}%)
            </span>
          </div>
          <div className="h-2 rounded-full overflow-hidden z-capsule-well">
            <div
              className="h-full rounded-full transition-all duration-500 [transition-timing-function:var(--ease-out-expo)]"
              style={{
                width: `${capacityPct}%`,
                backgroundColor: 'var(--z-text)',
              }}
            />
          </div>
        </div>
      </section>

      {/* Interactive Tournament Bracket or Format Structure */}
      <TournamentBracketView
        event={event}
        members={members}
        currentMemberName={currentMemberName}
        onInspectMember={onInspectMember}
      />

      {/* Rules & Registered Participants */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Rules & Prizes */}
        <section className="lg:col-span-5 z-capsule rounded-[28px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)]">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
              rules &amp; notes.
            </h3>
          </div>

          <ul className="space-y-2.5 text-[13.5px] leading-[1.55] text-[var(--z-text-secondary)]">
            {rules.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5">
                <span className="mt-2 w-1 h-1 rounded-full bg-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>

          {event.confirmedPrizeLabel && (
            <div className="pt-3 border-t border-[var(--z-border)]">
              <p className="text-[12px] text-[var(--z-text-muted)]">confirmed prize allocation</p>
              <p className="font-mono-tabular text-[14px] font-semibold text-[var(--z-text)] mt-0.5">
                {event.confirmedPrizeLabel}
              </p>
            </div>
          )}
        </section>

        {/* Registered Participants with Circular Discord Avatars */}
        <section className="lg:col-span-7 z-capsule rounded-[28px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)]">
                <Users className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="text-[15px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
                entrants ({event.participants.length} listed)
              </h3>
            </div>
            <span className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
              {event.participantsCount}/{event.maxParticipants} total
            </span>
          </div>

          {event.participants.length === 0 ? (
            <p className="text-[13.5px] text-[var(--z-text-muted)]">
              no confirmed entrants yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {event.participants.map((handle) => {
                const person = resolveEventParticipant(handle, members);
                const isSelf =
                  person.displayName.toLowerCase() === currentMemberName.toLowerCase();
                return (
                  <button
                    key={handle}
                    type="button"
                    disabled={!person.memberId}
                    onClick={() => person.memberId && onInspectMember(person.memberId)}
                    className={`inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full text-[13px] font-medium transition-transform duration-150 ${
                      person.memberId ? 'cursor-pointer active:scale-[0.97]' : 'cursor-default'
                    } ${isSelf ? '' : 'z-capsule-well text-[var(--z-text)] hover:opacity-90'}`}
                    style={
                      isSelf
                        ? {
                            backgroundColor: 'var(--z-dock-active-bg)',
                            color: 'var(--z-dock-active-fg)',
                          }
                        : undefined
                    }
                  >
                    <LadderAvatar
                      name={person.displayName}
                      avatarUrl={person.avatarUrl}
                      avatarZoom={person.avatarZoom}
                      size="sm"
                      inverted={isSelf}
                    />
                    <span>{person.displayName}</span>
                    {person.combatRank && (
                      <span className="font-mono-tabular text-[11px] opacity-65">
                        {person.combatRank}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
