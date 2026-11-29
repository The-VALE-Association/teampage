# The VALE team page

- Content lives in `content/*.json`; `build.mjs` turns it into static pages in `public/` (git-ignored). Run `node build.mjs` after every change and check the result in a browser at desktop and phone width.
- Vercel builds and deploys this repo (`vercel.json`). The domain is team.thevale.eu.
- Follow The VALE Brand Guide (see README): British English, Oxford comma, "The VALE" capitalised as written. Keep the look in line with partners.thevale.eu.
- The site lives in the present: only open projects get project and role pages. Past projects show on the front page as a fading timeline (a one-line blurb and role names). Don't build detail pages for past calls.
- `content/archive.json` and `records/calls/` are the backlog of past calls, kept for the record. Don't rewrite entries beyond light edits, and never add personal phone numbers, applicant data or private contact details.
- Push to `main` to publish.
- Application forms are Tally forms; a role's `tally` field holds the form ID.
