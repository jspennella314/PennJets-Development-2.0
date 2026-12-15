---
change: the year-end banner's 31 December line (Joseph's request, 2026-12-15; recorded by the lead as WO-4.66 item 2)
terminal: T4
model: claude-opus-5-5
tested_against: "site/banner-last-day fa56f16, cut from site/wo-4.63-s7-s9-banner 9bc9a28 (the dated banner test lives there); Header tests 2 files, 28 passed; eslint exit 0; npm run build exit 0 (44 of 44 routes); captures by Playwright 1.63 with the clock set (page.clock), on dist/ served by a GitHub-Pages-like server, every non-local request aborted"
status: built and pushed; APPROVED by Joseph 2026-12-15 as written ("Last day to close a 2026 acquisition"; "Happy New Year!" stays); WO-4.66 item 1 is built on top of it; merge after WO-4.63
---

# The banner on 31 December: words in place of the 0

> **Approved, 2026-12-15.** Joseph approved the line as written and kept "Happy New Year!" on 1 January. The lead recorded it as WO-4.66 item 2. Built without an order file, which the lead notes is not to happen again: next time a proposal comes in a report, and the work waits for the order. The text below is the note as it went to him.

Joseph asked for the 31 December banner to show words instead of the count's 0, keeping "Happy New Year!" on 1 January. His message said `"[YOUR WORDS]"`, so the sentence below is **proposed**. It follows the existing line's wording, makes no claim the banner does not already make, and is his to approve or replace before this merges.

## Before and after (for approval)

| Day (local) | Before | Proposed |
|---|---|---|
| 30 December | Days left to close a 2026 acquisition: 1 | *Unchanged* |
| **31 December, all day** | **Days left to close a 2026 acquisition: 0** | **Last day to close a 2026 acquisition** |
| 1 January | Happy New Year! | *Unchanged* (kept, as asked) |
| 2 January | Days left to close a 2027 acquisition: 363 | *Unchanged* |

The year is read from the date, as before, so next year the line reads "Last day to close a 2027 acquisition" with no edit. Swapping in different words is one line in `Header.jsx` and two in the dated test.

## What changed

- `Header.jsx`: `bannerDateFor` also sets `isLastDay` (month 11, day 31), and the banner prints the line on that day. Nothing else changed: dismissal, the per-year key, the home-page-only rule and the layout are as they were.
- `Header.bannerDates.test.jsx`: 31 December at 00:01 and 23:00 now expect the line. A new case covers a tab left open from 30 December 23:59:30, which turns from "…: 1" to the line within a minute. The case of a tab crossing into 1 January still turns from the line to "Happy New Year!".
- `Header.test.jsx`: the test that runs against today's real date also accepts the line if the suite happens to run on 31 December.

## Evidence

```
npx vitest run src/components/layout/Header/
 Test Files  2 passed (2)
      Tests  28 passed (28)
eslint exit 0
npm run build exit 0: 44 of 44 routes; 43 pages carry hydration data
```

**The browser, with the clock set:**

| Date | 390 | 1280 |
|---|---|---|
| 30 Dec | "Days left to close a 2026 acquisition: 1" | the same |
| 31 Dec | "Last day to close a 2026 acquisition" | the same |
| 1 Jan | "Happy New Year!" | the same |

There were no hydration errors on any of the three days.

Captures in this folder:
- after: `banner-last-day-{30dec,31dec,1jan}-{390,1280}.png`;
- before, for 31 December: `wo-4.63-banner-31dec-{390,1280}.png`, from WO-4.63's build.

**Merge order:** after WO-4.63, whose branch this was cut from. It touches no file that WO-4.64 or WO-4.65 changes.

**Cache:** the build refreshed the note cache (30 fetches, one ContentAnalytics row each); it was restored rather than committed.
