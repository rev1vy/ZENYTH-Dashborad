# Zenyth Multi-Developer Integration Guide

This codebase preserves the complete Zenyth frontend (all pages, animations, navigation, and Vercel readiness) while isolating each backend integration behind clean service adapters so all four developers can work in parallel with minimal merge conflicts.

## Developer Ownership & File Boundaries

| Developer | Domain | Primary Owned Folders | Environment Variables |
| --- | --- | --- | --- |
| **Rev** | Core UI/UX, layout, navigation, animations, Rankings, Ladder, overall coordination | `src/pages/*`, `src/components/*` (except `src/components/identity/`), `src/lib/*`, `src/integrations/core/` | — |
| **Mayank** | Ryujin (`ImpactG1/Ryujin`): Membership, Registry & Clan IDs, Digital Member Cards, Guest/Member RBAC, Org Roles, Merit & Quests, Events & Attendance, Recruitment & Leave | `src/integrations/ryujin/` | `VITE_RYUJIN_API_URL`, `VITE_RYUJIN_GUILD_ID` |
| **Beastspace** | Discord profiles & avatars, live Discord presence, custom status, voice channel activity, community stats, Roblox linking, Roblox profile & current game (privacy-aware) | `src/integrations/presence/`, `src/components/identity/` | `VITE_PRESENCE_API_URL`, `VITE_PRESENCE_POLL_MS` |
| **Stupid** | Daily Rewards, Zenyth Tokens (ZT), Permanent XP & Levels, Streaks, Missions, Achievements, Battle Pass & Seasonal XP, Shop, Inventory, Wallet & Rewards | `src/integrations/economy/` | `VITE_ECONOMY_API_URL` |

> **Zero-Block Rule:** Every service independently switches to `'live'` mode only when its `VITE_*` URL is configured. When unset, the matching `Demo*Adapter` runs locally so every developer (and Vercel preview deployments) always have a fully working site.

---

## 1. Mayank — Ryujin Integration (`src/integrations/ryujin/`)

`HttpRyujinAdapter` targets the actual FastAPI routes documented in `https://github.com/ImpactG1/Ryujin` (`/api/v1/*`, `openapi.json`):

- **Registry, Member Cards & Website Linking**
  - `GET /guilds/{guild_id}/registry/me/{user_id}` — Digital member card (`uid`, `numeric_id`, `role`, `website_features`, streaks)
  - `GET /guilds/{guild_id}/registry/access/{user_id}` — Guest vs Member feature visibility
  - `POST /registry/link` — Consume one-time link token (`{ uid, token, website_account_id }`)
  - `POST /guilds/{guild_id}/registry/members/{user_id}/roles/join` — Join community role
  - `POST /guilds/{guild_id}/registry/members/{user_id}/arrival` — Provision server arrival
  - `POST /guilds/{guild_id}/registry/members/{user_id}/leave` — Leave with 7-day protection
  - `GET /guilds/{guild_id}/registry/members` — Staff directory (Officer+)
  - `GET /guilds/{guild_id}/members` — Paginated directory
- **Merit Points, Quests & Weekly Leaderboards**
  - `GET /guilds/{guild_id}/quests`, `POST /guilds/{guild_id}/quests`
  - `POST /guilds/{guild_id}/merit/claims`, `POST /guilds/{guild_id}/merit/claims/{claim_id}/review`
  - `GET /guilds/{guild_id}/merit/members/{user_id}`
  - `GET /guilds/{guild_id}/merit/leaderboard`
- **Events, Hosting & Attendance**
  - `GET /guilds/{guild_id}/events`, `POST /guilds/{guild_id}/events`
  - `POST /events/{event_id}/register`, `POST /events/{event_id}/withdraw`
  - `POST /guilds/{guild_id}/events/{event_id}/attend`
  - `POST /guilds/{guild_id}/checkin`
- **Recruitment & Leave**
  - `POST /guilds/{guild_id}/recruitment/apply` (**public — automatically sent with `skipAuth: true`**)
  - `GET /guilds/{guild_id}/recruitment/applications` (Officer+)
  - `POST /guilds/{guild_id}/recruitment/applications/{application_id}/review` (Officer+)
  - `POST /guilds/{guild_id}/leave-requests`, `GET /guilds/{guild_id}/leave-requests`

**Auth:** Call `setSessionAuthToken(jwt)` from `usePlatform()` (or `setInMemoryAuthToken(jwt)` from `src/integrations`) after Discord/Ryujin login. Tokens are kept strictly in JavaScript memory and sent via `Authorization: Bearer <token>`.

---

## 2. Beastspace — Discord & Roblox (`src/integrations/presence/` & `src/components/identity/`)

Implement the endpoints behind `VITE_PRESENCE_API_URL` (or extend `HttpPresenceAdapter` with SSE/WebSocket in `subscribeToPresence`):

- `GET /members/{memberId}/identity` -> `MemberExternalIdentity`
- `GET /members/identities?ids=...` -> `MemberExternalIdentity[]` or map
- `POST /connections/roblox/link` -> `LinkRobloxAccountResponse`
- `DELETE /connections/roblox/{memberId}` -> `{ ok: boolean }`
- `PATCH /members/{memberId}/privacy` -> `MemberPresencePrivacy`

**Reusable Identity Components** (already wired into `ProfilePage`, `MemberExpandedProfile`, and `Settings -> Connections`):
- `<MemberIdentityAvatar />` — Safe Discord avatar + equipped Zenyth cosmetic frame + optional live Discord status dot (hidden unless `presenceLive` is true).
- `<MemberPresenceSummary />` — Minimal inline or detailed presence summary (Discord status, custom status, voice channel, community stats, Roblox current game). Automatically renders `null` when offline, unconfigured, or hidden by privacy preferences.

**Privacy & API Limits:** Every payload passes through `sanitizeExternalIdentity()`, which enforces per-member privacy toggles, Roblox `visibilityPermitted` checks, safe URL validation, and Rank X classification redaction.

---

## 3. Stupid — Economy & Rewards (`src/integrations/economy/`)

Implement the endpoints behind `VITE_ECONOMY_API_URL`:

- `GET /economy/members/{memberId}/snapshot` -> `EconomyProfileSnapshot`
- `GET /economy/shop/catalog` -> `{ items: CosmeticCatalogItem[] }`
- `GET /economy/members/{memberId}/rewards` -> `{ records: RewardRecord[] }`
- `POST /economy/daily/claim` (includes `Idempotency-Key`)
- `POST /economy/daily/milestones/claim` (includes `Idempotency-Key`)
- `POST /economy/missions/claim` (includes `Idempotency-Key`)
- `POST /economy/battle-pass/claim` (includes `Idempotency-Key`)
- `POST /economy/shop/redeem` (includes `Idempotency-Key`)
- `POST /economy/members/{memberId}/inventory/equip|unequip|reset`
- `PATCH /economy/members/{memberId}/title`

**Currency Separation:** Zenyth Tokens (ZT), Permanent XP/Levels, Seasonal XP (Battle Pass), Merit (Ryujin), and external Robux payouts remain strictly separated across DTOs and `normalizeEconomySnapshot()`.

---

## 4. Security Rules for All Integrators

1. **No Secrets in `VITE_*`:** Keep Discord bot tokens, OAuth client secrets, JWT signing secrets, and database credentials strictly on backend servers.
2. **No Auth Tokens in `localStorage`:** Bearer tokens stay in JS memory (`setInMemoryAuthToken`) or HttpOnly cookies.
3. **Validate Untrusted URLs:** All external avatars, embeds, and profile URLs pass through `sanitizeExternalUrl()` (blocks `javascript:` and `data:` URIs).
4. **Server-Authoritative Authorization:** Frontend role previews and feature flags are UX helpers only; all mutations must enforce role/ownership checks on the backend.
