# Zenyth · Obsidian

The member platform is a React and TypeScript frontend based on the original Obsidian preview. Kinetic and Dawn remain independent. [Art direction](ART-DIRECTION.md) covers the visual references, responsive layout, the background asset and its generation prompt.

## Preview

Open `dist/index.html` directly in a browser. The production build contains the application, artwork, Geist and Bodoni Moda in one file. The editable entry point at the project root requires Vite.

## Development

Use Node.js 24 and npm. From this directory, run `npm ci` and then `npm run dev`. The development server opens on the local loopback interface at [port 5173](http://127.0.0.1:5173).

- `npm run build` checks TypeScript and produces the standalone HTML file.
- `npm run preview` serves the production build locally.
- `npm test` checks all 19 routes, legacy section links, event ordering and the weekly countdown.
- `npm run format` formats the source with Prettier.

## Data and behavior

The roster, activity, news, event schedule and scores are examples. Online counts reflect the sample organization, while the directory shows a smaller set of members. No external services, accounts or live presence feeds are connected.

Challenge drafts use the browser’s local storage under `zenyth:challenge`. Selecting **Clear draft** removes the local selection. When storage is unavailable, a draft lasts only until the Challenges page closes. The preview never sends requests.

The Weekly Trial follows the original schedule of Saturday at 6 PM in the browser’s local time zone. The countdown rolls forward at the start of each trial. Events also use local time.

## Project map

- `src/data.ts` defines the page hierarchy, hash routes, data types and the sample data adapter. Replace `dashboardSource.load()` to use an API.
- `src/main.tsx` contains the persistent layout, contextual navigation and profile dialog.
- `src/ui.tsx` contains the two navigation controls, panels, disclosures and loading skeleton.
- `src/Home.tsx` contains the dashboard, identity card, profile, countdown and updates.
- `src/Sections.tsx` contains Competitive, Community and Progression.
- `src/OverviewArt.tsx` contains the display name and approved identity card. Home and the member’s own profile share the same card. The name and optional portrait are dynamic. Both faces use the original `src/assets/member-faces.png` artwork.
- `src/Art.tsx` contains the Zenyth mark and roster avatars.
- `src/foundation.css` defines the palette, fonts, page measurements and motion timings. The functional font is Geist. Bodoni Moda italic is reserved for the greeting and page titles.
- `src/styles.css` and `src/responsive.css` provide the base rules. `src/editorial.css` and `src/overview-responsive.css` style the navigation, shared card and Home Overview.
- `src/pages.css` defines the shared section headings, lists, controls and dialogs. `src/platform.css` composes each subsection and its responsive variations.
- `src/GlassWorld.tsx` and `src/glass.css` provide the shared metallic backdrop, refraction maps and responsive glass surfaces. `src/chrome.css` defines pill controls, disclosures and typography. `src/cover.css` composes Home, including recent Merit transactions.
- Contextual links use the existing hash routes. A link with `data-reveal` focuses or expands a matching element after the destination mounts and any profile closes. Target IDs use `encodeURIComponent`. The existing fixture has no stable IDs for news, events or quests. When renaming those records, update the related title lookups in `Home.tsx` and `Sections.tsx`.
- `tools/halftones.cjs` and `tools/prints.cjs` generate the original Overview textures and additional section prints. Rendering these files separately requires Sharp. The current build uses only `src/assets/midnight.webp` for the background and needs no extra graphics packages.

The default home route is `#home`. Direct links such as `#competitive/challenges`, `#community/hall-of-legends` and `#progression/quests` work without a server rewrite rule.
