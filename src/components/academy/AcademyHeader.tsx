import { Plus } from 'lucide-react';

interface AcademyHeaderProps {
  onOpenRequest: () => void;
}

export function AcademyHeader({ onOpenRequest }: AcademyHeaderProps) {
  return (
    <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
      <div className="max-w-2xl">
        <h1
          data-testid="academy-page-heading"
          className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
        >
          skill issue?
        </h1>
        <p
          data-testid="academy-page-subtitle"
          className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)]"
        >
          alr let&apos;s do something about it.
        </p>
      </div>

      {/* Prominent warm-ivory pill-shaped Request Training CTA */}
      <button
        type="button"
        data-testid="academy-request-training-cta"
        onClick={onOpenRequest}
        className="self-start sm:self-end inline-flex items-center gap-2 h-11 px-5 rounded-full text-[14px] font-semibold tracking-[-0.012em] cursor-pointer select-none shrink-0 transition-transform duration-150 hover:opacity-95 active:scale-[0.97]"
        style={{
          backgroundColor: 'var(--z-dock-active-bg)',
          color: 'var(--z-dock-active-fg)',
          boxShadow:
            '0 10px 26px -10px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
        }}
      >
        <Plus className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
        <span>request training</span>
      </button>
    </header>
  );
}
