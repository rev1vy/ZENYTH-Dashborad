export const sections = {
  Home: ["Overview", "Announcements", "Events", "Activity"],
  Competitive: ["Rankings", "Leaderboards", "Challenges", "Tournaments", "Wars"],
  Community: ["Members", "Divisions", "Departments", "Hall of Legends", "Memes"],
  Progression: ["Overview", "Merit", "Quests", "Achievements", "Rewards"],
} as const
export type Section = keyof typeof sections
export type Page = (typeof sections)[Section][number]
export type Route = { section: Section; page: Page }

export function link<S extends Section>(section: S, page?: (typeof sections)[S][number]) {
  return (
    "#" +
    section.toLowerCase() +
    (page && page !== sections[section][0]
      ? "/" + (page === "Hall of Legends" ? "hall-of-legends" : page.toLowerCase().replaceAll(" ", "-"))
      : "")
  )
}
export function parseHash(hash: string): Route {
  const section =
    (Object.keys(sections) as Section[]).find((s) => link(s) === hash.split("/")[0]) ?? "Home"
  const page = sections[section].find((p) => link(section, p) === hash) ?? sections[section][0]
  return { section, page }
}

export const pageLabel = (page: Page) => (page === "Hall of Legends" ? "Hall of Fame" : page)
export const pick = (items: string[]) => items[Math.floor(Math.random() * items.length)]
export const greetings = [
  "bro finally logged in.",
  "the training arc continues.",
  "look who survived the tutorial.",
  "the council is probably asleep.",
  "one more game, apparently.",
  "grass can wait.",
]
export const emptyJokes = ["bro does not exist.", "check the spelling, dawg.", "must be touching grass."]

export function nextEvent(weekday: number, hour: number, now = new Date()) {
  const date = new Date(now)
  date.setHours(hour, 0, 0, 0)
  date.setDate(date.getDate() + ((weekday - date.getDay() + 7) % 7))
  if (date <= now) date.setDate(date.getDate() + 7)
  return date
}
export const trial = {
  id: 1,
  trial: true,
  name: "Weekly Trial",
  weekday: 6,
  hour: 18,
  description:
    "Rank A takes the floor. Check the bracket before warmup, then join the Training voice room for check-in.",
}
export type EventId = string | number
export type GameEvent = {
  id: EventId
  name: string
  description: string
  startsAt?: string
  cancelled?: boolean
  trial?: boolean
  registered?: boolean
  sourceUrl?: string
} & ({ startsAt: string } | { weekday: number; hour: number; startsAt?: never })
export function schedule(events: GameEvent[], now: Date) {
  return events
    .filter((event) => !event.cancelled)
    .map((event) => ({
      ...event,
      date: "weekday" in event ? nextEvent(event.weekday, event.hour, now) : new Date(event.startsAt),
    }))
    .filter((event) => event.date > now)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
}
export function formattedTime(date: Date) {
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
}
export type Member = {
  id: string
  avatarUrl?: string
  membership?: string
  rank: string
  placement?: number
  name: string
  status: string
  division: string
  department: string
  merit: number
  ladder: string
}
export type Identity = Member & { id: string; membership: string; rank: string }
export type NewsItem = {
  id: string
  eventId?: EventId
  title: string
  time: string
  category: string
  text: string
}
export type Quest = { name: string; period: string; done: number; goal: number; description: string }
export type Activity = { id: string; memberId: string; action: string; time: string }
export interface Dashboard {
  me: Identity
  roster: Member[]
  online: number
  voice: number
  news: NewsItem[]
  events: GameEvent[]
  activity: Activity[]
  quests: Quest[]
  divisionScores: [string, number][]
  timeline: string[]
  ledger: [string, number][]
  weeklyMerit: number
  community: CommunityRecords
  challenges: Challenge[]
  tournaments: Tournament[]
  wars: War[]
}

export type Challenge = {
  id: string
  opponentId: string
  status: string
  startsAt?: string
  sourceUrl?: string
}
export type Tournament = {
  id: string
  name: string
  eventId?: EventId
  rounds: {
    name: string
    matches: { id: string; players: [string | null, string | null]; result?: string }[]
  }[]
}
export type War = { id: string; opponent: string; date: string; completed: boolean; result?: string }
export type CommunityRecords = {
  departments: {
    name: string
    description: string
    docs: { id: string; title: string; summary?: string; url?: string }[]
  }[]
  legacy: {
    id: string
    tab: "hall of fame" | "championships" | "history"
    title: string
    memberId: string
    suggestionsUrl?: string
    originalPostUrl?: string
  }[]
  memes: { id: string; authorId: string; caption: string; mediaUrl: string; sourceUrl?: string }[]
}
export const eventTarget = (event: GameEvent) => "event-" + event.id
export const memberById = (data: Dashboard, id: string) => data.roster.find((m) => m.id === id)
