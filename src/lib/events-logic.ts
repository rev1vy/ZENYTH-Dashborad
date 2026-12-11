import type { MemberRecord, TournamentMatch, ZenythEvent } from '../types/zenyth';

export type EventsFilterTab = 'all' | 'upcoming' | 'ongoing' | 'completed';

export const EVENTS_FILTER_TABS: readonly { key: EventsFilterTab; label: string }[] = [
  { key: 'all', label: 'all' },
  { key: 'upcoming', label: 'upcoming' },
  { key: 'ongoing', label: 'ongoing' },
  { key: 'completed', label: 'completed' },
];

export function getEventPersonalityCopy(type: ZenythEvent['type']): string {
  switch (type) {
    case 'Monthly Championship':
      return 'friendships may not survive the brackets.';
    case 'Weekly Trial':
      return "let's see if all that training did anything.";
    case 'Clan War':
      return 'alr boys, lock in.';
    default:
      return 'attendance strongly suggested.';
  }
}

export function getEventCategoryLabel(type: ZenythEvent['type']): string {
  switch (type) {
    case 'Monthly Championship':
      return 'monthly championship';
    case 'Weekly Trial':
      return 'weekly trial';
    case 'Clan War':
      return 'clan war';
    default:
      return 'briefing';
  }
}

export function getEventStatusLabel(status: ZenythEvent['status']): string {
  switch (status) {
    case 'Registration Open':
      return 'registration open';
    case 'Upcoming':
      return 'upcoming';
    case 'Ongoing':
      return 'live now';
    case 'Completed':
      return 'completed';
    case 'Unscheduled':
      return 'unscheduled';
  }
}

export function filterEventsByTab(
  events: readonly ZenythEvent[],
  tab: EventsFilterTab
): ZenythEvent[] {
  switch (tab) {
    case 'all':
      return [...events];
    case 'upcoming':
      return events.filter(
        (e) => e.status === 'Upcoming' || e.status === 'Registration Open'
      );
    case 'ongoing':
      return events.filter((e) => e.status === 'Ongoing');
    case 'completed':
      return events.filter((e) => e.status === 'Completed');
  }
}

export function getFeaturedEvent(events: readonly ZenythEvent[]): ZenythEvent | null {
  return (
    events.find((e) => e.featuredBanner && e.status !== 'Completed') ??
    events.find((e) => e.status === 'Ongoing' || e.status === 'Registration Open') ??
    events[0] ??
    null
  );
}

export function computeCapacityPercent(participantsCount: number, maxParticipants: number): number {
  if (maxParticipants <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((participantsCount / maxParticipants) * 100)));
}

export function resolveEventParticipant(
  handleOrName: string,
  members: readonly MemberRecord[]
): {
  displayName: string;
  memberId?: string;
  avatarUrl?: string;
  avatarZoom?: boolean;
  combatRank?: string;
} {
  const cleanName = handleOrName.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const match = members.find(
    (m) =>
      m.displayName.toLowerCase() === cleanName.toLowerCase() ||
      m.discordHandle.toLowerCase() === cleanName.toLowerCase()
  );
  if (match) {
    return {
      displayName: match.displayName,
      memberId: match.id,
      avatarUrl: match.avatarUrl,
      avatarZoom: match.avatarZoom,
      combatRank: match.combatRank,
    };
  }
  return {
    displayName: cleanName || handleOrName,
  };
}

export function doesBracketMatchIncludeMember(
  match: TournamentMatch,
  memberDisplayName: string
): boolean {
  const target = memberDisplayName.trim().toLowerCase();
  if (!target) return false;
  const cleanA = match.slotA.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase();
  const cleanB = match.slotB.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase();
  return cleanA === target || cleanB === target;
}

export function getEventFormatKind(event: ZenythEvent): 'single-elim' | 'swiss' | 'relay' | 'other' {
  if (event.bracket && event.bracket.length > 0) return 'single-elim';
  const f = event.format.toLowerCase();
  if (f.includes('swiss')) return 'swiss';
  if (f.includes('relay') || f.includes('5v5')) return 'relay';
  return 'other';
}

export function getDefaultEventRules(event: ZenythEvent): string[] {
  if (event.rules && event.rules.length > 0) return event.rules;
  const kind = getEventFormatKind(event);
  if (kind === 'single-elim') {
    return [
      `${event.format} bracket progression verified by event marshals.`,
      'Check-in opens in Discord 15 minutes before round one lock.',
      'Disconnected bouts pause up to 5 minutes before referee determination.',
    ];
  }
  if (kind === 'swiss') {
    return [
      `${event.format} — all entrants play each round regardless of early losses.`,
      'Pairings match competitors with identical records each round.',
      'Final standing counts toward competitive match records once verified.',
    ];
  }
  if (kind === 'relay') {
    return [
      `${event.format} — teams submit active five-member order prior to lock.`,
      'Each winner stays on stage until eliminated or roster completion.',
      'Final roster lock and opponent confirmation sync through Discord.',
    ];
  }
  return ['Official rules and schedules synchronize from Zenyth event organizers.'];
}
