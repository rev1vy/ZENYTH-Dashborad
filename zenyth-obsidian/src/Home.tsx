import { useEffect, useState } from "react"
import {
  Activity,
  ArrowUpRight,
  ChevronDown,
  CalendarDays,
  Check,
  Clock3,
  Megaphone,
  ScrollText,
  Swords,
  Timer,
  Trophy,
} from "lucide-react"
import {
  link,
  pick,
  greetings,
  eventTarget,
  memberById,
  schedule,
  formattedTime,
  type Dashboard,
  type Member,
  type GameEvent,
  type Page,
} from "./data"
import { services } from "./registry"
import { Avatar } from "./Art"
import { ApprovedCard, Nameplate } from "./OverviewArt"
import { Disclosure, Panel } from "./ui"

export function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}
function Countdown({ trial, now }: { trial: GameEvent; now: Date }) {
  const target = schedule([trial], now)[0]?.date
  if (!target) return null
  const s = Math.ceil((target.getTime() - now.getTime()) / 1000)
  const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
  return (
    <div className="trial-line">
      <Timer size={18} />
      <span>{trial.name.toLowerCase()} in</span>
      <a
        href={link("Home", "Events")}
        data-reveal={eventTarget(trial)}
        title={target.toLocaleString()}
        className="digits"
        aria-label={
          trial.name +
          " countdown, " +
          parts[0] +
          " days " +
          parts[1] +
          " hours " +
          parts[2] +
          " minutes " +
          parts[3] +
          " seconds"
        }
      >
        {parts.map((n, i) => (
          <span key={i}>
            <b>{String(n).padStart(2, "0")}</b>
            <small>{["d", "h", "m", "s"][i]}</small>
          </span>
        ))}
      </a>
    </div>
  )
}

function Welcome({ data }: { data: Dashboard }) {
  const now = useClock()
  const [quip] = useState(() =>
    pick(now.getHours() < 5 ? ["go to sleep dawg.", "the council is probably asleep."] : greetings),
  )
  return (
    <div className="welcome enter">
      <h1 aria-label={"Welcome back, " + data.me.name + "."}>
        welcome back,
        <Nameplate name={data.me.name} />
      </h1>
      <p className="quip">{quip}</p>
      {schedule(data.events, now)
        .filter((e) => e.trial)
        .slice(0, 1)
        .map((e) => (
          <Countdown key={e.id} trial={e} now={now} />
        ))}
      <div className="actions">
        <a className="btn primary" href={link("Competitive", "Challenges")}>
          <Swords />
          request a challenge
        </a>
        <a className="btn" href={link("Progression", "Quests")}>
          <ScrollText />
          your quests
        </a>
      </div>
    </div>
  )
}

// Both the landing page and the signed-in member's profile use the locked artwork.
function IdentityCard({ member, openProfile }: { member: Member; openProfile?: () => void }) {
  return <ApprovedCard member={member} openProfile={openProfile} />
}

type Stat = { label: string; value: string | number; href: string }
export function Stats({ data }: { data: Dashboard }) {
  const stats: Stat[] = [
    {
      label: "combat rank",
      value: data.me.rank,
      href: link("Competitive"),
    },
    { label: "ladder", value: data.me.ladder, href: link("Competitive", "Leaderboards") },
    {
      label: "Merit",
      value: data.me.merit,
      href: link("Progression", "Merit"),
    },
    {
      label: "active quests",
      value: data.quests.filter((q) => q.done < q.goal).length,
      href: link("Progression", "Quests"),
    },
    {
      label: "online members",
      value: data.online,
      href: link("Community"),
    },
  ]
  return (
    <div className="stat-strip plate enter">
      <div className="readings">
        {stats.map((s) => (
          <a href={s.href} key={s.label}>
            <span>{s.label}</span>
            <b>{s.value}</b>
          </a>
        ))}
      </div>
      <div className="personal">
        <a className="text-link" href={link("Progression", "Merit")}>
          recent merit <ArrowUpRight />
        </a>
        {data.ledger
          .slice(0, -1)
          .slice(0, 2)
          .map(([name, amount]) => (
            <a key={name} href={link("Progression", "Merit")} data-reveal={"ledger-" + name}>
              <span>{name.toLowerCase()}</span>
              <b>
                {amount > 0 ? "+" : ""}
                {amount}
              </b>
            </a>
          ))}
        {data.ledger.length < 2 && <small>nothing here yet.</small>}
      </div>
    </div>
  )
}

export type OpenMember = (member: Member) => void

function PopTitle({ text, name }: { text: string; name?: string }) {
  return (
    <span className="pop-title">
      {name && (
        <>
          <strong className="pop-word">{name}</strong>{" "}
        </>
      )}
      {text.split(/(\s+)/).map((part, i) =>
        i % 2 ? (
          part
        ) : (
          <span className="pop-word" key={i}>
            {part}
          </span>
        ),
      )}
    </span>
  )
}

const casualTitle = (s: string) => s.toLowerCase().replace(/\bmvp\b/g, "MVP")

function NewsBody({ data, article }: { data: Dashboard; article: Dashboard["news"][number] }) {
  const associated = data.events.find((e) => e.id === article.eventId && !e.cancelled)
  return (
    <>
      <p>{article.text}</p>
      {associated && (
        <a className="text-link" href={link("Home", "Events")} data-reveal={eventTarget(associated)}>
          {casualTitle(associated.name)} <ArrowUpRight />
        </a>
      )}
    </>
  )
}

function News({ data, compact }: { data: Dashboard; compact: boolean }) {
  if (!compact)
    return (
      <Panel className="detail-list">
        {!data.news.length && <p>no announcements yet.</p>}
        {data.news.map((n, i) => (
          <article
            key={n.id}
            tabIndex={-1}
            id={encodeURIComponent("news-" + n.id)}
            className={i === 0 ? "feature print" : undefined}
          >
            <div className="caption">
              {n.category} · {n.time}
            </div>
            <h2>{casualTitle(n.title)}</h2>
            <NewsBody data={data} article={n} />
          </article>
        ))}
      </Panel>
    )
  return (
    <Panel title="announcements" icon={Megaphone} href={link("Home", "Announcements")}>
      {!data.news.length && <p>no announcements yet.</p>}
      {data.news.map((n) => (
        <Disclosure
          key={n.id}
          label={
            <>
              <PopTitle text={casualTitle(n.title)} />
              <time>{n.time}</time>
            </>
          }
        >
          <a className="text-link" href={link("Home", "Announcements")} data-reveal={"news-" + n.id}>
            read announcement <ArrowUpRight />
          </a>
          <NewsBody data={data} article={n} />
        </Disclosure>
      ))}
    </Panel>
  )
}
function Registration({ event }: { event: GameEvent }) {
  const [registered, setRegistered] = useState(event.registered)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  async function change() {
    setPending(true)
    setError(false)
    try {
      const ok = await (registered
        ? services.ryujin.withdrawFromEvent(event.id)
        : services.ryujin.registerForEvent(event.id))
      if (ok) setRegistered(!registered)
      else setError(true)
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="actions">
      <button className="btn" disabled={pending} onClick={change}>
        {pending ? "saving…" : registered ? "withdraw" : "register"}
      </button>
      {registered && <small>registered</small>}
      {error && <small role="alert">couldn’t confirm registration. try again.</small>}
      {event.sourceUrl && (
        <a className="text-link" href={event.sourceUrl}>
          open in discord <ArrowUpRight />
        </a>
      )}
    </div>
  )
}
export function Events({ data, compact = false }: { data: Dashboard; compact?: boolean }) {
  const now = useClock()
  const [expanded, setExpanded] = useState<GameEvent["id"]>()
  const upcoming = schedule(data.events, now)
  return (
    <Panel
      className={compact ? "" : "schedule"}
      title={compact ? "upcoming events" : undefined}
      icon={CalendarDays}
      href={compact ? link("Home", "Events") : undefined}
    >
      {!upcoming.length && <p>nothing on the calendar yet.</p>}
      {upcoming.slice(0, compact ? 3 : undefined).map((item, i) => {
        const { date, name } = item
        const when = date.toLocaleDateString("en-US", { weekday: "short" }) + " · " + formattedTime(date)
        const label = (
          <>
            <span className="calendar">
              <small>{date.toLocaleString("en-US", { month: "short" })}</small>
              {date.getDate()}
            </span>
            <span className="event-name">
              {compact ? <PopTitle text={casualTitle(name)} /> : casualTitle(name)}
              <time>{when}</time>
            </span>
          </>
        )
        return compact ? (
          <Disclosure key={item.id} label={label}>
            <p>{item.description}</p>
            <a href={link("Home", "Events")} data-reveal={eventTarget(item)} className="text-link">
              event details <ArrowUpRight />
            </a>
          </Disclosure>
        ) : (
          <article key={item.id} className={i === 0 ? "event feature print" : "event"}>
            <div>
              <button
                className="event-trigger"
                id={encodeURIComponent(eventTarget(item))}
                aria-expanded={expanded === item.id}
                onClick={() => setExpanded(expanded === item.id ? undefined : item.id)}
              >
                {label}
                <ChevronDown size={19} />
              </button>
            </div>
            <div className="event-details">
              <p>{item.description}</p>
              {expanded === item.id && (
                <div className="event-extra">
                  <time dateTime={date.toISOString()}>
                    {date.toLocaleString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                      timeZoneName: "short",
                    })}
                  </time>
                  {item.trial && (
                    <a className="text-link" href={link("Competitive", "Tournaments")}>
                      tournaments <ArrowUpRight />
                    </a>
                  )}
                  <Registration event={item} key={String(item.registered)} />
                </div>
              )}
            </div>
          </article>
        )
      })}
      {!compact && (
        <small className="timezone">
          <Clock3 size={14} />
          all times are local to you.
        </small>
      )}
    </Panel>
  )
}
function Feed({
  data,
  compact,
  openMember,
}: {
  data: Dashboard
  compact: boolean
  openMember: OpenMember
}) {
  const records = compact
    ? data.activity.slice(0, 3)
    : data.activity.filter((item) => item.memberId === data.me.id)
  return (
    <Panel
      className={compact ? "" : "activity-stream"}
      title={compact ? "recent activity" : undefined}
      icon={Activity}
      href={compact ? link("Home", "Activity") : undefined}
    >
      {!records.length && <p>quiet in here.</p>}
      {records.map((a) => {
        const member = memberById(data, a.memberId)
        const name = member?.name ?? "member"
        return (
          <button
            key={a.id}
            className="feed-row"
            disabled={!member}
            onClick={() => member && openMember(member)}
          >
            <Avatar name={name} url={member?.avatarUrl} />
            {compact ? (
              <PopTitle name={name} text={a.action} />
            ) : (
              <span>
                <strong>{name}</strong> {a.action}
              </span>
            )}
            <time>{a.time}</time>
          </button>
        )
      })}
    </Panel>
  )
}

export function Home({
  data,
  page,
  openMember,
}: {
  data: Dashboard
  page: Page
  openMember: OpenMember
}) {
  if (page === "Announcements") return <News data={data} compact={false} />
  if (page === "Events") return <Events data={data} />
  if (page === "Activity") return <Feed data={data} compact={false} openMember={openMember} />
  return (
    <>
      <section className="hero">
        <Welcome data={data} />
        <IdentityCard member={data.me} openProfile={() => openMember(data.me)} />
      </section>
      <div className="editorial-grid">
        <Stats data={data} />
        <News data={data} compact />
        <Events data={data} compact />
        <Feed data={data} compact openMember={openMember} />
      </div>
    </>
  )
}

export function Profile({ member, data }: { member: Member; data: Dashboard }) {
  const [egg, setEgg] = useState(0)
  if (member.id === data.me.id)
    return (
      <>
        <IdentityCard member={member} />
        <div className="profile-links">
          <a href={link("Competitive")} data-reveal={"rank-" + data.me.rank}>
            ladder · {member.ladder}
          </a>
          <a href={link("Community", "Divisions")} data-reveal={"division-" + member.division}>
            {member.division}
          </a>
          <a href={link("Progression", "Merit")}>merit · {member.merit}</a>
        </div>
        <button className="timeline-label" onClick={() => setEgg(egg + 1)}>
          <Trophy size={16} />
          member history
        </button>
        <ol className="timeline">
          {data.timeline.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        {egg >= 5 && (
          <p className="easter">
            <Check size={15} /> Spud of Destiny · certified grass avoider
          </p>
        )}
      </>
    )
  return (
    <div className="person">
      <IdentityCard member={member} />
      <h2>{member.name}</h2>
      <p>{member.status}</p>
      <dl>
        {[
          ["division", member.division, link("Community", "Divisions"), "division-" + member.division],
          [
            "department",
            member.department,
            link("Community", "Departments"),
            "department-" + member.department,
          ],
          ["ladder", member.ladder, link("Competitive"), "rank-" + member.rank],
          ["merit", String(member.merit), link("Competitive", "Leaderboards"), "standing-" + member.id],
        ].map(([key, value, href, target]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>
              <a className="text-link" href={href} data-reveal={target}>
                {value} <ArrowUpRight />
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
