import { ArrowRight, Calendar, Check, Trophy, Users } from 'lucide-react';
import type { ZenythEvent } from '../../types/zenyth';
import {
  computeCapacityPercent,
  getEventCategoryLabel,
  getEventPersonalityCopy,
  getEventStatusLabel,
} from '../../lib/events-logic';

interface FeaturedEventSurfaceProps {
  event: ZenythEvent;
  onRegister: (eventId: string) => void;
  onRequestWithdraw: (event: ZenythEvent) => void;
  onOpenDetails: (eventId: string) => void;
}

/**
 * Typography-driven Featured Event surface (no decorative image banners).
 * Displays actual schedule, match format, capacity progress bar, registration status,
 * confirmed prizes where applicable, and a single dominant primary CTA.
 */
export function FeaturedEventSurface({
  event,
  onRegister,
  onRequestWithdraw,
  onOpenDetails,
}: FeaturedEventSurfaceProps) {
  const capacityPct = computeCapacityPercent(event.participantsCount, event.maxParticipants);
  const isFull = event.participantsCount >= event.maxParticipants;
  const canRegister = event.status !== 'Completed' && event.status !== 'Unscheduled';

  return (
    <section
      aria-label="Featured event"
      data-testid="events-featured-surface"
      className="z-overview-surface rounded-[34px] p-6 sm:p-8 space-y-6"
    >
      {/* Top quiet metadata strip (unboxed text, zero pill clutter) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-medium text-[var(--z-text-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[var(--z-text-secondary)]">featured</span>
          <span aria-hidden="true">·</span>
          <span>{getEventCategoryLabel(event.type)}</span>
          <span aria-hidden="true">·</span>
          <span>{getEventStatusLabel(event.status)}</span>
        </div>

        {event.registered && (
          <span
            data-testid="events-featured-registered-status"
            className="inline-flex items-center gap-1.5 text-[var(--z-text)]"
          >
            <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
            <span>registered · now actually show up.</span>
          </span>
        )}
      </div>

      {/* Main typographic lockup */}
      <div className="space-y-2 max-w-2xl">
        <h2 className="text-[26px] sm:text-[32px] font-semibold tracking-[-0.032em] leading-[1.12] text-[var(--z-text)] text-balance">
          {event.title}
        </h2>
        <p className="text-[15px] text-[var(--z-text-secondary)]">
          {getEventPersonalityCopy(event.type)}
        </p>
      </div>

      {/* Schedule, Format, Confirmed Prize (only if provided) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-1">
        <div className="flex items-start gap-3">
          <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] shrink-0">
            <Calendar className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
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
          <div className="min-w-0">
            <p className="text-[12px] text-[var(--z-text-muted)]">format</p>
            <p className="text-[14px] font-medium text-[var(--z-text)] mt-0.5">
              {event.format}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)] shrink-0">
            <Users className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[12px] text-[var(--z-text-muted)]">
              {event.confirmedPrizeLabel ? 'confirmed prize' : 'capacity'}
            </p>
            <p className="font-mono-tabular text-[14px] font-medium text-[var(--z-text)] mt-0.5">
              {event.confirmedPrizeLabel ??
                `${event.participantsCount} / ${event.maxParticipants} entrants`}
            </p>
          </div>
        </div>
      </div>

      {/* Rounded Registration Capacity Progress Bar + Actions */}
      <div className="pt-2 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex-1 max-w-md space-y-2">
          <div className="flex items-center justify-between text-[12px] text-[var(--z-text-muted)]">
            <span>registration slots</span>
            <span className="font-mono-tabular text-[var(--z-text-secondary)]">
              {event.participantsCount} / {event.maxParticipants} ({capacityPct}%)
            </span>
          </div>
          <div
            className="h-2 rounded-full overflow-hidden z-capsule-well"
            role="progressbar"
            aria-valuenow={event.participantsCount}
            aria-valuemin={0}
            aria-valuemax={event.maxParticipants}
            aria-label="Event registration capacity"
          >
            <div
              className="h-full rounded-full transition-all duration-500 [transition-timing-function:var(--ease-out-expo)]"
              style={{
                width: `${capacityPct}%`,
                backgroundColor: 'var(--z-text)',
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canRegister && !event.registered && (
            <button
              type="button"
              data-testid="events-featured-register-btn"
              disabled={isFull}
              onClick={() => onRegister(event.id)}
              className="h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium cursor-pointer select-none whitespace-nowrap transition-transform duration-150 active:scale-[0.97] disabled:opacity-45 disabled:cursor-not-allowed"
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

          {canRegister && event.registered && (
            <button
              type="button"
              data-testid="events-featured-withdraw-btn"
              onClick={() => onRequestWithdraw(event)}
              className="h-11 px-4 rounded-full z-capsule z-capsule-interactive text-[13px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
            >
              withdraw
            </button>
          )}

          <button
            type="button"
            data-testid="events-featured-details-btn"
            onClick={() => onOpenDetails(event.id)}
            className={`h-11 px-5 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium cursor-pointer select-none whitespace-nowrap transition-transform duration-150 active:scale-[0.97] ${
              event.registered || !canRegister ? '' : 'z-capsule z-capsule-interactive text-[var(--z-text)]'
            }`}
            style={
              event.registered || !canRegister
                ? {
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                    boxShadow:
                      '0 10px 24px -10px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
                  }
                : undefined
            }
          >
            <span>{event.bracket ? 'open bracket & details' : 'view details'}</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
