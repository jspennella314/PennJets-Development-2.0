---
wo: WO-4.63
terminal: T4
model: claude-opus-5-5
tested_against: "site/wo-4.63-s7-s9-banner 55f9a4f on origin/main e8b4b53 (PR #26's merge; live). Touched tests: npx vitest related on every changed source file plus the two new test files (23 files, 223 passed); eslint exit 0; npm run build exit 0 (vite build + postbuild + prerender, 44 of 44 routes); no full suite (T3 is the other builder). Browser checks by Playwright 1.63 against dist/ served by a GitHub-Pages-like server (a file, else path.html, else 404.html with status 404) on :4176, every non-local request aborted; before = live https://www.pennjets.com read 2026-12-15 with the CRM and Google blocked"
status: built and pushed on site/wo-4.63-s7-s9-banner; one PR for Joseph to merge; three items need a word (Needs Joseph, Needs the lead)
---

# WO-4.63 report: S7 (touch targets and text), S9 (errors and the gallery), and the year-end banner

Branch `site/wo-4.63-s7-s9-banner`, cut from `main` at `e8b4b53`.

| Commit | What |
|---|---|
| `55f9a4f` | **The order**: all code and tests |
| This commit | The report and 34 captures |

**Cache.** The build refreshed the note cache: 30 fetches, one ContentAnalytics row each. That refresh is **not committed** on this branch. WO-4.65's branch already carries a cache commit, and a second one here would conflict at merge, so the cache files were restored to `main`'s copy after the captures. A build always refetches, so nothing is lost.

**Merge order:** the two branches touch no file in common, so either PR can go first.

## Needs Joseph

1. **The banner on 30 and 31 December.** The count is whole days to 31 December 23:59:59, rounded down. So it reads **"Days left to close a 2026 acquisition: 1"** on 30 December, and **"…: 0"** all day on the 31st, which is the last day a deal can close. If he wants the last day to read 1 (counting today), that is a one-line change, but the words and the rule are his. I changed nothing.
2. **1 January: "Happy New Year!"**, with no count, all day. That is the text the WO-4.29 comment calls the lead's reading of his instruction. On 2 January it reads **"Days left to close a 2027 acquisition: 363"**. Nothing is empty or wrong in the text. Whether "Happy New Year!" is what he wants is his call. Code unchanged.
3. **`/charter`: two text items left under the hold.** The order's S7 list includes "benefit copy" and the "By submitting" lines. On `/charter` they are the "Why charter through a broker" block (14 px) and the "By submitting" line (12 px). The hold allows label and touch-target sizes only, so both stay as they are, as the order says to do. On Buy, Sell and Consulting the same lines went to 16 px. Joseph can release the two `/charter` items once the hold ends.

## Needs the lead

1. **"Disclosure links".** No disclosure on the site contains a link. The broker disclosure in the footer and on `/charter` is plain text. The roadmap row the order cites (§6d 3.3) is in the PennForce repo, outside the read scope I have. The credit links (the image disclosure) are now 44 px. If "disclosure links" means something else, name it and it is a small follow-up.
2. **The deep-link path changed (S9's 404 item).** See section 2c. It does not touch the beacon or any CRM call: the redirect, its query string and its hash are the same, and only the page it lands on changed. But it is the path a social link to a note newer than the build takes, so it is named here for the audit.

## 1. S7: touch targets and text

Measured in the browser on the built site at 390 px:

| Item | Before (live) | After |
|---|---|---|
| Footer links (19) | 24 px rows, 12 px gaps | **44 px** minimum each |
| Footer columns at 390 | 1 | **2** (column x = 16, 207 px); the company block spans both |
| Market Notes chips (All, Market Studies, Market Notes) | 36 px | **44 px** each |
| Image-credit links ("Duncan Kirk / Wikimedia Commons", "CC BY 4.0") | 16 px | **44 px** each (`inline-block py-[14px]`) |
| Form labels: Buy, Sell, Consulting, Contact, PennShare, the note's contact form, **/charter** | 14 px | **16 px** (and Buy's legend and option labels, PennShare's consent label) |
| Sticky bar labels (Call / Request a Quote) | 14 px, bar 71 px | **16 px**, bar **75 px**; `main`'s bottom padding 72 → **76 px** so nothing sits under it |
| "By submitting" lines: Buy, Sell, Consulting | 12 px | **16 px** |
| Benefit sidebars: "How buying with Penn Jets works", "How selling works", "What we advise on" | 14 px | **16 px** |
| /charter "By submitting" line, /charter benefit copy | 12 px, 14 px | **unchanged** (the hold) |
| `<img>` with width and height | 6 sites missing them | **243 images across 45 routes (every sitemap URL, the 404, /about, /pennshare): 0 missing** |

**Width and height** were added where they were missing, from each file's real pixel size:
- the header logo, 192×192;
- the team photo, 256×256;
- PennShare's photo, 1536×1024, twice;
- the article hero, 1600×900, which is the ratio of its fixed 16:9 box;
- `AircraftDetail`, 1600×900. It is not routed today, but its file is in `src`.

Each image's `className` already sets its rendered size, so no layout changes.

**Which reading of "benefit copy".** The only block named Benefits at 14 px is on `/charter`, which is under the hold. PennShare's benefits were already 16 px. I read "benefit copy" as the sidebar beside each form on Buy, Sell and Consulting, and changed those. Say if it meant something else.

**Back-forward cache.** Nothing in the site blocks it, so nothing was changed:
- No `unload`, `beforeunload` or `pagehide` listener appears in `src`, in the shipped bundle (`dist/assets/index-*.js`), or in `index.html`, `spa.html` or `404.html`.
- Live pages are served with `Cache-Control: max-age=600`, not `no-store`.
- Automated Chrome cannot complete a restore. With its cache enabled, Chrome's DevTools reports `Circumstantial:BrowsingInstanceNotSwapped` and `Circumstantial:BackForwardCacheDisabledForDelegate`, and **live pennjets.com gives the same two**. Both come from the automation, not the page, and Chrome reports no page-caused reason. A last check by hand in a normal Chrome (DevTools → Application → Back/forward cache → Test) is the one thing a headless run cannot give.

**`/charter`, sizes only.** The diff of `Charter.jsx` is nine lines, each `text-sm` → `text-base` on a label's `<span>`. No field, step, order, anchor or Google Ads call changed. Compare `wo-4.63-charter-form-before-live-390.png` with `…-after-390.png`, and likewise at 1280.

## 2. S9: errors and the gallery

### a. The newsletter forms

Both forms printed `data.error || 'Subscription failed. Please try again.'`: `NewsletterSignup.jsx`, and BlogList's own copy of the form. They now print **"Subscription failed. Please try again."** in every failure case. That sentence was already the site's own, so there is no new copy. The payload, the endpoint and the "Network error" path are unchanged. Contact's form already shows a fixed error state and never printed the CRM's text, so it was not touched.

### b. `/gallery` is removed

| | Result |
|---|---|
| The router | `/gallery` → `<Navigate to="/" replace>`. In the browser, a client-side visit to `/gallery?utm_source=x` landed on **`/`**. |
| A direct hit on Pages | postbuild writes `dist/gallery.html`, a stub (status 200) with `location.replace("https://www.pennjets.com/" + location.search + location.hash)`, `refresh 0 → https://www.pennjets.com/`, canonical `/` and `noindex`. It is the same template as `/services`. |
| Removed | `Gallery.jsx`, its route meta (`siteMeta.js`; it was noindex, so never in the sitemap), its `NO_HYDRATE` entry (`/charter` is now the only page left on createRoot), and the footer's unused `gallery` icon and its import. |
| Links | No menu or footer entry linked to it. Nothing else in `src` does. |
| Kept | **`public/images/Gallery/`**, whose tracked pictures are the featured images of live notes. Also `robots.txt`'s `Disallow: /gallery`, which is harmless now that the address is a noindex stub. |

### c. The 404 page no longer loads the hero video

**What happened before.** Pages answers an unknown address with `404.html`, whose script sent the browser to `/?/<path>`. That is the **home page's prerendered HTML**, so its `<video>`, its poster and the newest note's picture started downloading before the app read the path and showed "Page not found". Measured on live at 390 and at 1280: `falcon-hero-poster-1080.webp`, `Falcon-Hero-Flyover-1080.mp4`, and the newest note's `main.webp`.

**The fix.**
- `404.html` now sends the browser to **`/spa.html?/<path>`**.
- postbuild writes `spa.html` as the app shell with no prerendered body: default head, `noindex`, not a route, never in the sitemap. Prerender skips it (`NEVER_PRERENDER`).
- `index.html`'s decode script accepts both `/spa.html?/…` and the old `/?/…`, so a cached copy of the old `404.html` still works.

**After**, on the built site, at both widths:

```
404 /no-such-page-wo463
200 /spa.html?/no-such-page-wo463
final URL /no-such-page-wo463, h1 "Page not found", robots noindex
media and image requests: none
```

**The query string survives.** `/blog/a-note-newer-than-the-build?utm_source=linkedin&utm_medium=social&utm_campaign=a-note#frag` ended at exactly that address in the browser. `src/seo/spaRedirect.test.js` runs the real `404.html` script and the real decode script against a fake `location`. It covers three round trips (one with `%26` in a value), the old `/?/` form, and an ordinary page left alone.

### d. The untracked files under `public/images/Gallery/`

**There are 23, not 22.** `atlantic-valuation-1920x1080.png` was written at 10:47 today, during this session, by someone else; it matches today's new note on the Atlantic Aviation valuation. **None is committed or deleted.** The commit holds no file under `public/images`.

The "used by" column checks each name against the 30 notes in the build's cache and against `src`. **None of the 23 is used by the site.** The notes' pictures come from the CRM's image store or from tracked files.

| File | Size | What it is | My reading |
|---|---|---|---|
| `Field_Drawings_163_Elmwood_Operator_Rev5 (1).pdf` | 293 KB | PDF | **Unrelated**: construction drawings. It would be published if committed. |
| `ConvertTiffToPDF.pdf` | 46 KB | PDF | **Unrelated**: a conversion output. |
| `JetA_hero.txt` | 382 KB | a JPEG named .txt, 2000×1086 | **Duplicate**: byte-identical to `jet-a-tanks-hero.jpg` |
| `signature fbo.txt` | 192 KB | a JPEG named .txt, 1600×555 | **Duplicate**: byte-identical to `luton-signature-1600.jpg` |
| `luton-airport.txt` | 187 KB | a JPEG named .txt, 1280×739 | A Luton picture with the wrong extension; not used |
| `jet-a-tanks-hero.jpg` | 382 KB | 2000×1086 | A note-sized hero (Jet A); not used by any note here |
| `luton-signature-1600.jpg` | 192 KB | 1600×555 | Note-sized (Luton / Signature); not used |
| `Aviation_Fuel_Tanks.jpg` | 5.5 MB | 3818×2073 | The full-size original behind the Jet A hero, by its subject; not used |
| `N722BD_Sint_Maarten_(1).jpg` | 13.1 MB | 4525×2021 | The full-size original of the Learjet 60 note's picture. The cache names it only as the Wikimedia source link in that note's credit. Not used as a file. |
| `learjet-60-n722bd-1920.jpg` | 324 KB | 1920×858 | The resized version of the Learjet picture; not used (the note's picture is in the CRM store) |
| `1253326_1743279713.jpg` | 1.2 MB | 1500×1019 | A stock-style download name; not used |
| `atlantic-valuation-1920x1080.png` | 122 KB | 1920×1080 | New today; matches the Atlantic Aviation note; not used by it here |
| `challenger-350-market-study-960.jpg` | 114 KB | 960×545 | Note-sized (Challenger 350 study); not used |
| `citation-x-market-study-1920.jpg` | 360 KB | 1920×1184 | Note-sized (Citation X study); not used |
| `citation-xls-960.jpg` | 189 KB | 960×640 | Note-sized (Citation XLS study); not used |
| `falcon-900-market-study-960.jpg` | 135 KB | 960×720 | Note-sized (Falcon 900B study); not used |
| `pc12-ngx-market-study-1280.jpg` | 192 KB | 1280×720 | Note-sized (PC-12 NGX study); not used |
| `pc12-charter-hero.jpg` | 380 KB | 1800×1350 | A charter hero (PC-12); not used |
| `g700-1920.jpg` | 379 KB | 1920×1280 | G700; not used |
| `global-express-960.jpg` | 113 KB | 960×640 | Global Express; not used |
| `jfk-ground-stop-1920.jpg` | 397 KB | 1920×1282 | Matches the FAA ground-stop note; not used |
| `ebace-static-display-hero.jpg` | 388 KB | 2000×1333 | An EBACE static display; not used |
| `dark gulfstream.webp` | 7 KB | 960×640 | A Gulfstream; not used |

Joseph decides what stays, moves or goes. The two PDFs are the ones that must never reach `public/`.

## 3. The year-end banner (no code change)

`src/components/layout/Header/Header.bannerDates.test.jsx` renders the header with the clock set. All pass:

| Local time | The banner |
|---|---|
| 30 Dec 2026 10:00 | Days left to close a 2026 acquisition: 1 |
| 31 Dec 2026 00:01 | Days left to close a 2026 acquisition: 0 |
| 31 Dec 2026 23:00 | Days left to close a 2026 acquisition: 0 |
| 1 Jan 2027 00:00 | Happy New Year! |
| 1 Jan 2027 23:59 | Happy New Year! |
| 2 Jan 2027 00:00 | Days left to close a 2027 acquisition: 363 |
| 2 Jan 2027 12:00 | Days left to close a 2027 acquisition: 363 |
| A tab open at 31 Dec 23:59:30, one minute later | turns from "…: 0" to "Happy New Year!" (the minute tick) |

**Does the per-year dismissal reset? Yes, as intended.**
- A dismissal on 31 December writes `pj.banner.2026.dismissed`, and the banner is back ("Happy New Year!") on 1 January 2027.
- A dismissal on 1 January writes `pj.banner.2027.dismissed`, and it stays dismissed on 2 January.
- One edge: a tab **left open** since a 31 December dismissal stays dismissed after midnight until it is reloaded, because the dismissal state is read on load. That is harmless, and the test pins it.

The captures were taken in the browser on the built site with the date mocked (`page.clock`), at 390 and 1280: `wo-4.63-banner-31dec-*`, `-1jan-*`, `-2jan-*`. The text read in the browser matched the table.

## Captures (in this folder)

"Before" is the live site (= `main` `e8b4b53`); "after" is this branch's build. Fixed chrome is hidden in the element captures so it does not cover them.

| Surface | 390 | 1280 |
|---|---|---|
| Footer | `wo-4.63-footer-{before-live,after}-390.png` | `…-1280.png` |
| Market Notes chips | `wo-4.63-chips-{before-live,after}-390.png` | `…-1280.png` |
| Image credit | `wo-4.63-credit-{before-live,after}-390.png` | `…-1280.png` |
| /buy form, sidebar, By submitting | `wo-4.63-buy-form-{before-live,after}-390.png` | `…-1280.png` |
| **/charter form (sizes only)** | `wo-4.63-charter-form-{before-live,after}-390.png` | `…-1280.png` |
| Sticky bar | `wo-4.63-sticky-{before-live,after}-390.png` | `…-1280.png` |
| 404 page | `wo-4.63-404-{before-live,after}-390.png` | `…-1280.png` |
| Banner, date mocked | `wo-4.63-banner-{31dec,1jan,2jan}-390.png` | `…-1280.png` |

## Tests, lint, build

```
npx vitest related <every changed source file> src/seo/spaRedirect.test.js src/components/layout/Header/Header.bannerDates.test.jsx --run
 Test Files  23 passed (23)
      Tests  223 passed (223)

npx eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0
lint exit=0

npm run build
✓ built in 12.35s
[postbuild] wrote data/market-notes.json: 30 note(s), 36,675 bytes
[postbuild] wrote the /services stub -> /#paths
[postbuild] wrote the /gallery stub -> /
[postbuild] wrote 44 HTML files (30 Market Notes) and sitemap.xml with 44 URLs
[prerender] 44 of 44 routes rendered in 85.9s, 280,272 characters of body text added
[prerender] 44 Google Ads tag request(s) blocked; none reached Google.
[prerender] 43 page(s) carry their data for hydration (547,727 bytes in all); left on createRoot: /charter.
build exit=0
```

The `console errors during render` lines under prerender are the 44 blocked Google Ads requests, one per route, as in every build.

**Tests changed:**
- New: `spaRedirect.test.js` (7 tests) and `Header.bannerDates.test.jsx` (11 tests).
- `redirectStub.test.js` has 2 new tests for the gallery stub.
- `imageCredit.test.jsx`: the pinned link class now includes `inline-block py-[14px]`. That is the S7 change; the words, links and order are unchanged. These four tests failed before the update, with the class as the only difference.

No full suite was run, because T3 is the other builder.

## Untouched

The lead and newsletter payloads, webhook IDs, the view beacon, analytics and the Google Ads tag are all untouched. On `/charter`, only label sizes changed. No new copy. No call into the CRM changed. I read the PennForce repo read-only, limited to `docs/orders/t4/`, with Joseph's permission for this session.

## Next

WO-4.64 (Market Notes endless scroll), per the README.
