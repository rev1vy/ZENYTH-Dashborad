import type { Dashboard, Member, GameEvent } from "./data"
import { demo } from "./demo-fixtures"
import { liveRegistry } from "./live"

type Standing = Pick<Member, "rank" | "ladder" | "placement"> & { memberId: string }
type Mode = "demo" | "live"
type RyujinRecords = Pick<
  Dashboard,
  | "me"
  | "roster"
  | "news"
  | "activity"
  | "community"
  | "challenges"
  | "tournaments"
  | "wars"
  | "quests"
  | "timeline"
  | "ledger"
  | "weeklyMerit"
  | "divisionScores"
>
export interface ZenythServiceRegistry {
  ryujin: {
    mode: Mode
    snapshot(): Promise<RyujinRecords>
    listEvents(): Promise<GameEvent[]>
    registerForEvent(id: GameEvent["id"]): Promise<boolean>
    withdrawFromEvent(id: GameEvent["id"]): Promise<boolean>
    subscribe?(refresh: () => void): () => void
    standings(): Promise<Standing[]>
  }
  presence: {
    mode: Mode
    snapshot(): Promise<
      Pick<Dashboard, "online" | "voice"> & { members: Pick<Member, "id" | "status" | "avatarUrl">[] }
    >
  }
  economy: { mode: Mode }
}

export function createServiceRegistry(apiBase = ""): ZenythServiceRegistry {
  if (apiBase) return liveRegistry(apiBase)
  const changes = new EventTarget()
  const events = demo.events.map((event) => ({ ...event }))
  function signup(id: GameEvent["id"], registered: boolean) {
    const event = events.find((e) => e.id === id && !e.cancelled)
    if (!event) return false
    event.registered = registered
    changes.dispatchEvent(new Event("refresh"))
    return true
  }
  return {
    ryujin: {
      mode: "demo",
      subscribe(refresh) {
        changes.addEventListener("refresh", refresh)
        return () => changes.removeEventListener("refresh", refresh)
      },
      snapshot: async () => demo,
      listEvents: async () => events.map((e) => ({ ...e })),
      registerForEvent: async (id) => signup(id, true),
      withdrawFromEvent: async (id) => signup(id, false),
      standings: async () => demo.roster.map(({ id, rank, ladder }) => ({ memberId: id, rank, ladder })),
    },
    presence: {
      mode: "demo",
      snapshot: async () => ({ online: demo.online, voice: demo.voice, members: demo.roster }),
    },
    economy: { mode: "demo" },
  }
}
const base =
  document.querySelector<HTMLMetaElement>('meta[name="zenyth-api"]')?.content.trim() ||
  import.meta.env.VITE_ZENYTH_API_BASE ||
  ""
export const apiBase = base.replace(/\/+$/, "")
export const services = createServiceRegistry(apiBase)
export async function loadDashboard(registry: ZenythServiceRegistry): Promise<Dashboard> {
  const { ryujin, presence } = registry
  const [records, events, live, standings] = await Promise.all([
    ryujin.snapshot(),
    ryujin.listEvents(),
    presence.snapshot(),
    ryujin.standings(),
  ])
  const { departments, legacy, memes } = records.community
  const lists = [
    records.roster,
    records.news,
    records.activity,
    records.ledger,
    records.quests,
    records.timeline,
    records.tournaments,
    records.wars,
    records.challenges,
    departments,
    legacy,
    memes,
    live.members,
    events,
    standings,
  ]
  if (
    !lists.every(Array.isArray) ||
    !records.me.id ||
    records.roster.some((m) => typeof m.id !== "string" || !m.name || !m.rank || !m.ladder) ||
    events.some(
      (e) =>
        (typeof e.id !== "string" && !Number.isSafeInteger(e.id)) ||
        !e.name ||
        (ryujin.mode === "live" && (!e.startsAt || !Number.isFinite(Date.parse(e.startsAt)))),
    ) ||
    departments.some((d) => !Array.isArray(d.docs)) ||
    records.tournaments.some(
      (t) => !Array.isArray(t.rounds) || t.rounds.some((r) => !Array.isArray(r.matches)),
    )
  )
    throw new Error("invalid member data")
  const states = new Map(live.members.map((m) => [m.id, m]))
  const positions = new Map(standings.map((s) => [s.memberId, s]))
  const roster = records.roster.map((member) => {
    const state = states.get(member.id)
    const standing = positions.get(member.id)
    return {
      ...member,
      status: state?.status ?? member.status,
      avatarUrl: state?.avatarUrl ?? member.avatarUrl,
      rank: standing?.rank ?? member.rank,
      ladder: standing?.ladder ?? member.ladder,
      placement: standing?.placement ?? member.placement,
    }
  })
  const me = roster.find((m) => m.id === records.me.id)
  if (!me) throw Error("missing member")
  return {
    ...records,
    roster,
    me: { ...records.me, ...me, membership: me.membership ?? records.me.membership },
    events,
    online: live.online,
    voice: live.voice,
  }
}
