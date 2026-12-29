import { test } from "node:test"
import assert from "node:assert/strict"
import { link, sections, parseHash, nextEvent, schedule, trial } from "../src/data.ts"

test("Every named page has a unique hash and round-trips through the router", () => {
  const routes = new Set()
  for (const [section, pages] of Object.entries(sections)) {
    for (const page of pages) {
      const hash = link(section, page)
      assert.deepEqual(parseHash(hash), { section, page })
      assert.ok(!routes.has(hash))
      routes.add(hash)
    }
  }
  assert.equal(routes.size, 19)
})
test("Old Obsidian section links and unknown hashes have valid landing pages", () => {
  assert.deepEqual(parseHash("#competitive"), { section: "Competitive", page: "Rankings" })
  assert.deepEqual(parseHash("#progression/future"), { section: "Progression", page: "Overview" })
  assert.deepEqual(parseHash("#unknown"), { section: "Home", page: "Overview" })
})
test("Weekly Trial counts down to 6 PM local on Saturday and rolls over at start", () => {
  const before = new Date(2026, 11, 26, 17, 59, 59)
  const start = new Date(2026, 11, 26, 18)
  const following = new Date(2027, 0, 2, 18)
  assert.deepEqual(nextEvent(trial.weekday, trial.hour, before), start)
  assert.deepEqual(nextEvent(trial.weekday, trial.hour, start), following)
  assert.equal(before.getSeconds(), 59)
})
test("Upcoming events stay in chronological order across a new year", () => {
  const review = { ...trial, name: "Review", weekday: 0, hour: 17 }
  const events = schedule([trial, review], new Date(2026, 11, 26, 19))
  assert.deepEqual(
    events.map((e) => e.name),
    ["Review", trial.name],
  )
  assert.equal(events[1].date.getFullYear(), 2027)
})
