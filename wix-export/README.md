# The VALE – Wix archive of join & recruitment calls

> ⚠️ **Temporary handoff – contains personal data.** See [`CLEANUP-REQUIRED.md`](CLEANUP-REQUIRED.md): no PII on GitHub; this repo gets purged and replaced by a new one before the work counts as done.

Exported 29 Nov 2026 from the Wix editor and dashboard of thevale.eu (read-only), for the team.thevale.eu migration.
Scope: every call to **join** The VALE that I could find, either as a team member (trainer, co-organiser, intern, Maître de Maison/House Master) or as a participant.

## What's here

| Path | What |
|---|---|
| `calls.json` | 14 calls, one object each (schema below). Section text is verbatim from the source. |
| `text/<slug>.md` | The same calls as readable markdown: metadata on top, then the full verbatim text. |
| `images/<slug>-1.*` | Main image per call. For Wix pages it's the original hero image from Media Manager. For PDF calls it's a render of the PDF's cover page. |
| `pdfs/<slug>.pdf` | Original call PDFs from Media Manager. |
| `screenshots/` | Live-site screenshots of the call pages and the Join page, taken 29 Nov 2026 (visual reference only, low-res). |
| `pages.json` | All 74 pages in the Wix Pages menu, with hidden, members-only and password flags. |
| `forms.json` | All 4 Wix forms (names and dates only; no submissions opened). |

## Calls found (14)

| Project | Calls |
|---|---|
| The VALE Course 2023 | Trainers (PDF), House Mæster (PDF), Participants (PDF) |
| Organisation-wide | Social Media Intern 2023 (PDF), Website Intern 2024 (hidden page) |
| The VALE Symposium 2024 | Symposium Team Member (Join-page teaser only) |
| The VALE Course 2025 | Maître de Maison (PDF), Trainer (Join-page teaser only), Participants (hidden page `/participate`) |
| The VALE Symposium 2025 | Team Member / Co-organiser (hidden page) |
| The VALE Course 2026 | Team Member & Trainer (hidden page `/call-for-trainer-2026`), Participants (PDF) |
| The VALE Forum 2026 | Team Member / Co-organiser (hidden page), Participants (announcement on `/forum-2026`) |

That's 10 team calls and 4 participant calls. Three of them (Trainers 2023, House Mæster 2023, SoMe Intern 2023) exist **only as PDFs** in Media Manager.

## `calls.json` schema

`slug, role_title, project, project_year, source (wix-page | wix-hidden-page | media-pdf), source_ref, published_on, deadline, event_dates, location, time_commitment, compensation, contact, application_url, summary, sections[{heading, body_markdown}], images[], pdf, screenshots[], hero_image_url, notes`

- Metadata fields are copied as written in the source; `null` means the source doesn't say.
- `published_on` is only filled where the document itself is dated (e.g. a PDF header "MAY 2023").
- `summary` is lifted from the call's own sentences.
- `notes` flags anything uncertain (conflicting dates, missing text, etc.).

## Gaps and caveats

- **Trainer – Course 2025** and **Symposium Team 2024**: the full call text is no longer in Wix. `/course-2025` and `/symposium-2024` now only hold event recaps. Only the Join-page teaser survives here, so use the earlier public-site scrape for the full text.
- **`/participate`** (Course 2025 participant call) loads on the live site but renders blank in Chrome, so there's no screenshot. Its text comes from the editor.
- **Forum 2026 participants**: the page only announces the call ("application will open in mid-August"). The button has no link. The hidden, members-only draft `/lab-2026` covers the same event and isn't exported separately.
- **PDF text** was extracted automatically. Multi-column layouts can shift the reading order, and section headings were detected heuristically (all-caps lines). Check against the PDF when in doubt.
- **House Mæster 2023** PDF has two different deadlines (13 Aug vs 6 Jul 2023), noted in `notes`.
- **Hidden elements**: no element on any call page was flagged hidden in the editor, so the editor content matches what is published.
- **`pages.json` → `published`**: true for all pages, since the latest publish (28 Nov 2026) includes every editor page. Only the call pages were checked live one by one. "Hidden" means hidden from the menu, not unpublished.
- **Site History** lists only save/publish timestamps (back to Aug 2026), not page names. Removed pages can't be identified without restoring an old version, which I didn't do.
- **Blog**: 2 published posts, 0 drafts. Neither is a call.
- **Forms**: none are call-specific. Applications ran through Google Forms (links in `application_url`).
- **Not checked**: Media Manager "Visitor Uploads" (may contain applicant files, skipped on purpose), Media Manager Trash, CMS collections, and the second Wix site in the account ("VALE Hub").
- Wix autosaved the editor when it was opened (Site History: "Saved by site owner", 29 Nov 2026 21:31). No edits were made and nothing was published.
