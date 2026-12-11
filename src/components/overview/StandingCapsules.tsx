import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Flame,
  Layers,
  Shield,
  Trophy,
} from 'lucide-react';
import type { EvaluationRecord, MemberRecord, RouteId } from '../../types/zenyth';
import type { SharedAnchorKey } from '../../lib/shared-transition';

type CapsuleId = 'rank' | 'standing' | 'streak' | 'level';

interface StandingCapsulesProps {
  member: MemberRecord;
  dailyStreak: number;
  animatedStreak: number;
  checkedInToday: boolean;
  animatedXp: number;
  memberXpTarget: number;
  claimAnimating: boolean;
  nextEvaluation?: EvaluationRecord;
  reducedMotion: boolean;
  onNavigateShared: (route: RouteId, keys: SharedAnchorKey[]) => void;
}

/**
 * Connected personal standing accordion.
 * Only one capsule expands at a time; switching capsules coordinates outgoing
 * contraction, incoming expansion, and FLIP sibling glide without snapping or queuing.
 */
export function StandingCapsules({
  member,
  dailyStreak,
  animatedStreak,
  checkedInToday,
  animatedXp,
  memberXpTarget,
  claimAnimating,
  nextEvaluation,
  reducedMotion,
  onNavigateShared,
}: StandingCapsulesProps) {
  const [activeCapsule, setActiveCapsule] = useState<CapsuleId | null>(null);
  const capsuleRefs = useRef<Partial<Record<CapsuleId, HTMLDivElement | null>>>({});
  const prevTopsRef = useRef<Partial<Record<CapsuleId, number>>>({});
  const runningAnimsRef = useRef<Partial<Record<CapsuleId, Animation>>>({});

  useEffect(() => {
    if (!activeCapsule) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveCapsule(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCapsule]);

  const captureCapsulePositions = () => {
    const next: Partial<Record<CapsuleId, number>> = {};
    (['rank', 'standing', 'streak', 'level'] as CapsuleId[]).forEach((id) => {
      const el = capsuleRefs.current[id];
      if (!el) return;
      next[id] = el.getBoundingClientRect().top;
    });
    prevTopsRef.current = next;
  };

  const toggleCapsule = (id: CapsuleId) => {
    captureCapsulePositions();
    setActiveCapsule((prev) => (prev === id ? null : id));
  };

  // Smoothly FLIP-glide surrounding capsules when another expands/contracts, preserving momentum on rapid switching
  useLayoutEffect(() => {
    if (reducedMotion) return;
    const prevTops = prevTopsRef.current;
    if (Object.keys(prevTops).length === 0) return;

    (['rank', 'standing', 'streak', 'level'] as CapsuleId[]).forEach((id) => {
      const el = capsuleRefs.current[id];
      const prevTop = prevTops[id];
      if (!el || typeof prevTop !== 'number') return;

      const existing = runningAnimsRef.current[id];
      if (existing) {
        existing.cancel();
        delete runningAnimsRef.current[id];
      }

      const nextTop = el.getBoundingClientRect().top;
      const dy = prevTop - nextTop;
      if (Math.abs(dy) < 0.75 || typeof el.animate !== 'function') return;

      const anim = el.animate(
        [
          { transform: `translate3d(0, ${dy.toFixed(2)}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: 300,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      );
      runningAnimsRef.current[id] = anim;
      anim.onfinish = () => {
        if (runningAnimsRef.current[id] === anim) {
          delete runningAnimsRef.current[id];
        }
      };
    });

    prevTopsRef.current = {};
  }, [activeCapsule, reducedMotion]);

  const xpPct = Math.min(100, Math.round((animatedXp / Math.max(1, memberXpTarget)) * 100));
  const cycleDay = Math.min(
    7,
    checkedInToday ? ((Math.max(1, dailyStreak) - 1) % 7) + 1 : (dailyStreak % 7) + 1
  );

  const capsules: Array<{
    id: CapsuleId;
    label: string;
    value: string;
    Icon: typeof Shield;
    accentDot?: boolean;
    pulseOnClaim?: boolean;
    sharedId?: SharedAnchorKey;
  }> = [
    {
      id: 'rank',
      label: 'rank',
      value: member.combatRank,
      Icon: Shield,
      sharedId: 'combat-rank',
    },
    {
      id: 'standing',
      label: 'standing',
      value: `#${member.leaderboardPosition}`,
      Icon: Trophy,
      sharedId: 'rankings-standing',
    },
    {
      id: 'streak',
      label: 'streak',
      value: `${animatedStreak} ${animatedStreak === 1 ? 'day' : 'days'}`,
      Icon: Flame,
      accentDot: !checkedInToday,
      pulseOnClaim: true,
    },
  ];

  if (typeof member.memberLevel === 'number') {
    capsules.push({
      id: 'level',
      label: 'level',
      value: `${member.memberLevel}`,
      Icon: Layers,
    });
  }

  return (
    <section
      aria-label="Personal standing"
      data-testid="standing-capsules"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5"
    >
      {capsules.map(({ id, label, value, Icon, accentDot, pulseOnClaim, sharedId }) => {
        const expanded = activeCapsule === id;
        const highlightClaim = Boolean(pulseOnClaim && claimAnimating && !reducedMotion);

        return (
          <div
            key={id}
            ref={(el) => {
              capsuleRefs.current[id] = el;
            }}
            data-shared-id={id === 'standing' ? sharedId : undefined}
            className={`${
              expanded
                ? 'z-capsule-active rounded-[26px]'
                : 'z-capsule z-capsule-interactive rounded-[30px]'
            } ${
              reducedMotion
                ? ''
                : 'transition-[background-color,box-shadow,border-radius,transform] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]'
            } ${highlightClaim ? 'z-capsule-claim-sync' : ''}`}
          >
            {/* Primary Interactive Capsule Trigger */}
            <button
              type="button"
              data-testid={`standing-capsule-${id}`}
              aria-expanded={expanded}
              aria-controls={`standing-detail-${id}`}
              onClick={() => toggleCapsule(id)}
              className="group w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-[28px] cursor-pointer select-none text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  data-shared-id={id === 'rank' ? sharedId : undefined}
                  className={`relative w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                    reducedMotion
                      ? ''
                      : 'transition-[background-color,color,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  } ${
                    expanded
                      ? 'bg-[var(--z-dock-active-bg)] text-[var(--z-dock-active-fg)] scale-[1.03]'
                      : 'z-capsule-well text-[var(--z-text-secondary)] group-hover:text-[var(--z-text)]'
                  }`}
                >
                  <Icon
                    className="w-4 h-4"
                    strokeWidth={expanded ? 2 : 1.75}
                    aria-hidden="true"
                  />
                  {accentDot && (
                    <span
                      className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#C1121F]"
                      aria-hidden="true"
                    />
                  )}
                </span>
                <span
                  className={`text-[14px] transition-colors duration-200 ${
                    expanded
                      ? 'text-[var(--z-text)] font-medium'
                      : 'text-[var(--z-text-secondary)] font-normal'
                  }`}
                >
                  {label}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 pr-1">
                <span
                  data-testid={`standing-value-${id}`}
                  className="font-mono-tabular text-[16px] font-semibold tracking-[-0.015em] text-[var(--z-text)]"
                >
                  {value}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--z-text-muted)] ${
                    reducedMotion
                      ? ''
                      : 'transition-transform duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  } ${expanded ? 'rotate-180 text-[var(--z-text)]' : ''}`}
                  strokeWidth={1.85}
                  aria-hidden="true"
                />
              </div>
            </button>

            {/* In-Place Connected Expansion originating directly from the capsule */}
            <div
              id={`standing-detail-${id}`}
              aria-hidden={!expanded}
              className={`grid ${
                reducedMotion
                  ? ''
                  : 'transition-[grid-template-rows,opacity] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${
                expanded
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0 pointer-events-none'
              }`}
            >
              <div className="overflow-hidden">
                <div
                  data-testid={`standing-detail-${id}`}
                  className={`px-4 pb-4 pt-1 space-y-3.5 ${
                    reducedMotion
                      ? ''
                      : 'transition-transform duration-280 ease-[cubic-bezier(0.22,1,0.36,1)]'
                  } ${expanded ? 'translate-y-0' : '-translate-y-1.5'}`}
                >
                  {id === 'rank' && (
                    <>
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <div>
                          <p className="text-[11px] text-[var(--z-text-muted)]">rating</p>
                          <p className="font-mono-tabular text-[14px] font-medium text-[var(--z-text)] mt-0.5">
                            {member.combatRating.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[var(--z-text-muted)]">win rate</p>
                          <p className="font-mono-tabular text-[14px] font-medium text-[var(--z-text)] mt-0.5">
                            {member.winRate.toFixed(1)}%
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[var(--z-text-muted)]">matches</p>
                          <p className="font-mono-tabular text-[14px] font-medium text-[var(--z-text)] mt-0.5">
                            {member.matchesPlayed}
                          </p>
                        </div>
                      </div>
                      {nextEvaluation && (
                        <p className="text-[12px] text-[var(--z-text-secondary)]">
                          next eval: {nextEvaluation.currentRank} → {nextEvaluation.targetRank} with{' '}
                          {nextEvaluation.testerName}
                        </p>
                      )}
                      <button
                        type="button"
                        data-testid="standing-action-combat"
                        onClick={() => onNavigateShared('combat', ['combat-rank'])}
                        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text)] hover:opacity-85 transition-opacity cursor-pointer"
                      >
                        open combat
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </>
                  )}

                  {id === 'standing' && (
                    <>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div>
                          <p className="text-[11px] text-[var(--z-text-muted)]">region</p>
                          <p className="text-[13px] font-medium text-[var(--z-text)] mt-0.5">
                            {member.region}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] text-[var(--z-text-muted)]">role</p>
                          <p className="text-[13px] text-[var(--z-text-secondary)] mt-0.5">
                            {member.orgRole.toLowerCase()}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        data-testid="standing-action-rankings"
                        onClick={() => onNavigateShared('rankings', ['rankings-standing'])}
                        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text)] hover:opacity-85 transition-opacity cursor-pointer"
                      >
                        view rankings
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </>
                  )}

                  {id === 'streak' && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[13px] text-[var(--z-text-secondary)]">
                        {checkedInToday
                          ? 'locked in for today. see you tomorrow.'
                          : 'today’s reward is still waiting.'}
                      </p>
                      <p className="font-mono-tabular text-[12px] text-[var(--z-text-muted)]">
                        cycle progress · day {cycleDay} of 7
                      </p>
                    </div>
                  )}

                  {id === 'level' && typeof member.memberLevel === 'number' && (
                    <>
                      <div className="pt-1">
                        <div className="flex items-center justify-between text-[12px] text-[var(--z-text-muted)]">
                          <span>experience</span>
                          <span className="font-mono-tabular">
                            {animatedXp.toLocaleString()} / {memberXpTarget.toLocaleString()} xp
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full z-capsule-well mt-2 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--z-text)] transition-[width] duration-300 ease-out"
                            style={{ width: `${xpPct}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-[var(--z-text-muted)] mt-2">
                          permanent level · separate from rank &amp; tokens
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onNavigateShared('profile', ['profile-avatar'])}
                        className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full z-capsule-well text-[12px] font-medium text-[var(--z-text)] hover:opacity-85 transition-opacity cursor-pointer"
                      >
                        view profile
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
