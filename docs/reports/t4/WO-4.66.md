---
wo: WO-4.66
terminal: T4
model: claude-opus-5-5
tested_against: "site/wo-4.66-banner-dismissals d47f6f0, cut from site/banner-last-day f223607 (origin/main is still e8b4b53: neither WO-4.63 nor the banner branch is merged); Header tests 3 files, 77 passed (vitest related on Header.jsx and bannerKeys.js finds no others); eslint exit 0; npm run build exit 0 (44 of 44 routes); captures by Playwright 1.63 with the clock (page.clock) and the stored keys set before any script runs, on dist/ served by a GitHub-Pages-like server, every non-local request aborted; no full suite (T3 is the other builder)"
status: built and pushed; one PR for Joseph; DATED: must be merged before 31 December; merge after WO-4.63 and site/banner-last-day (this branch contains the latter)
---

# WO-4.66 report: dismissing "Happy New Year!" no longer hides the 2027 countdown

## Where it is, and the merge order

| Commit | What |
|---|---|
| `d47f6f0` | **The order**: item 1 (two dismissals) and item 2's comments (the 31 December line is approved) |
| This commit | The report and 10 captures |

**Branch:** `site/wo-4.66-banner-dismissals`. **Neither WO-4.63 nor `site/banner-last-day` is merged** (`origin/main` is still `e8b4b53`), so, as the order says, it was cut from **`f223607`**, the head of `site/banner-last-day`. That branch carries WO-4.63.

**Merge order:** WO-4.63, then this PR. It contains `site/banner-last-day`, so merging it brings in the 31 December line too. Either merge that branch first or let this one carry it; the history is the same. **It must be merged before 31 December.**

## Item 1: two dismissals

The rule lives in one place, `src/components/layout/Header/bannerKeys.js`:

| Day | Message | Closing it writes | It is hidden by |
|---|---|---|---|
| 1 January | the greeting, "Happy New Year!" | `pj.banner.<year>.newyear` | `.newyear` only |
| Every other day (31 December's "Last day to close" line included) | the countdown | `pj.banner.<year>.countdown` | `.countdown`, **or the old `.dismissed`** |

The header (`Header.jsx`):
- After hydration it reads the stored keys on **every render**, not once at load. A tab left open from 1 to 2 January therefore shows the countdown after the greeting was closed (the minute tick changes the message).
- A dismissal made in this page view counts even where storage throws, as before.
- The hydration render still ignores storage, so it matches the prerendered HTML.

**The pre-paint script in `index.html`** applies the same rule before the app starts:
- It is now wrapped in a function, so it adds no globals.
- `bannerKeys.test.js` runs **the script as written** against `bannerKeys.js`: 5 days (30 Dec 2026 to 3 Jan 2027) × 8 stored-key sets, so the two cannot drift.
- Once the app has read the stored keys, it removes the pre-paint class in a layout effect, before paint. Left in place, that class (which nothing ever removed) would hide a countdown the app means to show.

**Who sees what.** Anyone who closed this month's 2026 countdown under the old code has `pj.banner.2026.dismissed`. That still hides the countdown and the 31 December line, and they see "Happy New Year!" on 1 January.

## Item 2: the 31 December line

Item 2 was already done, as Joseph's approved line, "Last day to close a 2026 acquisition", built on `site/banner-last-day`. In this branch the comments that still called it proposed now say approved: `Header.jsx`, `Header.bannerDates.test.jsx`, and the note `docs/reports/t4/banner-last-day.md` (its front matter and an "Approved" line at the top, with the original proposal text kept below as the record). The lead's point is noted: a branch without an order file is not an order, and next time the proposal comes in a report and the work waits for the order.

## Tests with the clock set

`Header.bannerDates.test.jsx`:

| Case | Result |
|---|---|
| 30 Dec 10:00 / 31 Dec 00:01 and 23:00 / 1 Jan 00:00 and 23:59 / 2 Jan 00:00 and 12:00 | "…: 1" / "Last day to close a 2026 acquisition" / "Happy New Year!" / "Days left to close a 2027 acquisition: 363" |
| Countdown closed on 31 Dec | writes `pj.banner.2026.countdown` (not `.dismissed`); the greeting is there on 1 Jan |
| **Greeting closed on 1 Jan** | writes `pj.banner.2027.newyear`; **2 Jan shows "…2027 acquisition: 363"** |
| **Count closed on 2 Jan** | writes `pj.banner.2027.countdown`; **3 Jan stays hidden** |
| **An old `pj.banner.2026.dismissed`** | hides 30 and 31 Dec; does not hide the 2027 greeting |
| A tab open from 1 Jan 23:59:30 with the greeting closed | shows the count one minute later |
| A tab open from 31 Dec 23:59:30 with the countdown closed | shows the greeting one minute later |
| The pre-paint class on `<html>` and the app's decision | the class goes, the app shows the count |

`bannerKeys.test.js` has 4 rule tests, 40 pre-paint cases (5 days × 8 key sets) checked against the module, and the three cases the order names. In `Header.test.jsx`, `KEY` is now what a dismissal writes today.

```
npx vitest run src/components/layout/Header/
 Test Files  3 passed (3)
      Tests  77 passed (77)
```

`npx vitest related src/components/layout/Header/Header.jsx src/components/layout/Header/bannerKeys.js --run` finds the same 3 files: no other test renders the header. No full suite was run, because T3 is the other builder.

## Lint and build

```
npx eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0
lint exit=0

npm run build
✓ built in 9.11s
[postbuild] wrote 44 HTML files (30 Market Notes) and sitemap.xml with 44 URLs
[prerender] 44 of 44 routes rendered in 76.5s, 280,272 characters of body text added
[prerender] 44 Google Ads tag request(s) blocked; none reached Google.
[prerender] 43 page(s) carry their data for hydration (548,501 bytes in all); left on createRoot: /charter.
build exit=0
```

`dist/index.html` carries the new pre-paint rule. The 44 `ERR_FAILED` lines are the 44 blocked Google Ads requests. The build refreshed the note cache (30 fetches, one ContentAnalytics row each); the cache was restored rather than committed.

## In the browser: the built home page, date mocked, keys stored before any script ran

| Case | Pre-paint hid it | The banner after the app ran |
|---|---|---|
| 31 Dec, nothing stored | no | "Last day to close a 2026 acquisition" |
| 1 Jan, nothing stored | no | "Happy New Year!" |
| **2 Jan, after a 1 Jan dismissal** (`2027.newyear`) | **no** | **"Days left to close a 2027 acquisition: 363"** |
| 3 Jan, after a 2 Jan countdown dismissal (`2027.countdown`) | yes | none |
| 31 Dec, the old `2026.dismissed` | yes | none |

The results were the same at 390 and 1280. In every case the pre-paint decision and the app's decision agree, so nothing flashes. The class is gone after the app runs, and there are no hydration errors.

**Captures**, in this folder, `wo-4.66-banner-*-{390,1280}.png`:
- `31dec`, `1jan`;
- `2jan-after-1jan-dismissal`;
- `3jan-after-2jan-countdown-dismissal`;
- `31dec-old-key`.

## Untouched

The banner's words, the home-page-only rule and its layout are unchanged, apart from item 2's line. The payloads, the beacon, analytics and `/charter` are untouched. The 23 untracked files under `public/images/Gallery/` are untouched.

## Next

WO-4.67 (the privacy policy line for WO-3.74) is **held**. Its file says "Held until WO-3.74 is accepted", and the README lists it as held on T3's order. I have not started it. When it goes active, I build it and bring both success-message options for Joseph to choose from, building neither until he does.
