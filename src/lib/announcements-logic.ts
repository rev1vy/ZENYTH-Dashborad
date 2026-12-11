import type { AnnouncementItem, MemberRecord } from '../types/zenyth';

export type AnnouncementFilterKey = 'all' | 'general' | 'competitive' | 'academy';

export interface AnnouncementFilterOption {
  key: AnnouncementFilterKey;
  label: string;
}

export const ANNOUNCEMENT_FILTERS: readonly AnnouncementFilterOption[] = [
  { key: 'all', label: 'all' },
  { key: 'general', label: 'general' },
  { key: 'competitive', label: 'competitive' },
  { key: 'academy', label: 'academy' },
] as const;

export function getDisplayCategoryLabel(category: AnnouncementItem['category']): string {
  switch (category) {
    case 'Governance':
      return 'general';
    case 'Community':
      return 'general';
    case 'Competitive':
      return 'competitive';
    case 'Academy':
      return 'academy';
  }
}

export function matchesAnnouncementFilter(
  category: AnnouncementItem['category'],
  filter: AnnouncementFilterKey
): boolean {
  if (filter === 'all') return true;
  if (filter === 'general') return category === 'Governance' || category === 'Community';
  if (filter === 'competitive') return category === 'Competitive';
  if (filter === 'academy') return category === 'Academy';
  return true;
}

/**
 * Filters announcements by tab while keeping pinned notices first and
 * preserving reverse chronological order within each group.
 */
export function filterAnnouncementsByTab(
  announcements: readonly AnnouncementItem[],
  filter: AnnouncementFilterKey
): AnnouncementItem[] {
  return announcements
    .filter((item) => matchesAnnouncementFilter(item.category, filter))
    .slice()
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.publishedAt.localeCompare(a.publishedAt);
    });
}

const SHORT_MONTHS = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
] as const;

/**
 * Formats an ISO date string like "2025-12-08" into concise lowercase copy like "dec 8".
 */
export function formatAnnouncementDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate.toLowerCase();
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = SHORT_MONTHS[monthIdx];
  if (!month || !Number.isFinite(day)) return isoDate.toLowerCase();
  return `${month} ${day}`;
}

export interface ResolvedAnnouncementAuthor {
  displayName: string;
  roleSuffix?: string;
  avatarUrl?: string;
  initials: string;
}

/**
 * Resolves author presentation strictly from existing announcement metadata
 * and matched member records — never fabricates avatars or Discord accounts.
 */
export function resolveAnnouncementAuthor(
  announcement: AnnouncementItem,
  members: readonly MemberRecord[]
): ResolvedAnnouncementAuthor {
  const rawAuthor = (announcement.authorDisplayName ?? announcement.author).trim();
  const parts = rawAuthor.split('·').map((p) => p.trim());
  const baseName = parts[0] || rawAuthor;
  const roleSuffix = parts.length > 1 ? parts.slice(1).join(' · ') : undefined;

  let avatarUrl = announcement.authorAvatarUrl;
  if (!avatarUrl) {
    const normalized = baseName.toLowerCase();
    const matched = members.find(
      (m) =>
        m.displayName.toLowerCase() === normalized ||
        m.discordHandle.toLowerCase() === normalized
    );
    if (matched?.avatarUrl) {
      avatarUrl = matched.avatarUrl;
    }
  }

  const words = baseName.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : baseName.slice(0, 2).toUpperCase() || 'ZN';

  return {
    displayName: baseName,
    roleSuffix,
    avatarUrl,
    initials,
  };
}

export function isSafeHttpUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeDiscordMessageUrl(url: string | undefined): url is string {
  if (!isSafeHttpUrl(url)) return false;
  try {
    const parsed = new URL(url);
    const allowedHosts = new Set([
      'discord.com',
      'www.discord.com',
      'canary.discord.com',
      'ptb.discord.com',
      'discordapp.com',
    ]);
    return (
      parsed.protocol === 'https:' &&
      allowedHosts.has(parsed.hostname.toLowerCase()) &&
      parsed.pathname.startsWith('/channels/')
    );
  } catch {
    return false;
  }
}

export interface AnnouncementStatusCopyInput {
  totalCount: number;
  filteredCount: number;
  unreadCount: number;
  loading?: boolean;
  error?: string | null;
}

export function getAnnouncementStatusCopy(input: AnnouncementStatusCopyInput): {
  listEmptyCopy: string | null;
  allReadWhisper: string | null;
} {
  if (input.loading) {
    return { listEmptyCopy: 'hold on.', allReadWhisper: null };
  }
  if (input.error) {
    return { listEmptyCopy: "alr that's on us.", allReadWhisper: null };
  }
  if (input.totalCount === 0) {
    return { listEmptyCopy: 'surprisingly, nothing happened.', allReadWhisper: null };
  }
  if (input.filteredCount === 0) {
    return { listEmptyCopy: 'nothing here rn.', allReadWhisper: null };
  }
  return {
    listEmptyCopy: null,
    allReadWhisper: input.unreadCount === 0 ? 'look at u actually reading things.' : null,
  };
}

// ============================================================================
// SAFE DISCORD MARKDOWN PARSER (PURE AST — ZERO HTML INJECTION)
// ============================================================================

export type DiscordInlineToken =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string }
  | { type: 'mention'; value: string; kind: 'user' | 'channel' }
  | { type: 'link'; label: string; href: string };

export type DiscordBlock =
  | { type: 'heading'; level: 1 | 2 | 3; tokens: DiscordInlineToken[] }
  | { type: 'paragraph'; tokens: DiscordInlineToken[] }
  | { type: 'list'; items: DiscordInlineToken[][] };

const INLINE_PATTERN =
  /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*|(https?:\/\/[^\s<>()]+)|(@[A-Za-z0-9_.-]+|#[a-z0-9][a-z0-9_-]*)/g;

export function parseInlineDiscordTokens(line: string): DiscordInlineToken[] {
  const tokens: DiscordInlineToken[] = [];
  let cursor = 0;

  for (const match of line.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      tokens.push({ type: 'text', value: line.slice(cursor, index) });
    }

    const [full, mdLabel, mdHref, boldText, codeText, italicText, rawUrl, mention] = match;

    if (mdLabel && mdHref && isSafeHttpUrl(mdHref)) {
      tokens.push({ type: 'link', label: mdLabel, href: mdHref });
    } else if (boldText) {
      tokens.push({ type: 'bold', value: boldText });
    } else if (codeText) {
      tokens.push({ type: 'code', value: codeText });
    } else if (italicText) {
      tokens.push({ type: 'italic', value: italicText });
    } else if (rawUrl && isSafeHttpUrl(rawUrl)) {
      // Trim trailing punctuation from bare URLs without dropping official wording
      const cleaned = rawUrl.replace(/[.,;:!?]+$/, '');
      const trailing = rawUrl.slice(cleaned.length);
      tokens.push({ type: 'link', label: cleaned, href: cleaned });
      if (trailing) {
        tokens.push({ type: 'text', value: trailing });
      }
    } else if (mention) {
      tokens.push({
        type: 'mention',
        value: mention,
        kind: mention.startsWith('#') ? 'channel' : 'user',
      });
    } else {
      tokens.push({ type: 'text', value: full });
    }

    cursor = index + full.length;
  }

  if (cursor < line.length) {
    tokens.push({ type: 'text', value: line.slice(cursor) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', value: line }];
}

/**
 * Parses official Discord announcement copy into safe structured blocks
 * without altering the author's wording.
 */
export function parseDiscordMarkdown(content: string): DiscordBlock[] {
  const normalized = content.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks: DiscordBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: DiscordInlineToken[][] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    const joined = paragraphLines.join(' ').trim();
    if (joined) {
      blocks.push({ type: 'paragraph', tokens: parseInlineDiscordTokens(joined) });
    }
    paragraphLines = [];
  };

  const flushList = () => {
    if (listItems.length === 0) return;
    blocks.push({ type: 'list', items: listItems });
    listItems = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({
        type: 'heading',
        level,
        tokens: parseInlineDiscordTokens(headingMatch[2]),
      });
      continue;
    }

    const listMatch = /^[-*•]\s+(.+)$/.exec(trimmed);
    if (listMatch) {
      flushParagraph();
      listItems.push(parseInlineDiscordTokens(listMatch[1]));
      continue;
    }

    flushList();
    paragraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks;
}
