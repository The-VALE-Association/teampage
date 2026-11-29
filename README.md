# The VALE – team page

The source of **team.thevale.eu**: open team positions at The VALE, and an archive of every team call we have published. It replaces the old “Join” page on thevale.eu.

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
| `content/projects.json` | Every project, past and present. A project with `"status": "open"` shows on the front page with its roles |
| `content/roles.json` | The open roles: call text, responsibilities, profile, and the Tally form ID |
| `content/archive.json` | Past calls, one entry per call, grouped by `project` |
| `content/site.json` | Shared copy: what we offer, how it works, and the FAQ |
| `build.mjs` | Page templates and the build. Turns `content/` into static HTML in `public/` |
| `src/base.css` | Brand tokens and base components, copied from the partner page |
| `src/styles.css` | Team page components |
| `src/script.js` | Scroll reveals, deadline countdowns, archive filters, the Tally embed, click ripples |
| `assets/` | Self-hosted fonts (no Google Fonts request), the VALE mark, the mountain photo |

## Common edits

- **Open a new call:** add the project to `content/projects.json` with `"status": "open"`, a `deadline` (`YYYY-MM-DD`) and a `deadlineLabel`. Then add its roles to `content/roles.json` with the same `project` id. Each role gets its own page at `/<project>/<role>/`.
- **Application forms:** build the form in Tally, then put its ID (the part after `tally.so/r/`) in the role’s `tally` field. The form is embedded on the role page. Without an ID, the page shows an “apply by email” button instead. Forms get a hidden `ref` field so you can see applications came from this site.
- **Close a call:** set the project’s `status` to `"closed"`. Its roles move into the archive automatically, and the front page says there are no open calls if nothing else is open.
- **Add an old call to the archive:** add an entry to `content/archive.json`. `slug` becomes the URL, `project` must match a project id, and `sections` are lists of bullets. Mark a call with `"partial": true` when only a short description survived.
- **Deadlines:** pills like “12 days left” are worked out in the browser from the project’s `deadline`, and turn to “Closed” after it passes. The written deadline (`deadlineLabel`) does not change by itself.

## Archive sources

The archive was put together in November 2026 from the old Wix join page and call pages on thevale.eu, the Maître de Maison PDF, and call designs in Canva. Canva calls were lightly edited from the designs. Known gaps: the full text of the Symposium 2024 team call, and anything from 2018–2019.

## Brand

Follows The VALE Brand Guide:
- **Colours:** Main Teal `#94DED8`, Orange `#FFA023` and the light and grey supporting shades.
- **Titles:** Roboto Condensed, bold, uppercase.
- **Body:** Roboto Light.
- **Language:** British English with the Oxford comma.
