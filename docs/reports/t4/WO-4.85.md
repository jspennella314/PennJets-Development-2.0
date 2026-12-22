---
wo: WO-4.85
terminal: T4
branch: site/wo-4.85-no-default-size (from site main a98548a)
model: claude-opus-5-5
tested_against: "the built branch at 2a8f389, served with vite preview on http://localhost:4177/ (stopped afterwards to free memory), headless Chromium via Playwright at 390 and 1280; every request off localhost aborted, the webhook POST stubbed (nothing sent); 2026-12-22"
date: 2026-12-22
status: built and pushed; for the lead's gate
---

# WO-4.85 report: no preselected aircraft size on /charter

## What changed (`src/components/pages/Charter/Charter.jsx`)

1. **`tier` starts as `null`**, at load and in `reset()`, which also runs after a sent request.
   The comment above `SELECTABLE_TIERS` now says so.
2. **Ranking before a choice is as for a light jet.** The two `AirportField`s get
   `tier ?? "light"`. `searchAirports` never sees null.
3. **No notice before a choice.** `shortRunway` gets the real `tier`. With null it has no
   sentence, so it returns null. A short airport picked first gets its notice when the size is
   chosen.
4. **The message.** "Request a quote" with no size shows Joseph's line, **"Choose an aircraft
   size."**:
   - it sits directly under the tiles, as `role="alert"`;
   - the tile group points to it with `aria-describedby`;
   - focus moves to the first tile (Turboprop), so a phone scrolls up to it;
   - the page stays on step 1 and nothing is sent;
   - choosing a size clears the line.

   The check runs before `reportValidity`, so the browser's own bubble never speaks for it.
5. **The silent fallback is gone.** `values.tier` is the visitor's choice. `handleSubmit`
   without a valid size goes back to step 1 with the line and calls nothing (no `submitLead`,
   no conversion).
6. **Keyboard:** no change was needed. With nothing checked, Tab reaches the group (Turboprop),
   Space chooses, and the arrows move with Large skipped (it is disabled).

Also here, as on WO-4.83: main's lint error in `Waitlist.test.jsx` 71 (the unused `pageUrl`) is
fixed, so `npm run lint` exits 0. Whichever of the two merges second will have the same one-line
change from both sides.

## The lead's list of readers, checked

- **Suggestions:** ranked as Light until a choice. A test holds the "New Hampshire" list before a
  choice equal to Light's.
- **Notice and `Suggested airport:`:** none until a choice. The Montauk test and capture show
  none before and the light-jet sentence after choosing Light.
- **Stored request:** same format, and always the visitor's choice. Tests send each of the three
  sizes and read it back in `message` and `trip.tier`.
- **Step 2:** cannot open without a size.
- **Conversion:** none without a send. The no-size test holds `sendConversion` not called.
- **Membership form, and the search's own default:** untouched.
- **`?model=`:** fills Notes only. A test holds that it checks no tile.
- **PennForce:** unchanged.

## Tests

New, in `Charter.test.jsx` under "WO-4.85":
- nothing checked at load and after a sent request;
- no size: the line, `role="alert"` and `aria-describedby`, focus on the first tile, step 1,
  no request and no conversion; choosing clears it;
- each of the three sizes sent and read back;
- Montauk: no notice before a choice, the right one after;
- suggestions before a choice equal Light's;
- `?model=` selects nothing.

**Existing tests changed to the new rule:**
- "shows the approved lines, Midsize selected" now asserts no tile checked.
- "the aircraft options: two by two" ended by asserting Midsize checked; it now asserts none.
- "pressing Large changes nothing" asserted Midsize checked after pressing Large; it now asserts
  none.
- "East Hampton on Midsize names Gabreski" now chooses Midsize first.

**Helpers:**
- `stepOne` now chooses Midsize only when no size has been chosen (or the size given), so the
  tests that set a size first keep it.
- A new `submitStepOne` does the same before the six tests that submit step 1 by hand: the
  one-way-on-Light test, the three WO-4.75 payload tests and two others.
- "Montauk on Light" now passes `tier: 'light'` to `stepOne`.

No test's expected payload changed.

## Evidence (WO-4.85-evidence.txt; captures in `C:\Users\jspen\AppData\Local\Temp\claude\s\049440712901\scratchpad\size-captures\`)

- **At load (390 and 1280):** no tile checked, and the prerendered `/charter` HTML has no
  checked tile.
  - Captures: `wo485-390-1-at-load.png`, `wo485-1280-1-at-load.png`.
- **TEB to MTP chosen, no size:** no notice. "Request a quote" shows "Choose an aircraft size.",
  focus goes to `tier=turboprop`, and the tiles are in view (376 px from the top at 390, 348 px at
  1280). No step 2 and no request.
  - Captures: `wo485-390-2-message.png`, `wo485-1280-2-message.png`.
  - At 390 the dark ring on Turboprop in the capture is keyboard focus, not a selection.
- **Light chosen:** the line goes, and the light-jet notice for Montauk shows.
  - Captures: `wo485-390-3-light-chosen.png`, `wo485-1280-3-light-chosen.png`.
- **Keyboard (Chromium, 1280):**
  - from "More passengers", Tab reaches tile turboprop (not checked);
  - Space checks it;
  - ArrowRight goes to light, then midsize, then wraps to turboprop, skipping Large;
  - ArrowLeft goes back to midsize.
- **The request, send blocked:** TEB to MTP on Turboprop. The message ends
  `Aircraft: Turboprop` with no suggested airport, and `trip.tier` is `"turboprop"`. The full body
  is in the evidence file. After the send, no tile is checked.

## Checks

- `npm run lint`: exit 0.
- `npx vitest run`: 40 files, 506 tests passed.
- `npm run build`: 44 HTML files, sitemap 42, prerender 44 of 44.
- `scripts/*.cache.json` restored.

## Running

Nothing. The 4177 preview was stopped after the captures, to keep memory free while T3 works.
Any form sent from it is a real lead.
