---
wo: WO-4.59
terminal: T4
model: claude-fable-5-2
tested_against: "site/wo-4.59-notes-index a281a0a (the order), cut from site/wo-4.61-privacy-lead-ads on origin/main 7fd69dc; Node 22.19.0; npx vitest run, the full suite (23 files, 238 passed, exit 0; no other builder's node process was running); npm run lint exit 0; npm run build exit 0 (41 of 41 routes); each alone in the foreground; captures and byte counts from the built dist served by vite preview on :4174, with main's build on :4175 for the before numbers, through Playwright with the CRM and Google aborted and the image hosts let through"
status: built and pushed on site/wo-4.59-notes-index; one PR for Joseph to merge, after the WO-4.61 PR (this branch contains it); two decisions for the lead under "For the lead"
---

# WO-4.59 report: the Market Notes index is real links with light thumbnails, the newest note first, ten at a time

## Where it is

| Commit | What |
|---|---|
| `a281a0a` | **The order**, in one commit |
| `8b25801` | Merge of the WO-4.61 branch (its corrected report only) |
| This commit | The report and seven captures |

The branch is cut from `site/wo-4.61-privacy-lead-ads`, not from `main`, so that it carries today's cache refresh and a build here does not refetch 26 bodies. Merge the WO-4.61 PR first; this PR then shows only its own commits.

## 1. Files changed

| File | Why |
|---|---|
| `src/components/pages/Blog/BlogList.jsx` | Cards are links; thumbnails; the hero removed; ten at a time with "Load more"; a chip filters the list already held |
| `src/components/pages/Blog/BlogArticle.jsx` | The three "More Market Notes" cards are links |
| `src/utils/marketNotes.js` | `noteThumbnail(post)` and `showsUnderCategory(post, slug)` |
| `src/components/pages/Blog/BlogList.test.jsx` | New, 14 tests |
| `src/components/pages/Blog/BlogArticle.related.test.jsx` | New, 1 test |

`/charter` and its form are untouched. `blogApi.js`, `blogIndex.js` and their tests are untouched, so WO-4.48's never-fewer tests are as they were.

## 2. What was delivered, by the order's five rows

**1. Real links.** Each index card and each related-note card is a router `Link`, so it renders `<a href="/blog/<slug>">` around the whole card. Nothing inside a card is focusable. From the prerendered `dist/blog.html`:

```
<a data-note-card="true" class="group block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2" href="/blog/cessna-citation-x-for-sale-2026-market-study"
```

- Ten such anchors in `dist/blog.html`; main's build had 0 anchors to a note on the index.
- Three in a note's prerendered HTML (`dist/blog/cessna-citation-x-for-sale-2026-market-study.html`).
- Keyboard at 1280: Tab lands on the first card (`A`, its href), the ring is `0 0 0 2px white, 0 0 0 4px rgb(2, 132, 199)`, and the next Tab lands on the second card. Capture `index-card-focus-1280.png`.
- The "Read More" button is gone from the card: a button inside a link is a second focus stop and invalid markup.

**2. Thumbnails.** `featuredImageSocial` when the note has one, else `featuredImage`, both through the existing image allow-list. Rendered markup:

```
<img src="https://algxvqsvihyabn9r.public.blob.vercel-storage.com/blog/cmh8ap9bu0000vs6csd5mwq0r/e1a75959f88cfd0c/social.webp" alt="" width="400" height="210" loading="eager" decoding="async" class="w-full h-full object-cover">
```

- The first three cards are `loading="eager"`, the rest `lazy`. Rendered size is 310x163 at 390 and 336x176 at 1280.
- **The blob host does not resize.** A HEAD of the first crop with and without `?w=400` returned the same 88,214 bytes, so no `?w=` was added and the crops are served as stored.
- **Seven of the first ten crops are over the 60 KB target** (table in section 3).

**3. The first screen is the newest note.** The hero section is removed. The first card's top edge is at 236 px at both widths; on main it was at 632 px (390) and 644 px (1280). The document title is still `Market Notes | Penn Jets`. The newsletter form is still below the list. With the hero's h1 gone, the list heading ("Latest Market Notes", or the category's name) is now the page's h1 and card titles are h2.

**4. Ten per page with "Load more".** Ten cards are prerendered. The button is 44 px tall (measured: 44 x 121). One click showed 20 cards and caused no request to `/api/public/*` or to `market-notes.json`. It disappears when none remain. Choosing a chip starts again at ten.

**5. Chips.** Still offered only for categories that have notes; that is now tested (it was not before). A chip shows its category plus every uncategorised note.

## 3. Thumbnail bytes, the first ten cards (built site, 2026-11-29)

All ten have a crop; none is an old note.

| # | Note | Crop served (bytes) | Original it replaces (bytes) | Under 60 KB |
|---|---|---|---|---|
| 1 | cessna-citation-x-for-sale-2026-market-study | 88,214 | 156,690 | no |
| 2 | five-hours-down-three-days-back… | 93,746 | 243,420 | no |
| 3 | gulfstream-production-ramp-up… | 6,482 | 5,914 | yes |
| 4 | cessna-citation-xls-for-sale-2026-market-study | 122,308 | 129,054 | no |
| 5 | bombardier-us-expansion… | 52,520 | 64,220 | yes |
| 6 | learjet-60-crash-in-palm-beach-county… | 25,566 | 72,272 | yes |
| 7 | pre-owned-aircraft-market-q3-2026… | 78,640 | 106,800 | no |
| 8 | dassault-falcon-900b-for-sale-2026-market-study | 66,742 | 84,118 | no |
| 9 | used-aircraft-market-2026… | 109,906 | 222,100 | no |
| 10 | pilatus-pc-12-ngx-for-sale-2026-market-study | 120,606 | 170,786 | no |
| | **Total** | **764,730** | 1,255,374 | 3 of 10 |

Notes 11 to 14 also have crops (72,506; 77,324; 90,486; 96,738). The twelve old notes have none and show their own picture:

| # | Note | Picture (bytes) |
|---|---|---|
| 15 | the-largest-managed-fleet-in-the-world-just-closed… | 163,275 |
| 16 | q3-2026-the-quarter-where-the-paperwork-started… | 110,098 |
| 17 | canadas-proposed-100-aircraft-expensing… | 83,169 |
| 18 | why-we-publish-market-notes | 1,381,311 (the site logo PNG) |
| 19 | the-light-jet-market-in-2026… | 65,273 |
| 20 | pilatus-pc-12-ngx-a-modern-look… | 4,253,344 |
| 21 | september-11-and-the-evolution-of-private-aviation | hotlinked from another site; not rendered |
| 22 | bombardier-us-market-access… | 404 (`Bombardier_Challenger_650.jpg` is not on the site) |
| 23 | how-to-buy-your-first-private-jet-2025… | 404 (`gulfstream.jpg` is not on the site) |
| 24 | sustainable-aviation-the-future-of-private-flying | 2,229,026 |
| 25 | the-state-of-the-private-jet-market-in-q3-2025 | 1,899,694 |
| 26 | jet-charter-vs-ownership-making-the-right-choice | 3,087,432 |

## 4. The index's image bytes, before and after

Image responses on `/blog`, summed from response bodies in headless Chromium. The numbers were the same at 390 and at 1280.

| | Image requests | Image bytes |
|---|---|---|
| **Before** (main's build), on load | 24 | 15,208,635 |
| **After**, on load (ten cards) | 11 | 770,019 |
| After one "Load more" (twenty cards) | 21 | 7,163,543 |

- Before: all 26 cards rendered at once and their images had no `loading` attribute, so everything was fetched on load. The order's note that `loading="lazy"` was already present does not match the file.
- After, on load: the ten crops (764,730) plus the header logo (5,289). In this headless run all ten were fetched without scrolling, so lazy loading did not reduce the first-load figure further.
- The second ten costs 6.4 MB because it includes old notes 18 and 20 (1.38 MB and 4.25 MB). That stays until the old notes get crops (WO-1.39).

## 5. Captures (`docs/audit/mobile-390/wo-4.59/`)

| | 390 | 1280 |
|---|---|---|
| First screen | `index-first-screen-390.png` | `index-first-screen-1280.png` |
| The "Load more" button | `index-load-more-button-390.png` | `index-load-more-button-1280.png` |
| After one "Load more", at card 11 | `index-after-load-more-390.png` | `index-after-load-more-1280.png` |
| Keyboard focus on the first card | | `index-card-focus-1280.png` |

No horizontal overflow at either width.

## 6. Tests, lint, build

```
npx vitest run
 Test Files  23 passed (23)
      Tests  238 passed (238)
exit 0

npm run lint
exit 0

npm run build
✓ built in 4.50s
[postbuild] article bodies: 26 from cache, 0 fetched
[prerender] 41 of 41 routes rendered in 51.6s, 245,367 characters of body text added
  /blog                                                        0 ->   3901 chars  +head meta:keywords
[prerender] 28 note-list read(s) answered from scripts/crm-posts.cache.json; none reached the CRM.
exit 0
```

`/blog` was 12,516 characters of prerendered text with 26 cards; it is 3,901 with ten.

The 15 new tests cover:

- a card is an anchor with the right href, holds the whole card, has nothing focusable inside, and a click navigates;
- the related-note cards likewise;
- the thumbnail source order, no picture for a hotlinked one, and the `width`, `height`, `decoding` and `loading` attributes;
- ten, then twenty, then all, with no fetch for a click, and no button at ten or fewer;
- one h1 and no hero copy;
- the never-fewer rule reaching the page (CRM down, CRM shorter);
- chips only for categories that exist, none when no note has one, the uncategorised note under a chip, the reset to ten, and `?category=` on arrival.

## For the lead

1. **A chip no longer asks the CRM.** Until now each chip sent `GET /api/public/blog?category=<slug>`. The order wants an uncategorised note under every chip and no second read, and the CRM's strict filter cannot return uncategorised notes, so a chip now filters the one list the page already holds. The site makes one list read per visit to `/blog` and never sends `?category=`. This is a change on an integration point; say if you want the request kept.
2. **The crops miss the 60 KB target and the site cannot fix that.** Seven of the first ten are 67 to 122 KB at 1200x630, and the host ignores `?w=`. A 400-wide variant would have to be written by the CRM at upload (a request for T1, with WO-1.39).
3. **The counts in the order are out of date.** There are 26 notes, not 20; 14 have a crop, not nine; 12 old notes have none.
4. **Two old notes point at pictures that are not on the site** (rows 22 and 23 above: 404). Their cards show a grey box. Not new, and not changed here.

## Beyond the letter of the order

- The related-note cards use the crop too (the order asks for it on the index card). It is the same helper, and it replaces the full-size original on every note page.
- Thumbnails have `alt=""`. The card is one link whose text is the title, so repeating the title as alt text would read it twice.
- The card date uses the shared `formatNoteDate` (US English) instead of the browser's locale, so the prerendered and client text agree. That is also needed by WO-4.60.

## Not done

- **No capture of a deployed preview**: a branch deploys nothing on this site. Everything above is the built `dist` served locally.
- **No PR opened by me** (`gh` is not installed): `https://github.com/jspennella314/PennJets-Development-2.0/pull/new/site/wo-4.59-notes-index`.
- **No Lighthouse run.** The image bytes are from the browser's network responses, which the order allows as the alternative.

## Only this repository touched

In the CRM repo, only the three order files under `docs/orders/t4/` were read.
