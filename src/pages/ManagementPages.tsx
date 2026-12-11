import { useState } from 'react';
import {
  Check,
  ClipboardCheck,
  FileSearch,
  Gift,
  Scale,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { RANK_ORDER } from '../lib/zenyth-logic';
import type { CombatRank, MemberRecord, RewardRecord } from '../types/zenyth';
import {
  Avatar,
  Button,
  ConfirmSensitiveDialog,
  Input,
  PageHeader,
  Select,
  StatusText,
  Surface,
} from '../components/ui/Primitives';
import { RankEmblem } from '../components/ui/RankEmblem';

interface PendingConfirm {
  title: string;
  affectedMember: string;
  intendedAction: string;
  consequence: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: (reason: string) => void;
}

export function ManagementPages() {
  const {
    activeRoute,
    navigate,
    members,
    recruitmentApps,
    evaluations,
    events,
    meritSubmissions,
    rewards,
    auditLogs,
    reviewRecruitmentApplication,
    updateMemberRank,
    updateMemberRole,
    removeMemberDemo,
    reviewMeritSubmission,
    updateRewardStatus,
    completeEvaluation,
  } = usePlatform();

  const [memberSearch, setMemberSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [rankDrafts, setRankDrafts] = useState<Record<string, CombatRank>>({});
  const [roleDrafts, setRoleDrafts] = useState<Record<string, string>>({});
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);

  const pendingRecruitCount = recruitmentApps.filter((a) => a.status === 'Pending').length;
  const pendingMeritCount = meritSubmissions.filter((m) => m.status === 'Pending Review').length;
  const pendingRewardCount = rewards.filter((r) => r.status === 'Pending').length;
  const openEvalCount = evaluations.filter((e) => e.status !== 'Completed').length;

  const filteredMembers = members.filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.displayName.toLowerCase().includes(q) ||
      m.uid.toLowerCase().includes(q) ||
      m.orgRole.toLowerCase().includes(q)
    );
  });

  const filteredAudit = auditLogs.filter((entry) => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.actorName.toLowerCase().includes(q) ||
      entry.targetName.toLowerCase().includes(q) ||
      entry.action.toLowerCase().includes(q) ||
      entry.reason.toLowerCase().includes(q)
    );
  });

  const openRankConfirm = (member: MemberRecord) => {
    const nextRank = rankDrafts[member.id] ?? member.combatRank;
    if (nextRank === member.combatRank) return;
    setPendingConfirm({
      title: 'Confirm Combat Rank Change',
      affectedMember: `${member.displayName} (${member.uid})`,
      intendedAction: `Change Combat Rank from ${member.combatRank} to ${nextRank}`,
      consequence:
        'Updates the member’s displayed combat bracket across Rankings and Member Credential. Recorded permanently in Audit Logs.',
      confirmLabel: `Set Rank ${nextRank}`,
      onConfirm: (reason) => updateMemberRank(member.id, nextRank, reason),
    });
  };

  const openRoleConfirm = (member: MemberRecord) => {
    const nextRole = roleDrafts[member.id] ?? member.orgRole;
    if (nextRole === member.orgRole) return;
    setPendingConfirm({
      title: 'Confirm Organizational Role Change',
      affectedMember: `${member.displayName} (${member.uid})`,
      intendedAction: `Update Role: ${member.orgRole} → ${nextRole}`,
      consequence:
        'Modifies the member’s displayed organizational title and eventual server-enforced permission scope.',
      confirmLabel: 'Update Role',
      onConfirm: (reason) => updateMemberRole(member.id, nextRole, reason),
    });
  };

  const openSuspendConfirm = (member: MemberRecord) => {
    setPendingConfirm({
      title: 'Confirm Membership Suspension',
      affectedMember: `${member.displayName} (${member.uid})`,
      intendedAction: 'Mark membership status as Suspended',
      consequence:
        'Suspends competitive eligibility and flags the record in roster management. Requires documented justification.',
      confirmLabel: 'Suspend Member',
      danger: true,
      onConfirm: (reason) => removeMemberDemo(member.id, reason),
    });
  };

  return (
    <div className="space-y-6">
      {/* =====================================================================
          MANAGEMENT OVERVIEW
          ===================================================================== */}
      {activeRoute === 'mgmt-overview' && (
        <>
          <PageHeader
            title="Management Overview"
            subtitle="Operational queue across recruitment, member records, evaluations, merit approvals, and reward ledgers. All sensitive actions require explicit confirmation and audit reasons."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Recruitment Queue',
                count: pendingRecruitCount,
                hint: 'Pending intake review',
                route: 'mgmt-recruitment' as const,
                Icon: UserCheck,
              },
              {
                label: 'Merit Approvals',
                count: pendingMeritCount,
                hint: 'Proofs awaiting sign-off',
                route: 'mgmt-merit' as const,
                Icon: ClipboardCheck,
              },
              {
                label: 'Open Evaluations',
                count: openEvalCount,
                hint: 'Scheduled / in review',
                route: 'mgmt-evaluations' as const,
                Icon: Scale,
              },
              {
                label: 'Pending Rewards',
                count: pendingRewardCount,
                hint: 'Allocations awaiting approval',
                route: 'mgmt-rewards' as const,
                Icon: Gift,
              },
            ].map(({ label, count, hint, route, Icon }) => (
              <button
                key={route}
                type="button"
                onClick={() => navigate(route)}
                className="text-left rounded-[18px] bg-[var(--z-surface)] hover:bg-[var(--z-surface-elevated)]/70 border border-[var(--z-border)] p-5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--z-text-muted)]">{label}</span>
                  <Icon className="w-4 h-4 text-[#C1121F]" />
                </div>
                <p className="font-mono-tabular text-3xl font-semibold text-[var(--z-text)] mt-2">
                  {count}
                </p>
                <p className="text-[11px] text-[var(--z-text-muted)] mt-1">{hint}</p>
              </button>
            ))}
          </div>

          <Surface padding="md" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[var(--z-text)]">Recent Audit Activity</h2>
              <button
                type="button"
                onClick={() => navigate('mgmt-audit')}
                className="text-xs text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
              >
                Full audit log →
              </button>
            </div>
            <div className="divide-y divide-[var(--z-border)] text-xs">
              {auditLogs.slice(0, 4).map((log) => (
                <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[var(--z-text)]">
                      {log.action} · <span className="font-normal">{log.targetName}</span>
                    </p>
                    <p className="text-[var(--z-text-muted)] mt-0.5">{log.summary}</p>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[var(--z-text-muted)] shrink-0">
                    {log.actorName} · {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </Surface>
        </>
      )}

      {/* =====================================================================
          RECRUITMENT
          ===================================================================== */}
      {activeRoute === 'mgmt-recruitment' && (
        <>
          <PageHeader
            title="Recruitment"
            subtitle="Review incoming Zenyth membership applications and linked identity intake records."
          />
          <div className="space-y-3">
            {recruitmentApps.map((app) => (
              <Surface
                key={app.id}
                padding="md"
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-sm font-semibold text-[var(--z-text)]">
                      {app.applicantName}
                    </h2>
                    <span className="font-mono-tabular text-xs text-[var(--z-text-muted)]">
                      Discord: {app.discordHandle} · Roblox: @{app.robloxHandle}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--z-text-muted)]">
                    {app.region} · {app.referral} · Submitted {app.submittedAt}
                  </p>
                  <p className="text-xs text-[var(--z-text-muted)]">{app.notes}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {app.status === 'Pending' ? (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        pill
                        onClick={() =>
                          setPendingConfirm({
                            title: 'Approve Recruitment Application',
                            affectedMember: `${app.applicantName} (@${app.robloxHandle})`,
                            intendedAction: 'Approve membership application',
                            consequence:
                              'Grants verified initiate standing and records approval in Audit Logs.',
                            confirmLabel: 'Approve Applicant',
                            onConfirm: (reason) =>
                              reviewRecruitmentApplication(app.id, 'Approved', reason),
                          })
                        }
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        pill
                        onClick={() =>
                          setPendingConfirm({
                            title: 'Decline Recruitment Application',
                            affectedMember: `${app.applicantName} (@${app.robloxHandle})`,
                            intendedAction: 'Decline membership application',
                            consequence: 'Closes the intake application with a logged review reason.',
                            confirmLabel: 'Decline Applicant',
                            danger: true,
                            onConfirm: (reason) =>
                              reviewRecruitmentApplication(app.id, 'Declined', reason),
                          })
                        }
                      >
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </Button>
                    </>
                  ) : (
                    <StatusText tone={app.status === 'Approved' ? 'positive' : 'accent'}>
                      {app.status}
                    </StatusText>
                  )}
                </div>
              </Surface>
            ))}
          </div>
        </>
      )}

      {/* =====================================================================
          MEMBER MANAGEMENT (Rank / Role / Suspend with Explicit Confirmation)
          ===================================================================== */}
      {activeRoute === 'mgmt-members' && (
        <>
          <PageHeader
            title="Member Management"
            subtitle="Searchable roster administration. Changing combat ranks, organizational roles, or membership status requires explicit confirmation and a logged audit reason."
          />

          <Surface padding="sm">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[var(--z-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Filter roster by name, UID, or role..."
                aria-label="Filter managed member roster"
                className="pl-10"
              />
            </div>
          </Surface>

          <Surface padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--z-border)] bg-[var(--z-surface-elevated)]/40 text-[11px] font-medium text-[var(--z-text-muted)]">
                    <th className="py-3 pl-5 pr-3">Member</th>
                    <th className="py-3 px-3">Combat Rank</th>
                    <th className="py-3 px-3">Role Assignment</th>
                    <th className="py-3 px-3">Standing</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--z-border)] text-xs">
                  {filteredMembers.map((m) => {
                    const draftRank = rankDrafts[m.id] ?? m.combatRank;
                    const draftRole = roleDrafts[m.id] ?? m.orgRole;
                    return (
                      <tr key={m.id} className="hover:bg-[var(--z-surface-elevated)]/40">
                        <td className="py-3.5 pl-5 pr-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar src={m.avatarUrl} name={m.displayName} size="xs" zoom={m.avatarZoom} />
                            <div>
                              <p className="text-sm font-semibold text-[var(--z-text)]">
                                {m.displayName}
                              </p>
                              <p className="font-mono-tabular text-[11px] text-[var(--z-text-muted)]">
                                {m.uid}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            <Select
                              aria-label={`Select combat rank for ${m.displayName}`}
                              value={draftRank}
                              onChange={(e) =>
                                setRankDrafts((prev) => ({
                                  ...prev,
                                  [m.id]: e.target.value as CombatRank,
                                }))
                              }
                              className="h-8 text-xs"
                            >
                              {RANK_ORDER.map((r) => (
                                <option key={r} value={r}>
                                  Rank {r}
                                </option>
                              ))}
                            </Select>
                            {draftRank !== m.combatRank && (
                              <Button size="sm" variant="primary" pill onClick={() => openRankConfirm(m)}>
                                Apply
                              </Button>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            <Select
                              aria-label={`Select role for ${m.displayName}`}
                              value={draftRole}
                              onChange={(e) =>
                                setRoleDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))
                              }
                              className="h-8 text-xs"
                            >
                              {[
                                'Initiate',
                                'Academy Trainee',
                                'Core Member',
                                'Academy Trainer',
                                'Rank Tester',
                                'Lead Tactician',
                                'Senior Member',
                              ].map((roleOpt) => (
                                <option key={roleOpt} value={roleOpt}>
                                  {roleOpt}
                                </option>
                              ))}
                            </Select>
                            {draftRole !== m.orgRole && (
                              <Button size="sm" variant="secondary" pill onClick={() => openRoleConfirm(m)}>
                                Save
                              </Button>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <StatusText
                            tone={
                              m.membershipStatus === 'Active'
                                ? 'positive'
                                : m.membershipStatus === 'Suspended'
                                ? 'accent'
                                : 'warning'
                            }
                          >
                            {m.membershipStatus}
                          </StatusText>
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right">
                          {m.id !== 'mem-rev' && m.membershipStatus !== 'Suspended' ? (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => openSuspendConfirm(m)}
                            >
                              Suspend
                            </Button>
                          ) : (
                            <span className="text-[var(--z-text-muted)]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Surface>
        </>
      )}

      {/* =====================================================================
          EVALUATIONS QUEUE
          ===================================================================== */}
      {activeRoute === 'mgmt-evaluations' && (
        <>
          <PageHeader
            title="Rank Evaluations"
            subtitle="Authorized Rank Tester queue for reviewing evaluation bouts and logging outcomes."
          />
          <div className="space-y-3">
            {evaluations.map((ev) => (
              <Surface
                key={ev.id}
                padding="md"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[var(--z-text)]">
                      {ev.memberName}
                    </span>
                    <RankEmblem rank={ev.currentRank} size="sm" />
                    <span className="text-xs text-[var(--z-text-muted)]">→</span>
                    <RankEmblem rank={ev.targetRank} size="sm" />
                  </div>
                  <p className="text-xs text-[var(--z-text-muted)]">
                    {ev.scheduledAt} · Tester: {ev.testerName}
                  </p>
                  <p className="text-xs text-[var(--z-text-muted)]">{ev.notes}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusText tone={ev.status === 'Completed' ? 'positive' : 'warning'}>
                    {ev.status}
                  </StatusText>
                  {ev.status !== 'Completed' && (
                    <Button
                      variant="primary"
                      size="sm"
                      pill
                      onClick={() =>
                        completeEvaluation(
                          ev.id,
                          'Completed',
                          'Verified evaluation session completed in demo queue.'
                        )
                      }
                    >
                      Mark Completed
                    </Button>
                  )}
                </div>
              </Surface>
            ))}
          </div>
        </>
      )}

      {/* =====================================================================
          EVENT MANAGEMENT
          ===================================================================== */}
      {activeRoute === 'mgmt-events' && (
        <>
          <PageHeader
            title="Event Management"
            subtitle="Monitor active tournament brackets, registration counts, and scheduling status."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((ev) => (
              <Surface key={ev.id} padding="md" className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[var(--z-text-muted)]">
                  <span>{ev.type}</span>
                  <StatusText tone={ev.status === 'Registration Open' ? 'positive' : 'neutral'}>
                    {ev.status}
                  </StatusText>
                </div>
                <h2 className="text-base font-semibold text-[var(--z-text)]">{ev.title}</h2>
                <p className="text-xs text-[var(--z-text-muted)]">
                  {ev.format} · {ev.participantsCount}/{ev.maxParticipants} entrants · {ev.dateLabel}
                </p>
              </Surface>
            ))}
          </div>
        </>
      )}

      {/* =====================================================================
          MERIT APPROVALS
          ===================================================================== */}
      {activeRoute === 'mgmt-merit' && (
        <>
          <PageHeader
            title="Merit Approvals"
            subtitle="Verify member quest proofs before crediting contribution records."
          />
          <div className="space-y-3">
            {meritSubmissions.map((sub) => (
              <Surface
                key={sub.id}
                padding="md"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[var(--z-text)]">
                    {sub.memberName} · {sub.questTitle}
                  </p>
                  <p className="font-mono-tabular text-xs text-[var(--z-text-muted)]">
                    Proof: {sub.proofReference} · Submitted {sub.submittedAt}
                  </p>
                  <p className="text-xs text-[var(--z-text-muted)]">{sub.notes}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {sub.status === 'Pending Review' ? (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        pill
                        onClick={() =>
                          setPendingConfirm({
                            title: 'Approve Merit Submission',
                            affectedMember: sub.memberName,
                            intendedAction: `Approve proof ${sub.proofReference}`,
                            consequence:
                              'Marks submission approved and appends a verification record to Audit Logs.',
                            confirmLabel: 'Approve Proof',
                            onConfirm: (reason) =>
                              reviewMeritSubmission(sub.id, 'Approved', reason),
                          })
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        pill
                        onClick={() =>
                          setPendingConfirm({
                            title: 'Return Merit Submission',
                            affectedMember: sub.memberName,
                            intendedAction: `Return proof ${sub.proofReference}`,
                            consequence: 'Marks submission returned so the member can attach valid proof.',
                            confirmLabel: 'Return Proof',
                            danger: true,
                            onConfirm: (reason) =>
                              reviewMeritSubmission(sub.id, 'Returned', reason),
                          })
                        }
                      >
                        Return
                      </Button>
                    </>
                  ) : (
                    <StatusText tone={sub.status === 'Approved' ? 'positive' : 'accent'}>
                      {sub.status}
                    </StatusText>
                  )}
                </div>
              </Surface>
            ))}
          </div>
        </>
      )}

      {/* =====================================================================
          REWARD MANAGEMENT
          ===================================================================== */}
      {activeRoute === 'mgmt-rewards' && (
        <>
          <PageHeader
            title="Reward Management"
            subtitle="Review and authorize official reward ledger states. Disbursements are logged with full administrative accountability."
          />
          <div className="space-y-3">
            {rewards.map((rec) => {
              const nextStatus: RewardRecord['status'] | null =
                rec.status === 'Pending'
                  ? 'Approved'
                  : rec.status === 'Approved'
                  ? 'Paid'
                  : null;
              return (
                <Surface
                  key={rec.id}
                  padding="md"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[var(--z-text)]">{rec.title}</p>
                    <p className="font-mono-tabular text-xs text-[var(--z-text-muted)]">
                      {rec.referenceCode} · {rec.amountLabel} · {rec.source}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <StatusText
                      tone={
                        rec.status === 'Paid'
                          ? 'positive'
                          : rec.status === 'Approved'
                          ? 'neutral'
                          : 'warning'
                      }
                    >
                      {rec.status}
                    </StatusText>
                    {nextStatus && (
                      <Button
                        variant="primary"
                        size="sm"
                        pill
                        onClick={() =>
                          setPendingConfirm({
                            title: `Mark Reward as ${nextStatus}`,
                            affectedMember: `${rec.referenceCode} (${rec.amountLabel})`,
                            intendedAction: `Transition reward status from ${rec.status} to ${nextStatus}`,
                            consequence:
                              'Updates the member rewards ledger and permanently logs this authorization in Audit Logs.',
                            confirmLabel: `Mark ${nextStatus}`,
                            onConfirm: (reason) => updateRewardStatus(rec.id, nextStatus, reason),
                          })
                        }
                      >
                        Mark {nextStatus}
                      </Button>
                    )}
                  </div>
                </Surface>
              );
            })}
          </div>
        </>
      )}

      {/* =====================================================================
          AUDIT LOGS
          ===================================================================== */}
      {activeRoute === 'mgmt-audit' && (
        <>
          <PageHeader
            title="Audit Logs"
            subtitle="Immutable accountability ledger recording staff member, target record, timestamp, changes, and documented reason."
          />

          <Surface padding="sm">
            <div className="relative">
              <FileSearch
                className="w-4 h-4 text-[var(--z-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Search by actor, target, action, or reason..."
                aria-label="Search audit logs"
                className="pl-10"
              />
            </div>
          </Surface>

          <Surface padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--z-border)] bg-[var(--z-surface-elevated)]/40 text-[11px] font-medium text-[var(--z-text-muted)]">
                    <th className="py-3 pl-5 pr-3">Timestamp</th>
                    <th className="py-3 px-3">Staff Actor</th>
                    <th className="py-3 px-3">Action & Target</th>
                    <th className="py-3 pl-3 pr-5">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--z-border)] text-xs">
                  {filteredAudit.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[var(--z-surface-elevated)]/40">
                      <td className="py-3.5 pl-5 pr-3 font-mono-tabular text-[var(--z-text-muted)] whitespace-nowrap">
                        {entry.timestamp}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-semibold text-[var(--z-text)]">{entry.actorName}</span>
                        <span className="block text-[11px] text-[var(--z-text-muted)]">
                          {entry.actorRole}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-[var(--z-text)]">
                          {entry.action} — {entry.targetName}
                        </p>
                        <p className="text-[var(--z-text-muted)] mt-0.5">{entry.summary}</p>
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-[var(--z-text-muted)] max-w-xs">
                        {entry.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Surface>
        </>
      )}

      {/* Explicit Confirmation Modal for Sensitive Administrative Actions */}
      <ConfirmSensitiveDialog
        open={Boolean(pendingConfirm)}
        onClose={() => setPendingConfirm(null)}
        title={pendingConfirm?.title ?? ''}
        affectedMember={pendingConfirm?.affectedMember ?? ''}
        intendedAction={pendingConfirm?.intendedAction ?? ''}
        consequence={pendingConfirm?.consequence ?? ''}
        confirmLabel={pendingConfirm?.confirmLabel ?? 'Confirm'}
        danger={pendingConfirm?.danger}
        onConfirm={(reason) => {
          pendingConfirm?.onConfirm(reason);
        }}
      />
    </div>
  );
}
