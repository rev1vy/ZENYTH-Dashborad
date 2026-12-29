import { useState } from "react"

// The three blades from the original Obsidian mark, with silver facets.
export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40" fill="currentColor">
      <path d="M20 0 25 20 20 40 15 20Z" />
      <path d="M20 0v40l5-20Z" fill="#a3a5aa" />
      <path d="M3 6 12 20 3 34 6 20ZM37 6 28 20 37 34 34 20Z" />
      <path d="M3 6 6 20 3 34ZM37 6 34 20 37 34Z" fill="#74777c" />
    </svg>
  )
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
}
export function Avatar({ name, url, large = false }: { name: string; url?: string; large?: boolean }) {
  const [failed, setFailed] = useState<string>()
  return (
    <span aria-hidden="true" className={"avatar monogram" + (large ? " large" : "")}>
      {url && failed !== url ? <img src={url} alt="" onError={() => setFailed(url)} /> : initials(name)}
    </span>
  )
}
