# Zenyth Discord adapter

Set VITE_ZENYTH_API_BASE=/api/zenyth at build time, or set the zenyth-api meta content to /api/zenyth when serving the HTML. Empty selects the bundled demo. Serve the API on the app origin.

The backend owns Discord OAuth, the member session, guild permissions, bot tokens and ingestion. Return 401 for sign-in and 403 for denied access. Redirect GET /auth/discord to Discord and return the member to the app. For writes validate the session, Origin and X-Zenyth-Client header. All paths below are relative to the API base.

| Request | JSON response |
| --- | --- |
| GET /member | RyujinRecords in src/registry.ts. Include me in roster, Discord community records, merit, quests, challenges, wars and tournament rounds. |
| GET /events | GameEvent[] with ISO startsAt, trial, registered, cancelled and optional sourceUrl. |
| GET /presence | { online, voice, members: [{ id, status, avatarUrl }] } from Presence. |
| GET /standings | [{ memberId, rank, ladder, placement }] from the Roblox bot via Ryujin. |
| POST /events/{id}/register or /withdraw | { registered: true } or { registered: false } after confirmation. Apply idempotently to the signed-in member. |

Use stable string IDs including Discord snowflakes. See src/data.ts for nested fields. Use HTTPS media and docs and discord.com post links. Sort news and activity newest first. Return empty arrays for empty lists, omit deleted records, and leave unknown bracket slots null. The client refreshes every minute while visible, on returning to the tab and after registration attempts. Discord manages events. Challenge drafts stay local. Economy retains rewards and eligibility.
