import { useState } from 'react';
import { Check, Clock, FileUp, ShieldCheck, Umbrella } from 'lucide-react';
import type {
  LeaveRequest,
  MemberRecord,
  MeritQuest,
  MeritSubmission,
} from '../../types/zenyth';
import { sortLeaderboard } from '../../lib/zenyth-logic';
import { LadderAvatar } from '../ladder/LadderAvatar';

type ContributionSubView = 'quests' | 'submissions' | 'standings' | 'activity';

interface ContributionsSectionProps {
  currentMember: MemberRecord;
  members: readonly MemberRecord[];
  meritQuests: readonly MeritQuest[];
  memberSubmissions: readonly MeritSubmission[];
  leaveRequests: readonly LeaveRequest[];
  checkedInToday: boolean;
  onOpenProofSheet: (quest: MeritQuest) => void;
  onOpenLeaveSheet: () => void;
  onCheckIn: () => void;
  onInspectMember: (memberId: string) => void;
}

export function ContributionsSection({
  currentMember,
  members,
  meritQuests,
  memberSubmissions,
  leaveRequests,
  checkedInToday,
  onOpenProofSheet,
  onOpenLeaveSheet,
  onCheckIn,
  onInspectMember,
}: ContributionsSectionProps) {
  const [subView, setSubView] = useState<ContributionSubView>('quests');
  const meritBoard = sortLeaderboard([...members], 'merit', 'desc');
  const pendingCount = memberSubmissions.filter((s) => s.status === 'Pending Review').length;

  const subTabs: { key: ContributionSubView; label: string }[] = [
    { key: 'quests', label: `contribution tasks (${meritQuests.length})` },
    { key: 'submissions', label: `submissions (${memberSubmissions.length})` },
    { key: 'standings', label: 'merit standings' },
    { key: 'activity', label: 'standing & leave' },
  ];

  return (
    <div data-testid="missions-contributions-section" className="space-y-5">
      {/* Quiet contextual sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {subTabs.map((item) => {
            const active = subView === item.key;
            return (
              <button
                key={item.key}
                type="button"
                data-testid={`missions-contrib-subtab-${item.key}`}
                onClick={() => setSubView(item.key)}
                className={`h-8 px-3.5 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer select-none whitespace-nowrap ${
                  active
                    ? 'z-capsule-active text-[var(--z-text)]'
                    : 'text-[var(--z-text-muted)] hover:text-[var(--z-text)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="missions-open-leave-btn"
          onClick={onOpenLeaveSheet}
          className="h-8 px-3.5 rounded-full z-capsule z-capsule-interactive inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap"
        >
          <Umbrella className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
          <span>file leave notice</span>
        </button>
      </div>

      {/* Subview 1: Contribution Quests */}
      {subView === 'quests' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {meritQuests.map((q) => (
            <article
              key={q.id}
              data-testid={`missions-merit-quest-${q.id}`}
              className="z-capsule rounded-[28px] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--z-text-muted)]">
                  <span>
                    {q.category.toLowerCase()} · {q.cadence.toLowerCase()}
                  </span>
                  <span>{q.configuredValueLabel.toLowerCase()}</span>
                </div>
                <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[var(--z-text)]">
                  {q.title}
                </h3>
                <p className="text-[13.5px] leading-[1.5] text-[var(--z-text-secondary)]">
                  {q.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--z-border)] flex items-center justify-between gap-3">
                <span className="text-[12px] text-[var(--z-text-muted)] truncate">
                  proof: {q.proofRequirement}
                </span>
                <button
                  type="button"
                  data-testid={`missions-submit-proof-btn-${q.id}`}
                  onClick={() => onOpenProofSheet(q)}
                  className="h-9 px-4 rounded-full z-capsule-active inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--z-text)] cursor-pointer select-none whitespace-nowrap shrink-0 transition-transform duration-150 active:scale-[0.97]"
                >
                  <FileUp className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
                  <span>submit proof</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Subview 2: My Proof Submissions */}
      {subView === 'submissions' && (
        <div
          data-testid="missions-submissions-list"
          className="z-capsule rounded-[28px] divide-y divide-[var(--z-border)] overflow-hidden"
        >
          {memberSubmissions.length === 0 ? (
            <div className="px-6 py-10 text-center space-y-1.5">
              <p className="text-[15px] font-medium text-[var(--z-text)]">
                no proof submissions yet.
              </p>
              <p className="text-[13px] text-[var(--z-text-muted)]">
                submit contribution proof from any task to queue officer verification.
              </p>
            </div>
          ) : (
            memberSubmissions.map((sub) => {
              const isApproved = sub.status === 'Approved';
              const isPending = sub.status === 'Pending Review';
              return (
                <div
                  key={sub.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-[14.5px] font-semibold text-[var(--z-text)]">
                      {sub.questTitle}
                    </p>
                    <p className="font-mono-tabular text-[12px] text-[var(--z-text-muted)] truncate">
                      {sub.proofReference} · {sub.submittedAt}
                    </p>
                    {sub.notes && (
                      <p className="text-[13px] text-[var(--z-text-secondary)]">{sub.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-[12.5px] font-medium">
                    {isApproved ? (
                      <span className="inline-flex items-center gap-1.5 text-[var(--z-text)]">
                        <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                        <span>approved · would u look at that.</span>
                      </span>
                    ) : isPending ? (
                      <span className="inline-flex items-center gap-1.5 text-[var(--z-text-secondary)]">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.9} aria-hidden="true" />
                        <span>awaiting verification · now we wait.</span>
                      </span>
                    ) : (
                      <span className="text-[var(--z-accent)]">returned for revision</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Subview 3: Merit Contribution Standings */}
      {subView === 'standings' && (
        <div data-testid="missions-merit-standings" className="space-y-2.5">
          {meritBoard.map((m, idx) => {
            const isSelf = m.id === currentMember.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onInspectMember(m.id)}
                className={`w-full text-left rounded-[26px] sm:rounded-full px-4 sm:px-5 py-3 flex items-center justify-between gap-3 cursor-pointer select-none transition-transform duration-150 ${
                  isSelf ? '' : 'z-capsule z-capsule-interactive'
                }`}
                style={
                  isSelf
                    ? {
                        backgroundColor: 'var(--z-dock-active-bg)',
                        color: 'var(--z-dock-active-fg)',
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 font-mono-tabular text-[13px] font-semibold shrink-0 ${
                      isSelf ? 'opacity-80' : 'text-[var(--z-text-muted)]'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <LadderAvatar
                    name={m.displayName}
                    avatarUrl={m.avatarUrl}
                    avatarZoom={m.avatarZoom}
                    size="sm"
                    inverted={isSelf}
                  />
                  <span className="text-[14.5px] font-semibold truncate">
                    {m.displayName}
                  </span>
                  {isSelf && (
                    <span className="text-[12px] opacity-70 whitespace-nowrap">
                      that&apos;s u btw.
                    </span>
                  )}
                </div>

                <span className="font-mono-tabular text-[13.5px] font-semibold shrink-0">
                  {m.meritBalance.toLocaleString()} merit
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Subview 4: Activity Standing & Filed Leave Notices */}
      {subView === 'activity' && (
        <div
          data-testid="missions-activity-standing"
          className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start"
        >
          <div className="z-capsule rounded-[28px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full z-capsule-well flex items-center justify-center text-[var(--z-text-secondary)]">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[15.5px] font-semibold text-[var(--z-text)]">
                  activity standing.
                </h3>
                <p className="text-[12.5px] text-[var(--z-text-muted)]">
                  {currentMember.membershipStatus.toLowerCase()} · {pendingCount} pending review
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--z-border)] text-[13.5px]">
              <span className="text-[var(--z-text-secondary)]">today&apos;s check-in</span>
              {checkedInToday ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--z-text)]">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  <span>recorded</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onCheckIn}
                  className="h-8 px-3.5 rounded-full text-[12.5px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: 'var(--z-dock-active-bg)',
                    color: 'var(--z-dock-active-fg)',
                  }}
                >
                  check in now
                </button>
              )}
            </div>
          </div>

          <div className="z-capsule rounded-[28px] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[15.5px] font-semibold text-[var(--z-text)]">
                leave notices.
              </h3>
              <button
                type="button"
                onClick={onOpenLeaveSheet}
                className="text-[12.5px] font-medium text-[var(--z-text-secondary)] hover:text-[var(--z-text)] cursor-pointer"
              >
                + file notice
              </button>
            </div>

            {leaveRequests.length === 0 ? (
              <p className="text-[13.5px] text-[var(--z-text-muted)]">
                no leave notices filed for this cycle.
              </p>
            ) : (
              <div className="divide-y divide-[var(--z-border)]">
                {leaveRequests.map((lv) => (
                  <div key={lv.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-mono-tabular font-semibold text-[var(--z-text)]">
                        {lv.startDate} → {lv.endDate}
                      </span>
                      <span className="text-[12px] text-[var(--z-text-muted)]">
                        {lv.status.toLowerCase()}
                      </span>
                    </div>
                    <p className="text-[13px] text-[var(--z-text-secondary)]">{lv.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
