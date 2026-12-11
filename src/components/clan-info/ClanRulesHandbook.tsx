import { BookOpen } from 'lucide-react';
import type { ClanRuleSection } from '../../lib/community-logic';

interface ClanRulesHandbookProps {
  sections: readonly ClanRuleSection[];
}

/**
 * Calm, readable official Zenyth handbook.
 * Official rules remain accurate, measured, and professional — never rewritten into comedic copy.
 */
export function ClanRulesHandbook({ sections }: ClanRulesHandbookProps) {
  if (sections.length === 0) {
    return (
      <div
        data-testid="clan-rules-empty"
        className="z-capsule rounded-[30px] px-6 py-14 text-center space-y-2.5"
      >
        <span
          className="w-11 h-11 rounded-full inline-flex items-center justify-center mx-auto text-[var(--z-text-muted)]"
          style={{ backgroundColor: 'var(--z-capsule-well)' }}
        >
          <BookOpen className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="text-[16px] font-semibold text-[var(--z-text)]">
          official handbook pending publication.
        </p>
        <p className="text-[13.5px] text-[var(--z-text-muted)] max-w-md mx-auto">
          verified clan rules and disciplinary standards will appear here once published from the governance repository.
        </p>
      </div>
    );
  }

  return (
    <div data-testid="clan-rules-handbook" className="space-y-4">
      {sections.map((section) => (
        <article
          key={section.id}
          className="z-overview-surface rounded-[30px] p-6 sm:p-7 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
            <span className="font-mono-tabular text-[12.5px] font-medium text-[var(--z-text-muted)] shrink-0">
              {section.number}.
            </span>
            <div className="space-y-1">
              <h2 className="text-[19px] sm:text-[20px] font-semibold tracking-[-0.025em] text-[var(--z-text)]">
                {section.title}
              </h2>
              <p className="text-[14px] text-[var(--z-text-secondary)] leading-relaxed">
                {section.summary}
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 pt-3 border-t border-[var(--z-border)] sm:pl-9">
            {section.clauses.map((clause) => (
              <li
                key={clause}
                className="flex items-start gap-3 text-[13.5px] leading-[1.6] text-[var(--z-text-secondary)]"
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-[var(--z-text-muted)] mt-2 shrink-0"
                />
                <span>{clause}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}

      <p className="text-[12.5px] text-[var(--z-text-muted)] px-1 leading-relaxed">
        Policies summarized here reflect verified Zenyth governance standards. Formal disciplinary determinations are handled strictly through authorized staff and the Provost Directorate.
      </p>
    </div>
  );
}
