import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Command,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { filterCommandPaletteItems } from '../../lib/zenyth-logic';
import { Avatar } from '../ui/Primitives';

export function CommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    demoRole,
    members,
    navigate,
    inspectMember,
    toggleTheme,
    toggleSidebar,
    openAuth,
    theme,
  } = usePlatform();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => filterCommandPaletteItems(demoRole, members, query),
    [demoRole, members, query]
  );

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 16);
    }
  }, [commandPaletteOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!commandPaletteOpen) return null;

  const executeItem = (idx: number) => {
    const item = results[idx];
    if (!item) return;
    setCommandPaletteOpen(false);
    if (item.route) {
      navigate(item.route);
    } else if (item.memberId) {
      inspectMember(item.memberId);
    } else if (item.actionId === 'toggle-theme') {
      toggleTheme();
    } else if (item.actionId === 'toggle-sidebar') {
      toggleSidebar();
    } else if (item.actionId === 'open-auth') {
      openAuth('sign-in');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setCommandPaletteOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeItem(selectedIndex);
    }
  };

  // Group results cleanly while tracking flat index for keyboard highlight
  const grouped: { group: string; entries: { item: (typeof results)[number]; flatIndex: number }[] }[] = [];
  results.forEach((item, flatIndex) => {
    let bucket = grouped.find((g) => g.group === item.group);
    if (!bucket) {
      bucket = { group: item.group, entries: [] };
      grouped.push(bucket);
    }
    bucket.entries.push({ item, flatIndex });
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/62 backdrop-blur-[4px]"
      role="dialog"
      aria-modal="true"
      aria-label="Zenyth Command Palette"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCommandPaletteOpen(false);
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="w-full max-w-xl rounded-[24px] z-material-floating overflow-hidden">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-5 h-14 border-b border-[var(--z-border)]">
          <Search className="w-4 h-4 text-[var(--z-text-muted)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a module, member, or action..."
            aria-label="Search Zenyth command palette"
            className="z-bare-input flex-1 bg-transparent text-[15px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="p-1 text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono-tabular text-[var(--z-text-muted)] bg-[var(--z-surface-elevated)] border border-[var(--z-border)] rounded-[8px]">
            ESC
          </kbd>
        </div>

        {/* Grouped Results */}
        <div className="max-h-[55vh] overflow-y-auto p-2.5" role="listbox" aria-label="Command results">
          {grouped.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-[15px] font-medium text-[var(--z-text)]">No matching results</p>
              <p className="text-[13px] text-[var(--z-text-secondary)] mt-1">
                Try searching for Rankings, Academy, Rewards, or a verified member name.
              </p>
            </div>
          ) : (
            grouped.map((section) => (
              <div key={section.group} className="mb-2.5 last:mb-0">
                <p className="px-3 py-1.5 text-xs font-medium text-[var(--z-text-muted)]">
                  {section.group}
                </p>
                <div className="space-y-0.5">
                  {section.entries.map(({ item, flatIndex }) => {
                    const isSelected = flatIndex === selectedIndex;
                    const memberObj = item.memberId
                      ? members.find((m) => m.id === item.memberId)
                      : undefined;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setSelectedIndex(flatIndex)}
                        onClick={() => executeItem(flatIndex)}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[14px] text-left transition-colors duration-100 cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--z-surface-elevated)] text-[var(--z-text)] shadow-[var(--z-inner-highlight-soft)]'
                            : 'text-[var(--z-text)] hover:bg-[var(--z-surface-elevated)]/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {memberObj ? (
                            <Avatar
                              src={memberObj.avatarUrl}
                              name={memberObj.displayName}
                              size="xs"
                              zoom={memberObj.avatarZoom}
                            />
                          ) : (
                            <span
                              className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 border ${
                                isSelected
                                  ? 'bg-[var(--z-surface)] border-[var(--z-border-strong)] text-[var(--z-text)]'
                                  : 'bg-[var(--z-surface-elevated)] border-[var(--z-border)] text-[var(--z-text-muted)]'
                              }`}
                            >
                              {item.actionId === 'toggle-theme' ? (
                                theme === 'dark' ? (
                                  <Sun className="w-3.5 h-3.5" />
                                ) : (
                                  <Moon className="w-3.5 h-3.5" />
                                )
                              ) : item.group === 'Quick Actions' ? (
                                <Sparkles className="w-3.5 h-3.5" />
                              ) : item.group === 'Members' ? (
                                <User className="w-3.5 h-3.5" />
                              ) : (
                                <Command className="w-3.5 h-3.5" />
                              )}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium truncate">{item.title}</p>
                            <p className="text-xs text-[var(--z-text-secondary)] truncate">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        {isSelected && (
                          <ArrowRight
                            className="w-4 h-4 text-[var(--z-text-muted)] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-5 py-3 border-t border-[var(--z-border)] flex items-center justify-between text-xs text-[var(--z-text-muted)]">
          <span>Use ↑↓ to navigate · Enter to open</span>
          <span>Permission-scoped search</span>
        </div>
      </div>
    </div>
  );
}
