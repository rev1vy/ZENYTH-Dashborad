import { useState } from 'react';
import { BookOpen, ChevronDown, FileCheck2 } from 'lucide-react';
import {
  EXISTING_ACADEMY_RESOURCES,
  type AcademyResourceItem,
} from '../../lib/academy-logic';

interface AcademyResourcesSectionProps {
  resources?: readonly AcademyResourceItem[];
  reducedMotion: boolean;
}

export function AcademyResourcesSection({
  resources = EXISTING_ACADEMY_RESOURCES,
  reducedMotion,
}: AcademyResourcesSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    resources[0]?.id ?? null
  );

  return (
    <div data-testid="academy-resources-section" className="space-y-6">
      <div className="space-y-1 px-1">
        <h2
          data-testid="academy-resources-heading"
          className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.028em] text-[var(--z-text)]"
        >
          do your homework.
        </h2>
        <p className="text-[14px] text-[var(--z-text-secondary)]">
          unfortunately, getting better requires effort.
        </p>
      </div>

      {resources.length === 0 ? (
        <div
          data-testid="academy-resources-empty"
          className="z-capsule rounded-[28px] px-6 py-12 text-center"
        >
          <p className="text-[15.5px] font-medium text-[var(--z-text-secondary)]">
            nothing here rn.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {resources.map((res) => {
            const isExpanded = expandedId === res.id;
            const Icon = res.kind === 'checklist' ? FileCheck2 : BookOpen;

            return (
              <div
                key={res.id}
                data-testid={`academy-resource-row-${res.id}`}
                className={`rounded-[26px] overflow-hidden ${
                  isExpanded ? 'z-capsule-active' : 'z-capsule z-capsule-interactive'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => setExpandedId(isExpanded ? null : res.id)}
                  className="w-full text-left px-4 py-4 sm:px-5 sm:py-4.5 flex items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-full z-capsule-well flex items-center justify-center shrink-0 text-[var(--z-text-secondary)]">
                      <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>

                    <div className="min-w-0">
                      <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-[var(--z-text)] leading-snug">
                        {res.title}
                      </h3>
                      <span className="inline-block text-[12px] text-[var(--z-text-muted)] mt-0.5">
                        {res.category.toLowerCase()}
                      </span>
                    </div>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-[var(--z-text-muted)] shrink-0 ${
                      reducedMotion ? '' : 'transition-transform duration-200'
                    } ${isExpanded ? 'rotate-180 text-[var(--z-text)]' : ''}`}
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </button>

                <div
                  className={`grid ${
                    reducedMotion
                      ? ''
                      : 'transition-[grid-template-rows,opacity] duration-220 [transition-timing-function:var(--ease-out-expo)]'
                  } ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-0.5">
                      <div className="rounded-[20px] z-capsule-well px-4 py-3.5 text-[14px] leading-[1.65] text-[var(--z-text-secondary)]">
                        <p className="max-w-[64ch]">{res.summary}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
