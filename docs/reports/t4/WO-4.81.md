---
wo: WO-4.81
terminal: T4
branch: site/wo-4.81-nearby-wording (from site main c072f65)
model: claude-opus-5-5
tested_against: "the built branch (code commit below), served with vite preview on http://localhost:4177/, beside live www.pennjets.com (main c072f65), Chromium via Playwright at 1280, 2026-12-20; on both, every request off the site aborted (no beacon, no analytics) and the webhook POST stubbed (nothing sent)"
date: 2026-12-20
status: built and pushed; waits for the lead's audit and Joseph's word
---

# WO-4.81 report: the notice says "A nearby airport that fits"

## The change

`src/components/pages/Charter/charterTrip.js`, both notice sentences (Midsize and Light):
"Nearest airport that fits: " becomes **"A nearby airport that fits: "**. Nothing else in either
sentence changed: the airport and runway before the phrase, the named airport, code and distance
after it, and the two approved endings are word for word as before.

## Every place the phrase appeared (search of `src` and the built `dist`)

| Place | What it was | Done |
|---|---|---|
| `charterTrip.js` (`MIDSIZE_SENTENCE`) | the Midsize sentence | changed |
| `charterTrip.js` (`LIGHT_SHORT_RUNWAY_SENTENCE`) | the Light sentence | changed |
| `charterTrip.js`, the comment above `shortRunwayFor` | "The nearest airport that fits, for a chosen airport…" describes the function, does not quote the sentence | reworded to "An airport that fits near a chosen airport…", because the claim is the one Joseph corrected |
| `charterTrip.test.js`, three expected sentences | tests | changed |
| `Charter.test.jsx`, three expected sentences | tests | changed |

- **What the search found nothing in:**
  - No screen-reader label or title attribute holds the phrase. The notice is a
    `role="status"` paragraph whose text is the sentence itself.
  - The prerendered `/charter` file doesn't hold it either, because the notice appears only after
    a choice.
- **Built `dist`:** the old phrase is in no file. The new phrase is only in the app bundle.
- **Not changed:** past reports (`docs/reports/t4/WO-4.70.md`, `WO-4.78.md`) quote the old
  sentence as it was then. They are records, so I left them alone.
- A short comment above the two sentences records the change and Joseph's reason.

## Evidence (WO-4.81-evidence.txt): the branch beside live

| Case | Branch | Live today |
|---|---|---|
| Montauk (MTP), Light jet | "Montauk Airport (3,246 ft runway) is short for a light jet. **A nearby airport that fits:** Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop." | the same, with "Nearest airport that fits:" |
| Montauk (MTP), Midsize jet | "Montauk Airport (3,246 ft runway) is short for a midsize jet. **A nearby airport that fits:** Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop." | the same, with "Nearest" |
| East Hampton (JPX), Midsize jet (fits a light jet, not a midsize) | "Town of East Hampton Airport (4,255 ft runway) is short for a midsize jet. **A nearby airport that fits:** Francis S Gabreski Airport (FOK), 19 nm. We will confirm with the operator, or choose Light jet." | the same, with "Nearest" |

The airports and distances are the same as live. The airport named is still the place list's
suggestion (FOK for Montauk, with JPX nearer), as Joseph asked.

**The request for TEB to MTP on Light jet**, sent with the request blocked, is **byte-identical
on the branch and on live**: `Suggested airport: FOK (Westhampton Beach, NY)`,
`"toSuggested":"FOK"`, `"fromSuggested":null`. The full body is in the evidence file.

## Checks

- Lint: 0 problems.
- vitest: 38 files, 492 tests passed.
- `npm run build`: 44 HTML files, sitemap 44 URLs, prerender 44 of 44. The `ERR_FAILED` lines are
  the blocked Google tag, as always.
- `scripts/*.cache.json` restored.

## Running

The WO-4.81 build was served on http://localhost:4177/ for this evidence. After the report,
4177 goes back to WO-4.82 (the order Joseph is to look at first). A form sent from it is a real
lead.
