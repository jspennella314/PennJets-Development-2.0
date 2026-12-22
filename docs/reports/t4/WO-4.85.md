---
wo: WO-4.85
terminal: T4
branch: site/wo-4.85-no-default-size (from site main a98548a)
model: claude-opus-5-5
tested_against: "the built branch at ec8ab0b (the lead's change to item 4; first built at 2a8f389), served with vite preview on http://localhost:4177/ (stopped afterwards to free memory), headless Chromium via Playwright at 390 and 1280; every request off localhost aborted, the webhook POST stubbed (nothing sent); 2026-12-22"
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
   - **focus moves to the tile group** (the fieldset, `tabIndex -1`, no outline), not to a tile.
     The group is centred on screen, so the tiles and the line sit between the fixed header and
     the sticky bar. The next Tab reaches Turboprop. This is the lead's change to item 4: focus on
     the first tile drew the same dark outline as a chosen tile, so Turboprop looked chosen while
     the page asked for a size;
   - the page stays on step 1 and nothing is sent;
   - choosing a size clears the line.

   The check runs before `reportValidity`, so the browser's own bubble never speaks for it.
5. **The silent fallback is gone.** `values.tier` is the visitor's choice. `handleSubmit`
   without a valid size goes back to step 1 with the line and calls nothing (no `submitLead`,
   no conversion).
6. **A focused tile never looks chosen.** A keyboard user's ring on a tile is now blue and set
   off from it (`focus-within:ring-primary-500 focus-within:ring-offset-2`). It used to be dark,
   like the chosen tile's border, which is unchanged. The other fields keep their dark rings.
7. **Keyboard:** no change was needed. With nothing checked, Tab reaches the group (Turboprop),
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
- no size: the line, `role="alert"` and `aria-describedby`, **focus on the group with no
  tile checked**, step 1, no request and no conversion; choosing clears it;
- the focus ring classes: blue and offset, not the chosen dark border;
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
- **TEB to MTP chosen, no size:** no notice. "Request a quote" shows "Choose an aircraft size."
  Focus is on the tile group and no tile is checked. No step 2 and no request.
  - In view at 390: the tiles' top is at 376 px (the header ends at 64), the line ends at 568,
    and the sticky bar starts at 769.
  - In view at 1280: tiles at 348, header 80, line 438, no sticky bar.
  - Retaken as full screens: `wo485-390-2-message.png`, `wo485-1280-2-message.png`. No tile
    looks chosen.
- **Light chosen:** the line goes, and the light-jet notice for Montauk shows.
  - Captures: `wo485-390-3-light-chosen.png`, `wo485-1280-3-light-chosen.png`.
- **Both looks in one capture:** Light chosen (dark border) beside Turboprop with keyboard
  focus (blue offset ring).
  - Captures: `wo485-390-4-chosen-and-focused.png`, `wo485-1280-4-chosen-and-focused.png`.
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
- `npx vitest run`: 40 files, 507 tests passed (on ec8ab0b).
- `npm run build`: 44 HTML files, sitemap 42, prerender 44 of 44.
- `scripts/*.cache.json` restored.

## Running

Nothing. The 4177 preview was stopped after the captures, to keep memory free while T3 works.
Any form sent from it is a real lead.
