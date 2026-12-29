import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"
import { ArrowUpRight, ChevronDown, House, Orbit, Swords, Users, X, type LucideIcon } from "lucide-react"
import { type Section, type Route, sections, link, pageLabel } from "./data"
import { Mark } from "./Art"

const icons = { Home: House, Competitive: Swords, Community: Users, Progression: Orbit }
const spring = { type: "spring", stiffness: 390, damping: 32, mass: 0.82 } as const

// Two independently damped edges stretch the indicator as it travels.
function PillNav({ route, primary = false }: { route: Route; primary?: boolean }) {
  const reduced = useReducedMotion()
  const track = useRef<HTMLDivElement>(null)
  const left = useSpring(0, spring)
  const width = useSpring(0, { ...spring, stiffness: 465 })
  const outer = useRef<HTMLElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const items = primary
    ? (Object.keys(sections) as Section[]).map((section) => ({
        label: section,
        href: link(section),
        active: route.section === section,
        icon: icons[section],
      }))
    : sections[route.section].map((label) => ({
        label: pageLabel(label),
        href: link(route.section, label),
        active: route.page === label,
        icon: null,
      }))

  useLayoutEffect(() => {
    const rail = track.current!
    const nav = outer.current!
    const viewport = scroller.current!
    const active = rail.querySelector<HTMLElement>('[aria-current="page"]')!
    const fades = () => {
      if (primary) return
      const { scrollLeft, scrollWidth, clientWidth } = viewport
      viewport.style.setProperty("--fade-left", Math.min(26, Math.max(0, scrollLeft)) + "px")
      viewport.style.setProperty(
        "--fade-right",
        Math.min(26, Math.max(0, scrollWidth - clientWidth - scrollLeft)) + "px",
      )
    }
    let frame = 0
    const position = (jump: boolean) => {
      cancelAnimationFrame(frame)
      const x = active.offsetLeft,
        w = active.offsetWidth
      if (jump || !width.get() || reduced) {
        left.jump(x)
        width.jump(w)
      } else {
        const amount = Math.min(38, Math.abs(x - left.get()) * 0.24)
        const offset = x > left.get() ? amount : 0
        left.set(x - offset)
        width.set(w + amount)
        const start = performance.now()
        const settle = (now: number) => {
          if (now - start < 82) frame = requestAnimationFrame(settle)
          else {
            left.set(x)
            width.set(w)
          }
        }
        frame = requestAnimationFrame(settle)
      }
      if (!primary) {
        nav.style.setProperty("--fit", rail.offsetWidth + 2 + "px")
        viewport.scrollTo({
          left: Math.max(0, x + w / 2 - viewport.clientWidth / 2),
          behavior: reduced ? "instant" : "smooth",
        })
        fades()
      }
    }
    position(false)
    const resize = () => position(true)
    window.addEventListener("resize", resize)
    viewport.addEventListener("scroll", fades, { passive: true })
    const observer = new ResizeObserver(fades)
    observer.observe(viewport)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
      viewport.removeEventListener("scroll", fades)
      observer.disconnect()
    }
  }, [route.section, route.page, primary, reduced, left, width])

  return (
    <nav
      ref={outer}
      className={(primary ? "dock" : "subnav") + " glass"}
      aria-label={primary ? "Primary" : route.section + " pages"}
    >
      <div className="nav-scroll" ref={scroller}>
        <div className="nav-track" ref={track}>
          <motion.span aria-hidden="true" className="slider" style={{ x: left, width }} />
          {items.map(({ label, href, active, icon: Icon }) => (
            <motion.a
              key={label}
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={() => {
                if (active && (location.hash === href || !location.hash))
                  window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" })
              }}
            >
              {Icon && (
                <motion.span
                  animate={{ y: active ? -1 : 0, scale: active ? 1.08 : 1 }}
                  transition={spring}
                >
                  <Icon />
                </motion.span>
              )}
              {label.toLowerCase()}
            </motion.a>
          ))}
        </div>
      </div>
    </nav>
  )
}

export function Navigation({ route }: { route: Route }) {
  return (
    <>
      <header className="top shell">
        <a className="brand" aria-label="Zenyth home" href="#home" onClick={() => window.scrollTo(0, 0)}>
          <Mark />
          ZENYTH
        </a>
        <PillNav route={route} />
      </header>
      <div className="dock-wrap">
        <PillNav route={route} primary />
      </div>
    </>
  )
}

export function reflect(e: PointerEvent<HTMLElement>) {
  if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const host = e.currentTarget,
    rect = host.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width,
    y = (e.clientY - rect.top) / rect.height
  host.style.setProperty("--mx", x * 100 + "%")
  host.style.setProperty("--my", y * 100 + "%")
  return { x, y }
}

export function Panel({
  children,
  title,
  icon: Icon,
  href,
  className = "",
  id,
}: {
  children: ReactNode
  title?: string
  icon?: LucideIcon
  href?: string
  className?: string
  id?: string
}) {
  const heading = (
    <>
      {Icon && <Icon />}
      {title}
      {href && <ArrowUpRight className="out" />}
    </>
  )
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className={"panel plate " + className}>
      {title && <h2>{href ? <a href={href}>{heading}</a> : heading}</h2>}
      {children}
    </section>
  )
}

export function Disclosure({
  label,
  children,
  id,
}: {
  label: ReactNode
  children: ReactNode
  id?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="disclosure">
      <button id={id} aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}
        <ChevronDown size={17} />
      </button>
      <div className={"accordion" + (open ? " expanded" : "")} inert={!open}>
        <div>{children}</div>
      </div>
    </div>
  )
}
export function Empty({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="empty">
      <Icon size={33} />
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  )
}
export function Modal({
  title,
  onClose,
  afterClose,
  children,
}: {
  title: string
  onClose: () => void
  afterClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    const el = ref.current!
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    el.showModal()
    return () => {
      el.close()
      document.body.style.overflow = prev
      requestAnimationFrame(afterClose)
    }
  }, [])
  return (
    <motion.dialog
      aria-label={title}
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0, transition: { duration: 0.14 } }}
      transition={spring}
    >
      <div className="modal-body">
        <header>
          <h2>{title}</h2>
          <button className="close" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </header>
        {children}
      </div>
    </motion.dialog>
  )
}

export function Skeleton() {
  return (
    <main className="shell loading" aria-label="Loading Zenyth" aria-busy="true">
      <div />
      <div />
      <div />
      <div />
      <div />
      <div />
    </main>
  )
}
