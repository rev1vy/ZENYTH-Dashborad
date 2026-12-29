import { useLayoutEffect, useRef } from "react"

// R and G sample the backdrop along the inward normal. B holds the
// intensity of the light reflected by the rounded edge. The middle is flat.
function bevel(width: number, height: number, radius: number, rail: boolean) {
  const canvas = document.createElement("canvas")
  const sample = Math.min(rail ? 2 : 1, (rail ? 1700 : 920) / Math.max(width, height))
  const w = (canvas.width = Math.max(2, Math.round(width * sample)))
  const h = (canvas.height = Math.max(2, Math.round(height * sample)))
  const ctx = canvas.getContext("2d")!
  const pixels = ctx.createImageData(w, h)
  const r = Math.min(radius, width / 2, height / 2)
  const band = rail ? r * 0.71 : Math.min(24, r * 0.75, height * 0.29)
  const sx = width / 2 - r,
    sy = height / 2 - r
  for (let j = 0; j < h; j++) {
    const y = ((j + 0.5) * height) / h - height / 2
    const dy = y - Math.min(sy, Math.max(-sy, y))
    for (let i = 0; i < w; i++) {
      const x = ((i + 0.5) * width) / w - width / 2
      const dx = x - Math.min(sx, Math.max(-sx, x))
      const length = Math.sqrt(dx * dx + dy * dy)
      const t = Math.min(1, Math.max(0, (r - length) / band))
      const k = 4 * (j * w + i)
      pixels.data[k] = pixels.data[k + 1] = 128
      pixels.data[k + 3] = 255
      if (t === 1 || !length) continue
      const nx = dx / length,
        ny = dy / length
      // Roll the image sharply over the lip, then ease into the clear center.
      const curve = (1 - t) ** 2
      pixels.data[k] -= 126 * nx * curve
      pixels.data[k + 1] -= 126 * ny * curve
      const light = Math.abs(nx * 0.63 + ny * 0.777)
      const shine = Math.exp(-(((t - 0.09) / 0.115) ** 2))
      pixels.data[k + 2] = (rail ? 128 : 78) * shine * light ** 5
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return { map: canvas.toDataURL(), strength: band * (rail ? 2.6 : 1.72) }
}

const ns = "http://www.w3.org/2000/svg"
function optic(tag: string, attrs: Record<string, string>) {
  const node = document.createElementNS(ns, tag)
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value)
  return node
}

const surfaces = [
  "nav.glass",
  ".btn",
  ".choices",
  ".search",
  ".opponent",
  ".stat-strip",
  ".feature",
  ".event:not(.feature)",
  ".department",
  ".detail-list article:not(.feature)",
  ".editorial-grid > .panel",
  ".profile-links a",
  ".close",
  ".subpage .panel:not(.feature,.detail-list,.schedule,.department):not(:has(> .empty:only-child))",
].join(",")

export function GlassWorld() {
  const bank = useRef<SVGDefsElement>(null)
  useLayoutEffect(() => {
    const defs = bank.current!
    const root = defs.closest(".publication")!
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const filters = new Map<HTMLElement, SVGElement>()
    let serial = 0
    // Resize only after layout settles. Scrolling and pointer motion need no map work.
    const pending = new Set<HTMLElement>()
    let timer = 0
    const resize = new ResizeObserver((entries) => {
      for (const entry of entries) pending.add(entry.target as HTMLElement)
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        for (const host of pending) {
          const filter = filters.get(host)
          if (!filter || !host.clientWidth || !host.clientHeight) continue
          const css = getComputedStyle(host, "::before")
          const width = parseFloat(css.width),
            height = parseFloat(css.height)
          if (!(width > 0 && height > 0)) continue
          const rail = host.matches("nav.glass")
          const lens = bevel(width, height, parseFloat(css.borderTopLeftRadius) || 26, rail)
          // Percentage primitives would resolve against the zero-sized SVG bank.
          const dimensions = { x: "0", y: "0", width: String(width), height: String(height) }
          filter.replaceChildren(
            optic("feImage", {
              ...dimensions,
              href: lens.map,
              preserveAspectRatio: "none",
              result: "normals",
            }),
            optic("feDisplacementMap", {
              "color-interpolation-filters": "sRGB",
              in: "SourceGraphic",
              in2: "normals",
              xChannelSelector: "R",
              yChannelSelector: "G",
              scale: String(lens.strength),
            }),
            // Identical curves preserve neutral light and soften only bright
            // reflections where white lettering would otherwise disappear.
            optic("feComponentTransfer", { result: "transmission" }),
            optic("feColorMatrix", {
              in: "normals",
              values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 0",
              result: "reflection",
            }),
            optic("feComposite", { in: "reflection", in2: "transmission", operator: "over" }),
          )
          const transfer = filter.querySelector("feComponentTransfer")!
          for (const channel of ["R", "G", "B"]) {
            transfer.append(
              optic("feFunc" + channel, {
                type: "table",
                tableValues: "0 .125 .25 .35 .41 .45 .48 .5 .52",
              }),
            )
          }
          host.style.setProperty("--bend", "url(#" + filter.id + ")")
        }
        pending.clear()
      }, 65)
    })
    function sync() {
      const current = new Set(root.querySelectorAll<HTMLElement>(surfaces))
      for (const [el, filter] of filters) {
        if (current.has(el)) continue
        resize.unobserve(el)
        pending.delete(el)
        filter.remove()
        filters.delete(el)
        el.removeAttribute("data-glass")
        el.style.removeProperty("--bend")
      }
      for (const el of current) {
        if (filters.has(el)) continue
        el.dataset.glass =
          el.matches(".panel:not(.feature),.detail-list article:not(.feature)") && el.closest(".subpage")
            ? "sheet"
            : el.matches(".btn, .opponent, .profile-links a, .close")
              ? "button"
              : "pane"
        const filter = optic("filter", {
          id: "bevel-" + ++serial,
          x: "0%",
          y: "0%",
          width: "100%",
          height: "100%",
          "color-interpolation-filters": "sRGB",
        })
        defs.append(filter)
        filters.set(el, filter)
        resize.observe(el)
      }
    }
    sync()
    const changes = new MutationObserver((records) => {
      if (
        records.some(
          (item) =>
            item.target instanceof Element &&
            !item.target.closest("svg") &&
            [...item.removedNodes, ...item.addedNodes].some((node) => node.nodeType === 1),
        )
      )
        sync()
    })
    changes.observe(root, { childList: true, subtree: true })

    function pointer(e: PointerEvent) {
      if (reduced.matches || e.pointerType !== "mouse" || !(e.target instanceof Element)) return
      let el = e.target.closest<HTMLElement>("[data-glass], .nav-track a, .choices button")
      while (el) {
        const box = el.getBoundingClientRect()
        const x = (e.clientX - box.left) / box.width,
          y = (e.clientY - box.top) / box.height
        el.style.setProperty("--px", x * 100 + "%")
        el.style.setProperty("--py", y * 100 + "%")
        el.style.setProperty("--pull-x", (x - 0.5) * 6 + "px")
        el.style.setProperty("--pull-y", (y - 0.5) * 4 + "px")
        el = el.parentElement?.closest<HTMLElement>("[data-glass]") ?? null
      }
    }
    window.addEventListener("pointermove", pointer, { passive: true })
    return () => {
      window.removeEventListener("pointermove", pointer)
      changes.disconnect()
      resize.disconnect()
      clearTimeout(timer)
      defs.replaceChildren()
    }
  }, [])
  return (
    <>
      <div className="world" aria-hidden="true" />
      <svg className="optics" aria-hidden="true" width="0" height="0">
        <defs ref={bank} />
      </svg>
    </>
  )
}
