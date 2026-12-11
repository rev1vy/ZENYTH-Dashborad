import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import {
  CLAN_INFO_TABS,
  CLAN_RULES_SECTIONS,
  type ClanInfoTab,
} from '../lib/community-logic';
import { SlidingSegmentedCapsule } from '../components/ui/SlidingSegmentedCapsule';
import { OrgStructureTree } from '../components/clan-info/OrgStructureTree';
import { ClanSystemsList } from '../components/clan-info/ClanSystemsList';
import { ClanRulesHandbook } from '../components/clan-info/ClanRulesHandbook';

export function ClanInfoPage() {
  const { reducedMotion, navigate, members } = usePlatform();

  const [tab, setTab] = useState<ClanInfoTab>('about');
  const [displayedTab, setDisplayedTab] = useState<ClanInfoTab>('about');
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'entering'>('visible');

  const displayedTabRef = useRef<ClanInfoTab>('about');
  const swapTimerRef = useRef<number | null>(null);
  const swapRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (displayedTabRef.current === tab) return;

    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (swapRafRef.current !== null) {
      cancelAnimationFrame(swapRafRef.current);
      swapRafRef.current = null;
    }

    if (reducedMotion) {
      displayedTabRef.current = tab;
      setDisplayedTab(tab);
      setPhase('visible');
      return;
    }

    setPhase('exiting');
    swapTimerRef.current = window.setTimeout(() => {
      swapTimerRef.current = null;
      displayedTabRef.current = tab;
      setDisplayedTab(tab);
      setPhase('entering');
      swapRafRef.current = requestAnimationFrame(() => {
        swapRafRef.current = requestAnimationFrame(() => {
          swapRafRef.current = null;
          setPhase('visible');
        });
      });
    }, 85);
  }, [tab, reducedMotion]);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (swapRafRef.current !== null) cancelAnimationFrame(swapRafRef.current);
    };
  }, []);

  const sectionMotionClass = reducedMotion
    ? ''
    : phase === 'exiting'
      ? 'opacity-0 translate-y-[4px] transition-all duration-[85ms] ease-out'
      : phase === 'entering'
        ? 'opacity-0 translate-y-[6px]'
        : 'opacity-100 translate-y-0 transition-all duration-[190ms] [transition-timing-function:var(--ease-out-expo)]';

  const activeMemberCount = members.filter((m) => m.membershipStatus !== 'Suspended').length;

  return (
    <div
      data-testid="clan-info-page"
      className="z-overview-apple-type max-w-[1060px] mx-auto space-y-7 sm:space-y-8 pb-12"
    >
      {/* Layer 1: Header */}
      <header className="pt-2 sm:pt-4 pb-1 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <h1
            data-testid="clan-info-heading"
            className="text-[36px] sm:text-[46px] lg:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-[var(--z-text)] text-balance"
          >
            so, what are we exactly?
          </h1>
          <p className="mt-2.5 text-[16px] sm:text-[17px] font-normal leading-[1.45] text-[var(--z-text-secondary)] max-w-xl">
            somehow this turned into more than just a clan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('members')}
          className="z-capsule z-capsule-interactive self-start sm:self-end h-11 px-4 rounded-full inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--z-text)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>meet the roster</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--z-text-muted)]" aria-hidden="true" />
        </button>
      </header>

      {/* Layer 2: Floating Segmented Capsule */}
      <div className="overflow-x-auto pb-1 -mx-1 px-1">
        <SlidingSegmentedCapsule
          ariaLabel="Clan information sections"
          options={CLAN_INFO_TABS}
          value={tab}
          onChange={setTab}
          reducedMotion={reducedMotion}
          testIdPrefix="clan-info"
        />
      </div>

      {/* Layer 3: Section Content */}
      <section className={sectionMotionClass}>
        {displayedTab === 'about' && (
          <div data-testid="clan-info-about" className="space-y-6">
            {/* Editorial Introduction Surface */}
            <article className="z-overview-surface rounded-[34px] p-7 sm:p-9 space-y-6">
              <div className="max-w-2xl space-y-4">
                <p className="text-[20px] sm:text-[23px] font-semibold tracking-[-0.03em] leading-[1.35] text-[var(--z-text)]">
                  Zenyth is a competitive community built around verified skill, structured improvement, and people who actually stick around.
                </p>
                <p className="text-[15px] leading-[1.7] text-[var(--z-text-secondary)]">
                  Most clans either turn into chaotic Discord servers with zero standards or over-engineered spreadsheets nobody enjoys opening. We wanted something calmer: a place where your rank actually means something because someone tested you for it, where newer players have a real path to get better through the Academy, and where the people who put in the work get remembered properly.
                </p>
                <p className="text-[15px] leading-[1.7] text-[var(--z-text-secondary)]">
                  Whether you are grinding your way up a rank ladder, showing up for Weekly Trials, or just hanging out after drills, everything here runs on the same idea—keep the competition honest and keep the environment worth being part of.
                </p>
              </div>

              {/* Three Calm Pillar Columns (Separated by Hairlines, Zero Card-in-Card Nesting) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-[var(--z-border)] pt-6 border-t border-[var(--z-border)]">
                <div className="space-y-1.5 md:pr-6">
                  <p className="text-[14.5px] font-semibold text-[var(--z-text)]">
                    verified competition
                  </p>
                  <p className="text-[13.5px] leading-[1.6] text-[var(--z-text-muted)]">
                    Ranks from D through SSS are earned through real evaluations and backed by rank-specific ladders and official brackets.
                  </p>
                </div>

                <div className="space-y-1.5 md:px-6 pt-5 md:pt-0 border-t md:border-t-0 border-[var(--z-border)]">
                  <p className="text-[14.5px] font-semibold text-[var(--z-text)]">
                    actual development
                  </p>
                  <p className="text-[13.5px] leading-[1.6] text-[var(--z-text-muted)]">
                    Zenyth Academy pairs active trainers with members who want focused drills, match notes, and a clear path to their next tier.
                  </p>
                </div>

                <div className="space-y-1.5 md:pl-6 pt-5 md:pt-0 border-t md:border-t-0 border-[var(--z-border)]">
                  <p className="text-[14.5px] font-semibold text-[var(--z-text)]">
                    built to last
                  </p>
                  <p className="text-[13.5px] leading-[1.6] text-[var(--z-text-muted)]">
                    Championship records, milestones, and the Hall of Legends preserve the people and moments that shaped the clan.
                  </p>
                </div>
              </div>
            </article>

            {/* Quiet Navigation Strip into Community & Legacy */}
            <div className="flex flex-wrap items-center justify-between gap-4 px-1">
              <p className="text-[13px] text-[var(--z-text-muted)]">
                currently {activeMemberCount} verified members in the preview roster · ranks d–sss + classified x
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setTab('structure')}
                  className="z-capsule z-capsule-interactive h-9 px-4 rounded-full text-[13px] font-medium text-[var(--z-text)] cursor-pointer whitespace-nowrap"
                >
                  explore structure
                </button>
                <button
                  type="button"
                  onClick={() => navigate('legacy')}
                  className="h-9 px-4 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                  }}
                >
                  <span>view legacy</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {displayedTab === 'structure' && <OrgStructureTree onNavigate={navigate} />}

        {displayedTab === 'systems' && <ClanSystemsList onNavigate={navigate} />}

        {displayedTab === 'rules' && <ClanRulesHandbook sections={CLAN_RULES_SECTIONS} />}
      </section>
    </div>
  );
}
