# The VALE – team page

The source of **team.thevale.eu**: open team positions at The VALE, on top of a timeline of every project we have run. It replaces the old “Join” page on thevale.eu.

The site lives in the present. The open project and its roles get full pages. Past projects only appear on the front page as a fading timeline: one line about the project and the names of the roles we recruited. The full texts of old calls are kept in this repo as a record, not published as pages.

The design follows the partner page (partners.thevale.eu): same brand tokens, fonts, buttons and hero illustration.

## Run it

No dependencies. Node 18 or newer:

```sh
npm run dev      # builds into public/ and serves it on http://localhost:8000
```

`npm run build` (or `node build.mjs`) only builds. Vercel runs the same build on every push (see `vercel.json`).

## Where things live

| Path | What it is |
|---|---|
| `content/projects.json` | Every project, past and present, newest first. `"status": "open"` puts a project on top of the front page with its roles. `"running"` means the team is complete but the project is still ahead (shown at full strength with its `statusLabel`). Everything else fades with age. `blurb` is the one line shown in the timeline |
| `content/roles.json` | The open roles: call text, responsibilities, profile, and the Tally form ID |
| `content/archive.json` | The backlog of past calls, one entry per call, with their full text. The site only uses `project` and `role` from it |
| `records/calls/` | Original call PDFs and cover images. Kept for the record, not deployed |
| `content/site.json` | Shared copy: what we offer and the FAQ |
| `build.mjs` | Page templates and the build. Turns `content/` into static HTML in `public/` |
| `src/base.css` | Brand tokens and base components, copied from the partner page |
| `src/styles.css` | Team page components |
| `src/themes/bold.css` | The Bold design, scoped to `html[data-theme="bold"]` |
| `src/script.js` | Scroll reveals, deadline countdowns, the Tally embed, click ripples |
| `assets/` | Self-hosted fonts (no Google Fonts request), the VALE mark, the mountain photo, and organiser photos in `assets/team/` |

## Design

The site uses the **Bold** design (chosen December 2026): the thevale.eu look pushed further, with a full-bleed photo, heavy type and deep teal blocks. It lives in `src/themes/bold.css`, scoped to `html[data-theme="bold"]` on top of the base components. The earlier alternatives (Current, Classic, Trail) are in the git history.

The header mirrors the thevale.eu menu (Home, About, Projects, Join), so the team page reads as the "Join" page of the main site.

## Common edits

- **Organisers:** a project's `organisers` (name, role, photo) show as round photos on the front page, the project page and its role pages. Photos are 480×480 JPEGs in `assets/team/`. `contact` and `offer` on a project override the site-wide contact and perks.
- **Open a new call:** add the project to `content/projects.json` with `"status": "open"`, a `deadline` (`YYYY-MM-DD`) and a `deadlineLabel`. Then add its roles to `content/roles.json` with the same `project` id. Each role gets its own page at `/<project>/<role>/`.
- **Application forms:** build the form in Tally, then put its ID (the part after `tally.so/r/`) in the role’s `tally` field. The form is embedded on the role page. Without an ID, the page shows an “apply by email” button instead. Forms get a hidden `ref` field so you can see applications came from this site. If a form doesn’t ask for a phone number, set `"form": { "phone": false }` on the role so the page doesn’t offer to call people back.
- **Close a call:** set the project’s `status` to `"running"` (team complete, project still ahead) or `"closed"`, and give it a one-line `blurb`. It drops into the timeline with its role names, its project and role pages disappear, and the front page says there are no open calls if nothing else is open.
- **Add an old call to the backlog:** add an entry to `content/archive.json`. `project` must match a project id; `role` is what shows in the timeline. Put the original PDF in `records/calls/`.
- **Add a past project without calls:** add it to `content/projects.json` with a `year` and a `blurb`.
- **Deadlines:** pills like “12 days left” are worked out in the browser from the project’s `deadline`, and turn to “Closed” after it passes. The written deadline (`deadlineLabel`) does not change by itself.

## Backlog sources

The backlog was put together in November 2026 from the old Wix join page and call pages on thevale.eu (raw export on the `wix-export` branch), call PDFs, and call designs in Canva. The Trainer 2025 and Symposium 2024 calls were later recovered from email and Notion. Known gaps: anything from 2018–2019 (those calls were shared in the NBLC Facebook groups), and organiser calls for the 2022 and 2023 Symposiums, if there were any.

## Brand

Follows The VALE Brand Guide:
- **Colours:** Main Teal `#94DED8`, Orange `#FFA023` and the light and grey supporting shades.
- **Titles:** Roboto Condensed, bold, uppercase.
- **Body:** Roboto Light.
- **Language:** British English with the Oxford comma.
