import { useId, useState } from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"
import type { Member } from "./data"
import { initials } from "./Art"
import { reflect } from "./ui"
import original from "./assets/member-faces.png"
import fontLicense from "./assets/Bodoni-Moda-LICENSE.txt?raw"

// Fit the live name to the editorial line without changing the size of the greeting.
export function Nameplate({ name }: { name: string }) {
  const letters = name.toUpperCase()
  const length = Math.max(1, Array.from(letters).length)
  const display = length > 22 ? Array.from(letters).slice(0, 21).join("") + "…" : letters
  const width = Math.min(612, length * 49 + 14)
  return (
    <svg className="nameplate" viewBox="0 0 652 116" aria-hidden="true">
      <title>{letters}</title>
      <text x="0" y="96" textLength={width} lengthAdjust="spacingAndGlyphs">
        {display}.
      </text>
      <metadata>{fontLicense}</metadata>
    </svg>
  )
}

type CardProps = { member: Member; openProfile?: () => void }

// The two view boxes are in the uploaded sheet's original pixel coordinates.
// Replace the printed fields in place, keeping the original artwork and frame.
export function ApprovedCard({ member, openProfile }: CardProps) {
  const { name, avatarUrl: photo } = member
  const [failed, setFailed] = useState<string>()
  const [flipped, setFlipped] = useState(false)
  const reduced = useReducedMotion()
  const id = useId()
  const tilt = { stiffness: 200, damping: 25 }
  const rotateX = useSpring(0, tilt),
    rotateY = useSpring(0, tilt)
  const fullName = name.toUpperCase()
  const chars = Array.from(fullName)
  const short = chars.length > 21 ? chars.slice(0, 20).join("") + "…" : fullName
  return (
    <div
      className="credential enter"
      onPointerMove={(e) => {
        const p = reflect(e)
        if (p) {
          rotateX.set((0.5 - p.y) * 7)
          rotateY.set((p.x - 0.5) * 9)
        }
      }}
      onPointerLeave={() => {
        rotateX.set(0)
        rotateY.set(0)
      }}
    >
      <motion.div className="card-tilt" style={{ rotateX, rotateY }}>
        <motion.div
          className="card-turn"
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 165, damping: 22 }}
        >
          <div className="printed-face">
            <svg
              viewBox="80 88 956 592"
              role="img"
              aria-label={
                name +
                ", Zenyth member card. " +
                [
                  member.id,
                  member.membership,
                  member.division,
                  member.department,
                  member.rank,
                  member.ladder,
                  member.merit + " merit",
                ].join(", ")
              }
            >
              <defs>
                <image id={id} href={original} width="1117" height="1408" />
              </defs>
              <use href={"#" + id} />
              <svg x="421" y="319" width="373" height="44" viewBox="141 603 373 44" overflow="hidden">
                <use href={"#" + id} />
              </svg>
              <text
                x="424"
                y="356"
                textLength={Math.min(360, short.length * 28.3)}
                lengthAdjust="spacingAndGlyphs"
                fill="#dedede"
                fontWeight="770"
                fontSize="45"
                letterSpacing="-1.3"
              >
                {short}
              </text>
              {[
                [428, 430, 150, member.id, "ZN-0042"],
                [614, 430, 215, member.membership ?? "member", "Full member"],
                [428, 495, 145, member.division, "Vanta"],
                [614, 495, 220, member.department, "Development"],
                [428, 578, 75, member.rank, "A"],
                [529, 578, 100, member.ladder, "A4"],
                [654, 578, 86, String(member.merit), "240"],
              ].map(([x, y, width, value, originalValue], i) => {
                if (value === originalValue) return null
                const label = String(value).toUpperCase()
                const size = i < 4 ? 31 : 37
                return (
                  <g key={i}>
                    <svg
                      x={Number(x) - 2}
                      y={Number(y) - size}
                      width={width}
                      height={size + 5}
                      viewBox={"140 604 " + width + " " + (size + 5)}
                      overflow="hidden"
                    >
                      <use href={"#" + id} />
                    </svg>
                    <text
                      x={x}
                      y={y}
                      fill="#dedede"
                      fontWeight="750"
                      fontSize={size}
                      textLength={Math.min(Number(width) - 3, label.length * size * 0.62)}
                      lengthAdjust="spacingAndGlyphs"
                    >
                      {label}
                    </text>
                  </g>
                )
              })}
              {(!photo || failed === photo) && (
                <g>
                  <rect x="115" y="163" width="280" height="425" fill="#101113" />
                  <text x="255" y="400" textAnchor="middle" fontSize="74" fill="white">
                    {initials(name)}
                  </text>
                </g>
              )}
              {photo && failed !== photo && (
                <image
                  href={photo}
                  onError={() => setFailed(photo)}
                  x="115"
                  y="163"
                  width="280"
                  height="425"
                  preserveAspectRatio="xMidYMid slice"
                />
              )}
            </svg>
          </div>
          <div className="printed-face reverse">
            <svg viewBox="80 720 956 593" aria-hidden="true" preserveAspectRatio="none">
              <image href={original} width="1117" height="1408" />
            </svg>
          </div>
        </motion.div>
      </motion.div>
      <button
        className="turn-target"
        onClick={() => setFlipped(!flipped)}
        aria-label={flipped ? "Show front of member card" : "Show back of member card"}
        aria-pressed={flipped}
      />
      {!flipped && openProfile && (
        <button
          className="portrait-target"
          title={"Open " + name + "’s profile"}
          aria-label={"Open " + name + "’s full member profile"}
          onClick={openProfile}
        />
      )}
    </div>
  )
}
