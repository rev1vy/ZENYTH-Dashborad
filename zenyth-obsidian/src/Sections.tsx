import { useState } from "react"
import {
  ArrowUpRight,
  Award,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Flag,
  Gift,
  History,
  Medal,
  Search,
  Shield,
  Smile,
  Swords,
  Trophy,
  Users,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Avatar } from "./Art"
import { services } from "./registry"
import { type OpenMember } from "./Home"
import {
  memberById,
  eventTarget,
  link,
  emptyJokes,
  pick,
  type Dashboard,
  type Member,
  type Page,
} from "./data"
import { Disclosure, Empty, Panel, Modal } from "./ui"

type PageProps = { data: Dashboard; page: Page; openMember: OpenMember }

function List({
  members,
  openMember,
  mode = "status",
  meId,
}: {
  members: Member[]
  meId?: string
  openMember: OpenMember
  mode?: "ladder" | "merit" | "status"
}) {
  return (
    <ol className="directory" data-mode={mode}>
      {members.map((m, i) => (
        <li key={m.id}>
          <button
            id={mode === "merit" ? "standing-" + m.id : undefined}
            className={m.id === meId ? "me" : ""}
            onClick={() => openMember(m)}
          >
            {mode !== "status" && <b>{mode === "ladder" ? m.ladder : (m.placement ?? i + 1)}</b>}
            <Avatar name={m.name} url={m.avatarUrl} />
            <span>
              {m.name}
              <small>{mode === "merit" ? "rank " + m.rank : m.division}</small>
            </span>
            <span className="aside" data-status={mode === "status" ? m.status : undefined}>
              {mode === "status" ? m.status : mode === "merit" ? m.merit + " merit" : m.department}
            </span>
            <ChevronRight size={16} />
          </button>
        </li>
      ))}
    </ol>
  )
}

function CombatChallengesSection({ data, openMember }: Pick<PageProps, "data" | "openMember">) {
  const draftKey = services.ryujin.mode === "demo" ? "zenyth:challenge" : "zenyth:challenge:" + data.me.id
  const targets = data.roster.filter(
    (m) =>
      m.rank === data.me.rank && m.ladder.localeCompare(data.me.ladder, undefined, { numeric: true }) < 0,
  )
  const [opponent, setOpponent] = useState(() => {
    try {
      const draft = localStorage.getItem(draftKey)
      return targets.find((m) => m.id === draft || m.name === draft)?.id ?? ""
    } catch {
      return ""
    }
  })
  const [saved, setSaved] = useState(Boolean(opponent))
  const [storage, setStorage] = useState(true)
  function save(id: string) {
    try {
      if (id) localStorage.setItem(draftKey, id)
      else localStorage.removeItem(draftKey)
    } catch {
      setStorage(false)
    }
    setOpponent(id)
    setSaved(!!id)
  }
  return (
    <div className="pair">
      <Panel title="request a challenge" icon={Swords}>
        <p>
          pick someone above{" "}
          <a className="inline-link" href={link("Competitive")}>
            {data.me.ladder}
          </a>{" "}
          in rank {data.me.rank}.
        </p>
        {targets.length === 0 && <p>no one above you in this rank.</p>}
        {targets.map((m) => (
          <button
            key={m.id}
            aria-pressed={opponent === m.id}
            className="opponent"
            onClick={() => {
              if (!saved || m.id !== opponent) {
                setOpponent(m.id)
                setSaved(false)
              }
            }}
          >
            <Avatar name={m.name} url={m.avatarUrl} />
            {m.name}
            <span>{m.ladder}</span>
            {opponent === m.id && <CircleCheck size={17} />}
          </button>
        ))}
        <div className="actions">
          {saved ? (
            <button className="btn" onClick={() => save("")}>
              clear draft
            </button>
          ) : (
            <button className="btn primary" disabled={!opponent} onClick={() => save(opponent)}>
              save draft
            </button>
          )}
          {targets
            .filter((m) => m.id === opponent)
            .map((m) => (
              <button key={m.id} className="text-link" onClick={() => openMember(m)}>
                {m.name} <ArrowUpRight />
              </button>
            ))}
        </div>
        <small className="note" role="status">
          {saved
            ? "draft against " +
              memberById(data, opponent)?.name +
              " saved " +
              (storage ? "on this device." : "for this visit.")
            : "drafts stay on this device."}{" "}
          nothing gets sent.
        </small>
      </Panel>
      <Panel className="feature print rules-panel" title="your challenges" icon={Shield}>
        {!data.challenges.length && <p>no challenges yet. unusually peaceful.</p>}
        {data.challenges.map((challenge) => {
          const rival = memberById(data, challenge.opponentId)
          return (
            <div key={challenge.id} className="record duel">
              {rival && <Avatar name={rival.name} url={rival.avatarUrl} />}
              <div>
                <strong>{rival?.name ?? "opponent tbd"}</strong>
                <p>
                  {challenge.status.toLowerCase()} ·{" "}
                  {challenge.startsAt ? new Date(challenge.startsAt).toLocaleString() : "time tbd"}
                </p>
                {challenge.sourceUrl && (
                  <a className="text-link" href={challenge.sourceUrl}>
                    open in discord <ArrowUpRight />
                  </a>
                )}
              </div>
            </div>
          )
        })}
        <h3 className="caption">challenge rules</h3>
        <ol className="rules">
          <li>up to two players a week, in your own rank.</li>
          <li>wait for leadership to approve it. play Monday to Friday.</li>
          <li>win and you swap spots. lose and you both stay put.</li>
        </ol>
        <a href={link("Competitive", "Leaderboards")} className="text-link">
          view leaderboards <ArrowUpRight />
        </a>
      </Panel>
    </div>
  )
}

export function Competitive({ data, page, openMember }: PageProps) {
  const [rank, setRank] = useState(data.me.rank)
  if (page === "Challenges") return <CombatChallengesSection data={data} openMember={openMember} />
  if (page === "Wars")
    return (
      <div className="pair">
        {[false, true].map((completed) => (
          <Panel key={String(completed)} title={completed ? "completed" : "upcoming"} icon={Flag}>
            {data.wars
              .filter((w) => w.completed === completed)
              .map((w) => (
                <div className="record war" key={w.id}>
                  <time dateTime={w.date}>
                    {new Date(w.date + "T12:00:00").toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                  <strong>vs {w.opponent}</strong>
                  {completed && <p>{w.result ?? "result pending"}</p>}
                </div>
              ))}
            {!data.wars.some((w) => w.completed === completed) && <p>no wars yet.</p>}
          </Panel>
        ))}
      </div>
    )
  if (page === "Tournaments") return <Tournaments data={data} />
  if (page === "Rankings")
    return (
      <div className="pair">
        <Panel title="combat ranks" icon={Shield}>
          <div className="choices">
            {["X", "SSS", "SS", "S", "A", "B", "C", "D"].map((r) => (
              <button id={"rank-" + r} key={r} aria-pressed={r === rank} onClick={() => setRank(r)}>
                {r}
              </button>
            ))}
          </div>
          {data.roster.some((m) => m.rank === rank) ? (
            <List
              members={data.roster
                .filter((m) => m.rank === rank)
                .sort((a, b) => a.ladder.localeCompare(b.ladder, undefined, { numeric: true }))}
              mode="ladder"
              meId={data.me.id}
              openMember={openMember}
            />
          ) : (
            <Empty icon={Trophy} title={"rank " + rank} text="no players in this rank yet." />
          )}
        </Panel>
        <Panel title="your standing" icon={Trophy} className="feature print standing">
          <div className="highlight">
            <button onClick={() => setRank(data.me.rank)} aria-label={"show rank " + data.me.rank}>
              <strong>{data.me.ladder}</strong>
            </button>
          </div>
          <p>
            you're #{data.me.ladder.slice(1)} in rank {data.me.rank}.
          </p>
          <a className="btn primary" href={link("Competitive", "Challenges")}>
            <Swords />
            request a challenge
          </a>
        </Panel>
      </div>
    )
  const leaders = [...data.roster]
    .sort((a, b) => (a.placement ?? Infinity) - (b.placement ?? Infinity))
    .slice(0, 10)
  return (
    <Panel>
      <List members={leaders} mode="merit" meId={data.me.id} openMember={openMember} />
    </Panel>
  )
}

function Tournaments({ data }: { data: Dashboard }) {
  const [selected, setSelected] = useState("")
  const chosen = data.tournaments.find((t) => t.id === selected) ?? data.tournaments[0]
  if (!chosen)
    return (
      <Panel>
        <p>no tournaments yet.</p>
      </Panel>
    )
  return (
    <>
      {data.tournaments.length > 1 && (
        <div className="choices">
          {data.tournaments.map((t) => (
            <button key={t.id} aria-pressed={t === chosen} onClick={() => setSelected(t.id)}>
              {t.name.toLowerCase()}
            </button>
          ))}
        </div>
      )}
      <TournamentBracketView data={data} tournament={chosen} />
    </>
  )
}
function TournamentBracketView({
  data,
  tournament,
}: {
  data: Dashboard
  tournament: Dashboard["tournaments"][number]
}) {
  const event = data.events.find((e) => e.id === tournament.eventId && !e.cancelled)
  return (
    <Panel className="tournament" title={tournament.name.toLowerCase()} icon={Trophy}>
      <div className="bracket">
        {!tournament.rounds.length && <p>matchups pending.</p>}
        {tournament.rounds.map((round, index) => (
          <section key={round.name} className="round">
            <h3 className="caption">{round.name}</h3>
            <div className="matches">
              {round.matches.map((match) => (
                <div
                  className="match"
                  key={match.id}
                  data-paired={round.matches.length === tournament.rounds[index + 1]?.matches.length * 2}
                >
                  {match.players.map((id, slot) => {
                    const player = id ? memberById(data, id) : undefined
                    return (
                      <div className="competitor" key={slot}>
                        {player ? (
                          <>
                            <Avatar name={player.name} url={player.avatarUrl} />
                            <strong>{player.name}</strong>
                            <small>{player.ladder}</small>
                          </>
                        ) : (
                          <>
                            <span className="avatar monogram">?</span>
                            <span>pending</span>
                          </>
                        )}
                      </div>
                    )
                  })}
                  <small>{match.result ?? "result pending"}</small>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      {event && (
        <a className="text-link" href={link("Home", "Events")} data-reveal={eventTarget(event)}>
          event details <ArrowUpRight />
        </a>
      )}
    </Panel>
  )
}

export function Community({ data, page, openMember }: PageProps) {
  const [tab, setTab] = useState("hall of fame")
  const [query, setQuery] = useState("")
  const [message] = useState(() => pick(emptyJokes))
  const filtered = data.roster.filter((m) => m.name.toLowerCase().includes(query.trim().toLowerCase()))
  if (page === "Members")
    return (
      <Panel>
        <label className="search">
          <Search size={19} />
          <input
            type="search"
            placeholder="search members"
            aria-label="Search members"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
          />
        </label>
        {filtered.length ? (
          <List members={filtered} openMember={openMember} meId={data.me.id} />
        ) : (
          <Empty icon={Users} title="no members found" text={message} />
        )}
      </Panel>
    )
  if (page === "Hall of Legends")
    return (
      <>
        <div className="choices">
          {["hall of fame", "championships", "history"].map((name) => (
            <button key={name} aria-pressed={name === tab} onClick={() => setTab(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="pair">
          {data.community.legacy
            .filter((entry) => entry.tab === tab)
            .map((entry) => {
              const member = memberById(data, entry.memberId)
              return (
                <Panel key={entry.id} title={entry.title} className="feature print legend">
                  {member && <List members={[member]} openMember={openMember} meId={data.me.id} />}
                  {entry.suggestionsUrl && (
                    <a className="text-link" href={entry.suggestionsUrl}>
                      discord suggestions <ArrowUpRight />
                    </a>
                  )}
                  {entry.originalPostUrl && (
                    <a className="text-link" href={entry.originalPostUrl}>
                      original post <ArrowUpRight />
                    </a>
                  )}
                </Panel>
              )
            })}
        </div>
      </>
    )
  if (page === "Memes") return <Gallery data={data} />
  if (page === "Departments") {
    const term = query.trim().toLowerCase()
    const departments = data.community.departments
      .map((dept) => {
        const all = (dept.name + " " + dept.description).toLowerCase().includes(term)
        const docs = dept.docs.filter(
          (doc) => all || (doc.title + " " + (doc.summary ?? "")).toLowerCase().includes(term),
        )
        return { ...dept, docs, show: all || docs.length > 0 }
      })
      .filter((dept) => dept.show)
    return (
      <>
        <label className="search">
          <Search size={19} />
          <input
            type="search"
            placeholder="search departments and docs"
            aria-label="search departments and docs"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
          />
        </label>
        <div className="pair">
          {departments.map((dept) => (
            <Panel
              className="department"
              key={dept.name}
              title={dept.name}
              id={encodeURIComponent("department-" + dept.name)}
            >
              <p>{dept.description}</p>
              {dept.docs.map((doc) => (
                <div className="record" key={doc.id}>
                  {doc.url ? (
                    <a href={doc.url} className="text-link">
                      {doc.title}
                      <ArrowUpRight />
                    </a>
                  ) : (
                    <strong>{doc.title}</strong>
                  )}
                  {doc.summary && <p>{doc.summary}</p>}
                </div>
              ))}
              <List
                members={data.roster.filter((m) => m.department === dept.name)}
                openMember={openMember}
                meId={data.me.id}
              />
            </Panel>
          ))}
        </div>
        {!departments.length && <p>no docs found.</p>}
      </>
    )
  }
  const key = "division"
  const groups = Array.from(new Set(data.roster.map((m) => m[key])))
  return (
    <div className="pair">
      {groups.map((group) => (
        <Panel
          className={"feature print division"}
          icon={Shield}
          title={group}
          id={encodeURIComponent(key + "-" + group)}
          key={group}
        >
          <List
            members={data.roster.filter((m) => m[key] === group)}
            openMember={openMember}
            meId={data.me.id}
          />
        </Panel>
      ))}
    </div>
  )
}

function Quests({ data, short = false }: { data: Dashboard; short?: boolean }) {
  const reduced = useReducedMotion()
  const [opened, setOpened] = useState<string>()
  const quests = data.quests.filter((q) => !short || q.done < q.goal)
  const next = short ? [...quests].sort((a, b) => b.done / b.goal - a.done / a.goal)[0] : undefined
  return (
    <Panel
      className="quest-list"
      title={short ? "active quests" : undefined}
      icon={Flag}
      href={short ? link("Progression", "Quests") : undefined}
    >
      {next && (
        <a className="text-link" href={link("Progression", "Quests")} data-reveal={"quest-" + next.name}>
          next up · {next.name.toLowerCase()} · {next.done}/{next.goal} <ArrowUpRight />
        </a>
      )}
      {!quests.length && <p>no active quests right now.</p>}
      {quests.map((q) => (
        <div className="quest-row" data-completed={q.done >= q.goal} key={q.name}>
          <div className="caption">
            {q.period.toLowerCase()}
            {q.done >= q.goal ? " · completed" : ""}
          </div>
          <button
            className="quest-trigger"
            id={encodeURIComponent("quest-" + q.name)}
            aria-expanded={q.name === opened}
            onClick={() => setOpened(q.name === opened ? undefined : q.name)}
          >
            <span>{q.name.toLowerCase()}</span>
            <b>
              {q.done} / {q.goal}
            </b>
            <ChevronRight size={17} />
          </button>
          {q.name === opened && (
            <div className="requirement">
              <p>{q.description}</p>
              {q.done >= q.goal ? (
                <small>one less thing to do.</small>
              ) : q.name === "Issue official challenges" ? (
                <a className="text-link" href={link("Competitive", "Challenges")}>
                  request a challenge <ArrowUpRight />
                </a>
              ) : q.name === "Join a community event" ? (
                <a className="text-link" href={link("Home", "Events")}>
                  upcoming events <ArrowUpRight />
                </a>
              ) : q.name === "Help another member" ? (
                <a className="text-link" href={link("Community")}>
                  find a teammate <ArrowUpRight />
                </a>
              ) : null}
            </div>
          )}
          <div
            className="bar"
            role="progressbar"
            aria-label={q.name}
            aria-valuenow={q.done}
            aria-valuemin={0}
            aria-valuemax={q.goal}
          >
            <motion.i
              initial={reduced ? false : { scaleX: 0 }}
              animate={{ scaleX: q.done / q.goal }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>
      ))}
      {!short && (
        <Disclosure label={<span>secret quest</span>}>
          <p>the council is probably asleep.</p>
        </Disclosure>
      )}
    </Panel>
  )
}

function Journey({ data }: { data: Dashboard }) {
  const trial = data.events.find((e) => e.trial && !e.cancelled)
  return (
    <ol className="timeline">
      {data.timeline.map((t) => {
        const promotion = t.match(/^Promoted to rank (\S+)$/)
        const spot = t.match(/^Reached (\D+)(\d+)$/)
        const division = t.match(/^Joined Division (.+)$/)
        return (
          <li key={t}>
            {promotion ? (
              <details className="promotion">
                <summary>
                  {t} <ChevronRight size={16} />
                </summary>
                <a href={link("Competitive")} data-reveal={"rank-" + promotion[1]}>
                  <strong>{promotion[1]}</strong>
                  <span>
                    rank up
                    <br />
                    see ladder ↗
                  </span>
                </a>
              </details>
            ) : spot ? (
              <a href={link("Competitive")} data-reveal={"rank-" + spot[1]}>
                {t}
              </a>
            ) : division ? (
              <a href={link("Community", "Divisions")} data-reveal={"division-" + division[1]}>
                {t}
              </a>
            ) : trial && t.includes(trial.name) ? (
              <a href={link("Home", "Events")} data-reveal={eventTarget(trial)}>
                {t}
              </a>
            ) : (
              t
            )}
          </li>
        )
      })}
    </ol>
  )
}

function Ledger({ data }: { data: Dashboard }) {
  return (
    <Panel title="merit history" icon={History} className="ledger">
      {!data.ledger.length && <p>no entries yet.</p>}
      {data.ledger.map(([name, value], i) => {
        const opening = i === data.ledger.length - 1
        const after = data.ledger.slice(i).reduce((sum, [, v]) => sum + v, 0)
        return (
          <details key={name} id={encodeURIComponent("ledger-" + name)}>
            <summary className="score">
              {name.toLowerCase()}
              <b>
                {opening || value <= 0 ? "" : "+"}
                {value}
              </b>
              <ChevronRight size={17} />
            </summary>
            <p>
              {opening ? "starting balance" : "balance after this entry"} · {after} merit
            </p>
          </details>
        )
      })}
    </Panel>
  )
}

export function Progression({ page, data, openMember }: PageProps) {
  const origin = data.quests.find((q) => q.name === "Attend a training session")
  if (page === "Quests") return <Quests data={data} />
  if (page === "Rewards")
    return (
      <Panel>
        <Empty
          icon={Gift}
          title="no rewards available"
          text="staff haven’t posted this season’s rewards yet."
        />
      </Panel>
    )
  if (page === "Achievements")
    return (
      <div className="pair">
        <Panel title="achievements" icon={Award} className="collection">
          <details className="award">
            <summary className="score">
              <i className="medallion" aria-hidden="true">
                <Medal />
              </i>
              the training arc<b>{origin && origin.done >= origin.goal ? "unlocked" : "locked"}</b>
            </summary>
            {origin && (
              <a
                className="text-link"
                href={link("Progression", "Quests")}
                data-reveal={"quest-" + origin.name}
              >
                {origin.name.toLowerCase()} <ArrowUpRight />
              </a>
            )}
          </details>
          <details className="award">
            <summary className="score">
              <i className="medallion" aria-hidden="true">
                <Smile />
              </i>
              certified grass avoider<b>unofficial</b>
            </summary>
            <button className="text-link" onClick={() => openMember(data.me)}>
              try tapping member history five times <ArrowUpRight />
            </button>
          </details>
          <div className="score locked">
            <CircleHelp />
            hidden<b>locked</b>
          </div>
        </Panel>
        <Panel title="season journey" icon={History} className="feature print journey">
          <Journey data={data} />
        </Panel>
      </div>
    )
  return (
    <div className="pair">
      <Panel className="feature print balance" icon={Award} title="merit balance">
        <div className="highlight">
          <strong>{data.me.merit}</strong>
        </div>
        <p>+{data.weeklyMerit} this week</p>
        {page === "Overview" && (
          <a className="text-link" href={link("Progression", "Merit")}>
            merit history <ArrowUpRight />
          </a>
        )}
      </Panel>
      {page === "Overview" ? <Quests data={data} short /> : <Ledger data={data} />}
    </div>
  )
}

type Meme = Dashboard["community"]["memes"][number]
function MemeMedia({ item }: { item: Meme }) {
  const [failed, setFailed] = useState(false)
  return failed || !item.mediaUrl ? (
    <span role="alert">media unavailable</span>
  ) : (
    <img src={item.mediaUrl} alt={item.caption} onError={() => setFailed(true)} />
  )
}
function Gallery({ data }: { data: Dashboard }) {
  const [selectedId, setSelected] = useState<string>()
  const selected = data.community.memes.find((item) => item.id === selectedId)
  const source = (item: Meme) =>
    item.sourceUrl && (
      <a className="text-link" href={item.sourceUrl}>
        open in discord <ArrowUpRight />
      </a>
    )
  return (
    <div className="pair">
      {!data.community.memes.length && (
        <Empty icon={Smile} title="no memes yet" text="beastspace explain urself." />
      )}
      {data.community.memes.map((item) => (
        <Panel key={item.id} className="meme">
          <button onClick={() => setSelected(item.id)} aria-label={"open " + item.caption}>
            <MemeMedia key={item.mediaUrl} item={item} />
          </button>
          <small>
            {memberById(data, item.authorId)?.name ?? "member"} · {item.caption}
          </small>
          {source(item)}
        </Panel>
      ))}
      {selected && (
        <Modal title={selected.caption} onClose={() => setSelected(undefined)} afterClose={() => {}}>
          <div className="meme">
            <MemeMedia key={selected.mediaUrl} item={selected} />
            {source(selected)}
          </div>
        </Modal>
      )}
    </div>
  )
}
