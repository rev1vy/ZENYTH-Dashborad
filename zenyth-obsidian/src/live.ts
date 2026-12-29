import type { GameEvent } from "./data"
import type { ZenythServiceRegistry } from "./registry"

export class SessionError extends Error {
  constructor(readonly status: number) {
    super("member session required")
  }
}

export function liveRegistry(base: string): ZenythServiceRegistry {
  const changes = new EventTarget()
  const pending = new Set<string>()

  async function request<T>(path: string, method = "GET"): Promise<T> {
    const url = new URL(base + path, location.origin)
    if (url.origin !== location.origin) throw new Error("invalid api origin")
    const response = await fetch(url, {
      method,
      mode: "same-origin",
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      headers: { Accept: "application/json", "X-Zenyth-Client": "member" },
      signal: AbortSignal.timeout(12000),
    })
    if (response.status === 401 || response.status === 403) {
      throw new SessionError(response.status)
    }
    if (!response.ok) throw new Error("request failed")
    return JSON.parse(await response.text(), (key, value) => {
      if (key.endsWith("Url") || key === "url") {
        if (typeof value !== "string") return undefined
        try {
          const link = new URL(value)
          if (link.protocol !== "https:" || link.username || link.password) return undefined
          if (
            ["sourceUrl", "suggestionsUrl", "originalPostUrl"].includes(key) &&
            !["discord.com", "www.discord.com"].includes(link.hostname)
          )
            return undefined
          return link.href
        } catch {
          return undefined
        }
      }
      return value
    })
  }

  async function signup(id: GameEvent["id"], registered: boolean) {
    const key = String(id)
    if (pending.has(key)) return false
    pending.add(key)
    try {
      const action = registered ? "register" : "withdraw"
      const reply = await request<{ registered: boolean }>(
        `/events/${encodeURIComponent(key)}/${action}`,
        "POST",
      )
      return reply.registered === registered
    } finally {
      pending.delete(key)
      changes.dispatchEvent(new Event("refresh"))
    }
  }

  return {
    ryujin: {
      mode: "live",
      snapshot: () => request("/member"),
      listEvents: () => request("/events"),
      standings: () => request("/standings"),
      registerForEvent: (id) => signup(id, true),
      withdrawFromEvent: (id) => signup(id, false),
      subscribe(refresh) {
        function resume() {
          if (!document.hidden) refresh()
        }
        const timer = window.setInterval(resume, 60000)
        document.addEventListener("visibilitychange", resume)
        changes.addEventListener("refresh", refresh)
        return () => {
          window.clearInterval(timer)
          document.removeEventListener("visibilitychange", resume)
          changes.removeEventListener("refresh", refresh)
        }
      },
    },
    presence: { mode: "live", snapshot: () => request("/presence") },
    economy: { mode: "demo" },
  }
}
