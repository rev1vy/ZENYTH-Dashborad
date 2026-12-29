import { useState, useEffect, useRef, type MouseEvent } from "react"
import { createRoot } from "react-dom/client"
import { AnimatePresence, MotionConfig, useReducedMotion } from "motion/react"
import "@fontsource-variable/geist"
import { pageLabel, parseHash, type Dashboard, type Member } from "./data"
import { services, loadDashboard, apiBase } from "./registry"
import { SessionError } from "./live"
import { Home, Profile } from "./Home"
import { Competitive, Community, Progression } from "./Sections"
import { Navigation, Modal, Skeleton } from "./ui"
import { GlassWorld } from "./GlassWorld"
import "./foundation.css"
import "./styles.css"
import "./pages.css"
import "./responsive.css"
import "./editorial.css"
import "./overview-responsive.css"
import "./platform.css"
import "./chrome.css"
import "./glass.css"

const views = { Home, Competitive, Community, Progression }

// Run after AnimatePresence has mounted the destination, including with motion off.
function Destination({ reveal }: { reveal: () => void }) {
  useEffect(() => {
    const frame = requestAnimationFrame(reveal)
    return () => cancelAnimationFrame(frame)
  }, [reveal])
  return null
}

function App() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  const [data, setData] = useState<Dashboard>()
  const [member, setMember] = useState<Member>()
  const reduced = useReducedMotion()
  const pending = useRef<{ hash: string; id: string } | null>(null)
  const [failure, setFailure] = useState<number>()

  // Keep the public hashes unchanged. A contextual link can point inside a page.
  function follow(e: MouseEvent) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const anchor = (e.target as Element).closest<HTMLAnchorElement>("a[href^='#']")
    if (!anchor) return
    pending.current = anchor.dataset.reveal ? { hash: anchor.hash, id: anchor.dataset.reveal } : null
    if (anchor.hash === location.hash) {
      if (member) setMember(undefined)
      else reveal()
    }
  }
  function reveal() {
    const item = pending.current
    if (!item || item.hash !== location.hash || document.querySelector("dialog[open]")) return
    const el = document.getElementById(encodeURIComponent(item.id))
    if (!el) return
    pending.current = null
    if (el instanceof HTMLDetailsElement) el.open = true
    if (
      el instanceof HTMLButtonElement &&
      (el.getAttribute("aria-pressed") === "false" || el.getAttribute("aria-expanded") === "false")
    )
      el.click()
    const target = el.querySelector("summary") ?? el
    target.focus({ preventScroll: true })
    requestAnimationFrame(() => {
      const content = el.closest(".event, .quest-row") ?? el
      content.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "nearest" })
    })
    if (!reduced)
      el.animate([{ backgroundColor: "#567cdd3b" }, { backgroundColor: "transparent" }], {
        duration: 1250,
      })
  }
  useEffect(() => {
    let revision = 0
    function refresh() {
      const current = ++revision
      void loadDashboard(services)
        .then((snapshot) => {
          if (current === revision) {
            setData(snapshot)
            setFailure(undefined)
            setMember((previous) => snapshot.roster.find((m) => m.id === previous?.id))
          }
        })
        .catch((error) => {
          if (current !== revision) return
          if (error instanceof SessionError) {
            setMember(undefined)
            setData(undefined)
            setFailure(error.status)
          } else setFailure(500)
        })
    }
    refresh()
    const unsubscribe = services.ryujin.subscribe?.(refresh)
    const change = () => {
      setMember(undefined)
      setRoute(parseHash(window.location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", change)
    return () => {
      revision++
      unsubscribe?.()
      window.removeEventListener("hashchange", change)
    }
  }, [])
  const { section, page } = route
  const View = views[section]
  const home = section === "Home" && page === "Overview"
  useEffect(() => {
    document.title = (home ? "Home" : section + " · " + pageLabel(page)) + " — Zenyth"
  }, [section, page, home])
  if (failure && !data)
    return (
      <main className="shell loading-error" role="alert">
        <h1>
          {failure === 401
            ? "welcome to Zenyth."
            : failure === 403
              ? "member access required."
              : "couldn’t load Zenyth."}
        </h1>
        {failure === 401 ? (
          <a className="btn primary" href={apiBase + "/auth/discord"}>
            sign in with discord
          </a>
        ) : (
          <button className="btn primary" onClick={() => location.reload()}>
            try again
          </button>
        )}
      </main>
    )
  if (!data) return <Skeleton />
  return (
    <div className="publication" onClick={follow}>
      <GlassWorld />
      <Navigation route={route} />
      <main className="shell">
        <div
          key={data.me.id + section + page}
          data-page={page}
          data-section={section}
          className={home ? "overview" : "subpage"}
        >
          {!home && (
            <div className="page-title">
              <p className="caption">{section.toLowerCase()}</p>
              <h1 style={{ "--letters": page.length } as React.CSSProperties}>
                {pageLabel(page).toLowerCase()}
              </h1>
            </div>
          )}
          <View data={data} page={page} openMember={setMember} />
          <Destination reveal={reveal} />
        </div>
      </main>
      <footer className="shell" role="status">
        {failure ? (
          "sync paused · showing saved data"
        ) : services.ryujin.mode === "demo" ? (
          <>
            Zenyth preview <i /> sample data only
          </>
        ) : (
          <>
            Zenyth <i /> {data.me.name}
          </>
        )}
      </footer>
      <AnimatePresence>
        {member && (
          <Modal
            key="profile"
            title="member profile"
            afterClose={reveal}
            onClose={() => setMember(undefined)}
          >
            <Profile data={data} member={data.roster.find((item) => item.id === member.id) ?? member} />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
)
