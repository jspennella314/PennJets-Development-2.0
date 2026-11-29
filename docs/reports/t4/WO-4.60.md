---
wo: WO-4.60
terminal: T4
model: claude-fable-5-2
tested_against: "site/wo-4.60-hydrate a59887d (the order), cut from site/wo-4.59-notes-index 551a1ea, itself on site/wo-4.61-privacy-lead-ads and origin/main 7fd69dc; Node 22.19.0; npx vitest run, the full suite (26 files, 265 passed, exit 0); npm run lint exit 0; npm run build exit 0 (41 of 41 routes, 39 carrying their data); each alone in the foreground, while T3's dev server and capture script were running; hydration checked on the built dist from a local static server through Playwright: 41 routes x 390 and 1280 x production React and a development build of React, the CRM answered from the build caches or aborted, Google aborted"
status: built and pushed on site/wo-4.60-hydrate; one PR for Joseph to merge, after the WO-4.61 and WO-4.59 PRs (this branch contains both); /charter and /gallery left on createRoot; one visible change for Joseph (note dates are now New York dates for every reader)
---

# WO-4.60 report: a prerendered page hydrates instead of rendering again

## Where it is

| Commit | What |
|---|---|
| `a59887d` | **The order**, in one commit |
| This commit | The report and five captures |

The branch is cut from `site/wo-4.59-notes-index` (the order depends on WO-4.59). Merge order: WO-4.61, WO-4.59, then this.

## 1. How it works

- **The page carries its data.** While a page renders, its components record what they rendered with (`src/services/pageData.js`, `record`). After the page settles, `scripts/prerender.mjs` reads that record and writes it into the static page as `<script id="__pj" type="application/json">`, with the route. Every `<` is escaped, so a note's body cannot close the script.
- **`main.jsx` chooses.** `src/mount.jsx` calls `hydrateRoot` when `#root` has content, the data script is there, and it was written for this address. Otherwise it calls `createRoot`, as before. That covers the 404 deep-link shim, a brand-new note and the two routes left out.
- **Components start from the recorded value on a hydrated page**, and only then (`prerendered`, `usePrerenderedState`). After mount they carry on with live data exactly as before.

What each page records:

| Key | Recorded by | Used for |
|---|---|---|
| `article`, `related` | `BlogArticle` | The note and its three related cards |
| `index` | `BlogList` | The first ten notes, the count, the categories with notes |
| `latestNote` | `LatestNote` | The home page's newest-note card |
| `listings` | `useListings` | The home page's inventory (empty today) |
| `bannerDate`, `bannerDaysLeft` | `Header` | The countdown banner's text |
| `year` | `Footer` | The copyright year |
| `stickyObscuring` | `StickyContactBar` | Whether the bar was hidden when the page was captured |

## 2. The order's four rows

**1. Hydrate on prerendered routes.** 39 of 41 prerendered pages carry the script and hydrate. The built note:

```
[prerender] 39 page(s) carry their data for hydration (483,105 bytes in all); left on createRoot: /charter, /gallery.
```

**2. The fetch only when needed.** A hydrated note renders from its data with `loading = false`, then makes one `GET /api/public/blog/<slug>`. A changed note replaces what is shown in one render; an unchanged one changes nothing; a failure leaves the page and logs one `console.warn`. A slug with no data in the page fetches as before, spinner and all.

**3. Kept.**
- The beacon fires once after the hydrated render (section 4).
- The `redirectTo` follow: WO-4.54's two tests pass unchanged, and the background refresh follows a `redirectTo` too.
- The `utm_*` reach the beacon (section 4).
- One `ld+json` per page: of 44 HTML files in `dist`, none has more than one. The data script is `application/json`, in the body.

**4. No hydration warnings.** Zero on every hydrated route in production React, at both widths (section 3).

## 3. Hydration, checked on every route

Each route was loaded at 390 and at 1280, with production React and with a development build of React swapped in for the bundle. A page counts as hydrated when it has the data script and no child of `#root` was removed or replaced.

| | Loads | Hydrated | Hydration messages | Spinner seen |
|---|---|---|---|---|
| Production React, 41 routes x 2 widths, plus 2 loads of a note with the CRM blocked | 84 | 80 (the other 4 are `/charter` and `/gallery`) | **0** | 0 |
| Development React, same routes, plus the query-string and CRM-down cases | 92 | 88 | 4 (below) | 0 |

The three pages the order names, production React:

| Page | Width | Hydrated | Hydration messages | Other console messages | Article fetches | Beacons |
|---|---|---|---|---|---|---|
| `/` | 390 | yes | 0 | 0 | 0 | 0 |
| `/` | 1280 | yes | 0 | 0 | 0 | 0 |
| `/blog` | 390 | yes | 0 | 0 | 0 | 0 |
| `/blog` | 1280 | yes | 0 | 0 | 0 | 0 |
| `/blog/cessna-citation-x-for-sale-2026-market-study` | 390 | yes | 0 | 0 | 1 | 1 |
| `/blog/cessna-citation-x-for-sale-2026-market-study` | 1280 | yes | 0 | 0 | 1 | 1 |

("Other" excludes the browser's own "Failed to load resource" line for the Google tag, which the check aborts.) Across all 26 notes in production React: one article fetch and one beacon each, at both widths.

Also hydrated cleanly in development React: `/blog?category=market-studies`, a note with `?utm_source=…`, and `/`, `/blog` and a note with the CRM blocked.

**The 4 development-only messages** are two old notes at two widths: `bombardier-us-market-access…` and `how-to-buy-your-first-private-jet-2025…`. Their picture is a 404 (WO-4.59 report, rows 22 and 23), so the page hid it at build time and the static HTML carries `style="display: none"` on that `<img>`. React's development build notes the extra attribute; production says nothing, and the picture fails and is hidden again in the browser either way. Fixing the two pictures removes it.

One caveat on the development run: a browser writes `style="a: b;"` where React expects `style="a:b"`, and development React reports only the first attribute difference per page. The check normalised that formatting (in the check only, not in the site) so that a real difference behind it would be reported. That is how the hero video's missing `muted` was found.

## 4. A cold load of a note at 390, throttled

400 kbit/s, 400 ms latency, CPU four times slower; `…/cessna-citation-x-for-sale-2026-market-study?utm_source=linkedin&utm_medium=social&utm_campaign=<slug>`.

| Capture | At | Headline on screen | App running | Spinner |
|---|---|---|---|---|
| `wo-4.60-cold-390-1-first-paint.png` | 6.2 s (first contentful paint 6.0 s) | yes | no | no |
| `wo-4.60-cold-390-2-before-the-app-runs.png` | 11.3 s | yes | no | no |
| `wo-4.60-cold-390-3-app-running.png` | 16.3 s | yes | yes | no |
| `wo-4.60-cold-390-4-settled.png` | after load | yes | yes | no |

- The four captures are byte-identical (175,685 bytes each): nothing on the first screen changed between first paint and the end.
- A watcher on the document counted 0 spinners added and 0 children of `#root` replaced over the whole load. On main the same load shows the note, then a spinner when the app starts, then the note again.
- One article fetch, one list read, one beacon. The beacon's body:

```
POST /api/public/blog/cessna-citation-x-for-sale-2026-market-study/view
{"utm_source":"linkedin","utm_medium":"social","utm_campaign":"cessna-citation-x-for-sale-2026-market-study","sessionId":"a186fe73-…"}
```

The beacon was answered by the check, not by the CRM: from localhost the CRM refuses it by design. A row id from the CRM needs the live site.

## 5. A load with the CRM blocked

Every request to the CRM host aborted. Capture `wo-4.60-crm-blocked-390.png`.

- The note reads: its headline, 6,782 characters of article text, three related notes; no "Note Not Found"; no spinner; `#root` not rebuilt.
- Aborted: `GET /api/public/blog/<slug>`, `GET /api/public/blog`, `POST …/view`.
- The console, in full:

```
error: Failed to load resource: net::ERR_FAILED            (x4, the browser's own lines)
warning: [blog] Could not refresh this note; showing the copy that shipped with the page.
error: Error fetching blog posts: TypeError: Failed to fetch
warning: [blog] Showing the build's list of 26 note(s) instead of the CRM's: the CRM list request failed (Failed to fetch). (crm-failed, WO-4.48)
```

The refresh fails with one warning. The `Error fetching blog posts` line is the related-notes list read, which is WO-4.48's existing message and was not changed.

## 6. What had to change so the first render matches the static page

| Difference | Where | What was done |
|---|---|---|
| Adjacent text nodes (`© {year} Penn Jets`) become one when HTML is parsed, and React reports a text mismatch and renders the whole page again | every page | The prerender writes React's own `<!-- -->` separator between them |
| `muted` is a property, so it was not in the static HTML, and hydration does not set it | home hero video | The prerender keeps the attribute. After hydration: `muted` true, playing (`currentTime` 2.05 s) |
| The banner's day count and the dismissed state come from this browser | home | First render uses the recorded date and count and shows the banner; the effect then sets all three. A reader who dismissed it: banner not in the DOM after load, `--pj-banner-h` 0, no console message (index.html already hides it before paint) |
| The footer's year | every page | Recorded, then set from the clock after mount |
| The sticky bar's hidden state is decided by an observer | every page | Starts from the recorded state, so React knows which class to change |
| Note dates used the browser's time zone; the build runs in UTC | cards, notes, home | `formatNoteDate` uses `America/New_York` for everyone (see "For Joseph") |
| `toLocaleString()` with no locale | `/aircraft` | `en-US` |
| `?category=` on `/blog`: the static page is the unfiltered index | index | The chip is applied straight after the hydration render |

## 7. Tests, lint, build

```
npx vitest run
 Test Files  26 passed (26)
      Tests  265 passed (265)
exit 0

npm run lint
exit 0

npm run build
✓ built in 14.36s
[prerender] 41 of 41 routes rendered in 91.4s, 245,376 characters of body text added
[prerender] 26 view beacon(s) intercepted; none reached the CRM.
[prerender] 26 article fetch(es) answered from cache; none reached the CRM, so none wrote a ContentAnalytics row.
[prerender] 39 page(s) carry their data for hydration (483,105 bytes in all); left on createRoot: /charter, /gallery.
exit 0
```

27 new tests in three files:

- `src/mount.test.jsx` (10): `hydrateRoot` when the data script exists for this address; `createRoot` with no script, an empty `#root`, another address, or unreadable data; data readable only during hydration; a note body cannot close the script.
- `BlogArticle.hydrate.test.jsx` (12): the first render is the note with no spinner; a real `hydrateRoot` over server-rendered HTML of the same data recovers from nothing and keeps the same `h1` node; one fetch; an unchanged note leaves the page alone; a changed note swaps with no spinner; a failure or a 404 keeps the page and warns once; the beacon fires once with the `utm_*` and not again after a swap; a slug with no data shows the spinner then the note; data for another note is not used.
- `BlogList.hydrate.test.jsx` (5): a real `hydrateRoot` of the index from its first ten, the count and the chips; the whole list then replaces them; `?category=` applied after hydration; an empty answer never replaces shipped notes; without data it loads as before.

WO-4.54's `redirectTo` tests and WO-4.48's never-fewer tests pass unchanged.

## Left on createRoot

- **`/charter`.** The quote form splits into steps below 640 px, decided from the viewport at first render. The static page is rendered at 1280, so a phone's first render differs from it; hydrating would need a change to the form, which is under the hold. No file under `Charter/` changed, and `dist/charter.html` is identical to main's build once the asset hash is masked (27,365 bytes both).
- **`/gallery`.** Its image list is set in an effect and not recorded. It is not in the order's three pages; it renders as it always has.

## For Joseph

**Note dates are now New York dates for every reader.** Until now a date was formatted in each reader's own time zone, and the static page in the build's (UTC). A note published in the evening could show one date in the static page and another once the app loaded, and that difference breaks hydration. One zone fixes it; I chose `America/New_York` because that is where Penn Jets is. A reader in London or Los Angeles now sees the New York date. Say if you want a different zone.

## For the lead

1. **Page weight.** The data adds 483,105 bytes across 39 pages. The Citation X note's HTML went from 34,148 to 51,247 bytes, the index to 56,119. A note whose `content` equals its `contentHtml` (21 of 26) ships the body once in the data, not twice.
2. **Related notes still make a list read.** After hydration a note makes its one article fetch, and separately the existing list read for "More Market Notes" (the build's file, then `GET /api/public/blog`). The order's "one fetch" is the article's; I did not remove the list read.
3. **A prerender timing gap, found and closed.** One build that ran while the machine was busy (T3's dev server and capture script; the bundle step took 30 s) captured nine pages before their note list had rendered: the home page without its newest-note card and eight notes without related notes. The build still exited 0. The prerender waited a fixed 300 ms after the network went idle; main has the same wait. It now waits for the page to stop changing (same 300 ms when nothing moves, 8 s cap). The next build, also under load, captured all 41 pages whole.
4. **One build failed with `EBUSY`** clearing `dist/images/Gallery/pc12-charter-hero.jpg`, a copy of one of the 20 untracked Gallery files. Something had the file open. The retry passed. If Joseph is adding those files through OneDrive, a local build can hit this again; Pages builds from a clean checkout and cannot.
5. **Rule for future site work:** any state that changes between mount and the prerender's snapshot has to go through `usePrerenderedState` or `prerendered`/`record`. React does not repair an attribute that differs at hydration. The comment at the top of `src/services/pageData.js` says so.

## Not done

- **No capture of a deployed preview**: a branch deploys nothing on this site. Everything above is the built `dist` served locally. The live check after merge is the same three pages, and the beacon's row id.
- **No GIF**; the order allows a capture sequence, which is the four frames in section 4.
- **No PR opened by me** (`gh` is not installed): `https://github.com/jspennella314/PennJets-Development-2.0/pull/new/site/wo-4.60-hydrate`.

## Only this repository touched

In the CRM repo, only the three order files under `docs/orders/t4/` were read. T3's node processes were listed, to explain the load, and left alone.
