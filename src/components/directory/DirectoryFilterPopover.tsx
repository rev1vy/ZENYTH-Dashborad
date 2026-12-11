import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { OriginPopover } from '../ui/OriginPopover';

export interface FilterPopoverOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface DirectoryFilterPopoverProps<T extends string> {
  label: string;
  value: T;
  allValue: T;
  options: FilterPopoverOption<T>[];
  onChange: (value: T) => void;
  testId: string;
}

/**
 * Rounded contextual popover filter replacing clunky native <select> menus.
 * Emerges with Genie-inspired continuity from its trigger pill and smoothly returns on dismiss.
 */
export function DirectoryFilterPopover<T extends string>({
  label,
  value,
  allValue,
  options,
  onChange,
  testId,
}: DirectoryFilterPopoverProps<T>) {
  const { reducedMotion } = usePlatform();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const isActive = value !== allValue;
  const activeOption = options.find((o) => o.value === value);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-testid={`${testId}-trigger`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`h-10 px-4 rounded-full inline-flex items-center gap-2 text-[13px] font-medium whitespace-nowrap cursor-pointer transition-all duration-150 active:scale-[0.98] ${
          isActive ? '' : 'z-capsule z-capsule-interactive text-[var(--z-text-secondary)] hover:text-[var(--z-text)]'
        }`}
        style={
          isActive
            ? {
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
              }
            : undefined
        }
      >
        <span>{isActive ? `${label}: ${activeOption?.label ?? value}` : label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          } ${isActive ? 'opacity-80' : 'text-[var(--z-text-muted)]'}`}
          aria-hidden="true"
        />
      </button>

      <OriginPopover
        open={open}
        anchorRef={triggerRef}
        reducedMotion={reducedMotion}
        testId={`${testId}-panel`}
        role="listbox"
        ariaLabel={`Filter by ${label}`}
        className="absolute left-0 top-[calc(100%+8px)] z-40 min-w-[200px] max-h-[280px] overflow-y-auto z-overview-surface rounded-[24px] p-1.5 space-y-0.5"
      >
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={selected}
              data-testid={`${testId}-option-${opt.value}`}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              className={`w-full px-3.5 py-2 rounded-[16px] text-left text-[13px] flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                selected
                  ? 'font-semibold'
                  : 'text-[var(--z-text-secondary)] hover:text-[var(--z-text)] hover:bg-[var(--z-capsule-well)]'
              }`}
              style={
                selected
                  ? {
                      backgroundColor: 'var(--z-dock-active-bg)',
                      color: 'var(--z-dock-active-fg)',
                    }
                  : undefined
              }
            >
              <span className="truncate">{opt.label}</span>
              <span className="inline-flex items-center gap-1.5 shrink-0">
                {typeof opt.count === 'number' && (
                  <span
                    className={`font-mono-tabular text-[11.5px] ${
                      selected ? 'opacity-70' : 'text-[var(--z-text-muted)]'
                    }`}
                  >
                    {opt.count}
                  </span>
                )}
                {selected && <Check className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </OriginPopover>
    </div>
  );
}
