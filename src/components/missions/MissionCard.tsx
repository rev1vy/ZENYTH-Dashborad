import {
  Check,
  Clock,
  Flame,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import {
  formatMissionReward,
  type EvaluatedMission,
  type MissionIconKey,
} from '../../lib/missions-logic';

interface MissionCardProps {
  mission: EvaluatedMission;
  justClaimed: boolean;
  onClaim: (missionId: string) => void;
  onQuickAction?: () => void;
  quickActionLabel?: string;
}

function MissionIcon({ icon }: { icon: MissionIconKey }) {
  const cls = 'w-4.5 h-4.5';
  switch (icon) {
    case 'sun':
      return <Sun className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'swords':
      return <Swords className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'target':
      return <Target className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'trophy':
      return <Trophy className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'users':
      return <Users className={cls} strokeWidth={1.8} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={cls} strokeWidth={1.8} aria-hidden="true" />;
  }
}

export function MissionCard({
  mission,
  justClaimed,
  onClaim,
  onQuickAction,
  quickActionLabel,
}: MissionCardProps) {
  const isReady = mission.state === 'Ready to claim';
  const isClaimed = mission.state === 'Claimed' || mission.state === 'Completed';
  const isWaiting = mission.state === 'Awaiting verification';
  const isExpired = mission.state === 'Expired';
  const pct =
    mission.target > 0
      ? Math.min(100, Math.round((mission.progress / mission.target) * 100))
      : 0;

  return (
    <article
      data-testid={`mission-card-${mission.id}`}
      data-mission-state={mission.state}
      className={`rounded-[28px] p-5 flex flex-col justify-between gap-4 transition-all duration-200 ${
        isReady
          ? 'z-overview-surface'
          : isClaimed || isExpired
            ? 'z-capsule opacity-75'
            : 'z-capsule'
      }`}
    >
      {/* Top row: Circular icon + Title + Objective + State text */}
      <div className="flex items-start gap-3.5">
        <span
          className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
            isReady ? '' : 'z-capsule-well text-[var(--z-text-secondary)]'
          } ${justClaimed ? 'z-reward-confirm-pop' : ''}`}
          style={
            isReady
              ? {
                  backgroundColor: 'var(--z-dock-active-bg)',
                  color: 'var(--z-dock-active-fg)',
                }
              : undefined
          }
        >
          {isClaimed ? (
            <Check className="w-4.5 h-4.5" strokeWidth={2.2} aria-hidden="true" />
          ) : isWaiting ? (
            <Clock className="w-4.5 h-4.5" strokeWidth={1.85} aria-hidden="true" />
          ) : (
            <MissionIcon icon={mission.icon} />
          )}
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[16.5px] font-semibold tracking-[-0.022em] text-[var(--z-text)] truncate">
              {mission.title}
            </h3>
            <span
              className={`text-[11.5px] font-medium whitespace-nowrap shrink-0 ${
                isReady
                  ? 'text-[var(--z-text)]'
                  : isWaiting
                    ? 'text-[var(--z-text-secondary)]'
                    : 'text-[var(--z-text-muted)]'
              }`}
            >
              {mission.state.toLowerCase()}
            </span>
          </div>

          <p className="text-[13.5px] leading-[1.48] text-[var(--z-text-secondary)]">
            {mission.objective}
          </p>
        </div>
      </div>

      {/* Bottom row: Rounded progress bar + Reward + Claim/Action pill */}
      <div className="space-y-3 pt-1">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-mono-tabular font-medium text-[var(--z-text-secondary)]">
              {formatMissionReward(mission)}
            </span>
            <span className="font-mono-tabular text-[var(--z-text-muted)]">
              {mission.progress}/{mission.target}
            </span>
          </div>

          <div
            className="h-1.5 rounded-full overflow-hidden z-capsule-well"
            role="progressbar"
            aria-valuenow={mission.progress}
            aria-valuemin={0}
            aria-valuemax={mission.target}
            aria-label={`${mission.title} progress`}
          >
            <div
              className="h-full rounded-full transition-all duration-500 [transition-timing-function:var(--ease-out-expo)]"
              style={{
                width: `${pct}%`,
                backgroundColor: isClaimed ? 'var(--z-text-muted)' : 'var(--z-text)',
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 min-h-[36px]">
          {isReady ? (
            <button
              type="button"
              data-testid={`mission-claim-btn-${mission.id}`}
              onClick={() => onClaim(mission.id)}
              className="h-9 px-5 rounded-full text-[13px] font-medium cursor-pointer select-none whitespace-nowrap transition-transform duration-150 active:scale-[0.97]"
              style={{
                backgroundColor: 'var(--z-dock-active-bg)',
                color: 'var(--z-dock-active-fg)',
                boxShadow:
                  '0 8px 20px -8px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
              }}
            >
              claim
            </button>
          ) : isClaimed ? (
            <span
              data-testid={`mission-claimed-${mission.id}`}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text-muted)] ${
                justClaimed ? 'z-reward-confirm-pop' : ''
              }`}
            >
              <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>{justClaimed ? 'one less thing to do.' : 'claimed'}</span>
            </span>
          ) : isWaiting ? (
            <span className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full z-capsule-well text-[12.5px] font-medium text-[var(--z-text-secondary)]">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
              <span>now we wait.</span>
            </span>
          ) : onQuickAction && quickActionLabel ? (
            <button
              type="button"
              onClick={onQuickAction}
              className="h-9 px-4 rounded-full z-capsule-active text-[12.5px] font-medium text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap transition-transform duration-150 active:scale-[0.97]"
            >
              {quickActionLabel}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
