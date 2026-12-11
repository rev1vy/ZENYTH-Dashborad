import { Fragment } from 'react';
import { ExternalLink, Paperclip } from 'lucide-react';
import type { AnnouncementAttachment, AnnouncementEmbed } from '../../types/zenyth';
import {
  isSafeHttpUrl,
  parseDiscordMarkdown,
  type DiscordInlineToken,
} from '../../lib/announcements-logic';

interface DiscordMarkdownContentProps {
  body: string;
  attachments?: AnnouncementAttachment[];
  embeds?: AnnouncementEmbed[];
}

function renderInlineTokens(tokens: DiscordInlineToken[], keyPrefix: string) {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'bold':
        return (
          <strong key={key} className="font-semibold text-[var(--z-text)]">
            {token.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic text-[var(--z-text)]">
            {token.value}
          </em>
        );
      case 'code':
        return (
          <code
            key={key}
            className="font-mono-tabular text-[13px] px-1.5 py-0.5 rounded-md z-capsule-well text-[var(--z-text)]"
          >
            {token.value}
          </code>
        );
      case 'mention':
        return (
          <span
            key={key}
            className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md z-capsule-well text-[13.5px] font-medium text-[var(--z-text)]"
          >
            {token.value}
          </span>
        );
      case 'link':
        return (
          <a
            key={key}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--z-border-strong)] underline-offset-4 text-[var(--z-text)] hover:opacity-80 transition-opacity"
          >
            {token.label}
          </a>
        );
      case 'text':
      default:
        return <Fragment key={key}>{token.value}</Fragment>;
    }
  });
}

export function DiscordMarkdownContent({
  body,
  attachments,
  embeds,
}: DiscordMarkdownContentProps) {
  const blocks = parseDiscordMarkdown(body);

  return (
    <div className="space-y-4 max-w-[62ch]">
      {blocks.map((block, index) => {
        const key = `block-${index}`;
        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h3
                key={key}
                className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--z-text)] pt-2"
              >
                {renderInlineTokens(block.tokens, key)}
              </h3>
            );
          }
          if (block.level === 2) {
            return (
              <h4
                key={key}
                className="text-[16.5px] font-semibold tracking-[-0.015em] text-[var(--z-text)] pt-1.5"
              >
                {renderInlineTokens(block.tokens, key)}
              </h4>
            );
          }
          return (
            <h5
              key={key}
              className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--z-text)] pt-1"
            >
              {renderInlineTokens(block.tokens, key)}
            </h5>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={key} className="space-y-2 pl-1">
              {block.items.map((itemTokens, itemIdx) => (
                <li
                  key={`${key}-li-${itemIdx}`}
                  className="flex items-start gap-2.5 text-[15.5px] leading-[1.7] text-[var(--z-text-secondary)]"
                >
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[var(--z-text-muted)] mt-[10px] shrink-0 opacity-70"
                  />
                  <span>{renderInlineTokens(itemTokens, `${key}-li-${itemIdx}`)}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={key}
            className="text-[15.5px] leading-[1.74] text-[var(--z-text-secondary)] whitespace-pre-line"
          >
            {renderInlineTokens(block.tokens, key)}
          </p>
        );
      })}

      {/* Optional Discord embeds when live bot sync supplies them */}
      {embeds && embeds.length > 0 && (
        <div className="pt-2 space-y-3">
          {embeds.map((embed, idx) => (
            <div
              key={`embed-${idx}`}
              className="rounded-[22px] z-capsule-well px-4 py-3.5 space-y-1.5"
            >
              {embed.title &&
                (isSafeHttpUrl(embed.url) ? (
                  <a
                    href={embed.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--z-text)] hover:opacity-80"
                  >
                    <span>{embed.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--z-text-muted)]" />
                  </a>
                ) : (
                  <p className="text-[14px] font-semibold text-[var(--z-text)]">
                    {embed.title}
                  </p>
                ))}
              {embed.description && (
                <p className="text-[13.5px] leading-[1.6] text-[var(--z-text-secondary)]">
                  {embed.description}
                </p>
              )}
              {embed.footer && (
                <p className="text-[12px] text-[var(--z-text-muted)] pt-0.5">
                  {embed.footer}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Optional Discord attachments when live bot sync supplies them */}
      {attachments && attachments.length > 0 && (
        <div className="pt-2 flex flex-wrap gap-2">
          {attachments.map((file) => {
            const inner = (
              <>
                <Paperclip className="w-3.5 h-3.5 text-[var(--z-text-muted)] shrink-0" />
                <span className="truncate max-w-[220px]">{file.name}</span>
                {file.sizeLabel && (
                  <span className="font-mono-tabular text-[11.5px] text-[var(--z-text-muted)]">
                    {file.sizeLabel}
                  </span>
                )}
              </>
            );

            return isSafeHttpUrl(file.url) ? (
              <a
                key={file.id}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text)] hover:opacity-85 transition-opacity"
              >
                {inner}
              </a>
            ) : (
              <span
                key={file.id}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text-secondary)]"
              >
                {inner}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
