---
wo: WO-4.77
terminal: T4
branch: site/wo-4.77-enter-outside48 (from site main a98548a)
model: claude-opus-5-5
tested_against: "the built branch at 7e938f9, served with vite preview on http://localhost:4177/, Playwright Chromium and WebKit at 1280 (and Chromium at 390 for the captures); every request off localhost aborted, the webhook POST stubbed (nothing sent); 2026-12-22"
date: 2026-12-22
status: built and pushed; stacked on WO-4.83 (itself on WO-4.85) 2026-12-22 at the lead's word; for the lead's gate
---

# WO-4.77 report: Enter takes the first airport; one line for US places outside the lower 48

## 1. Enter on an open list with nothing highlighted takes the first airport

In `AirportField.jsx`, Enter on an open list with at least one airport chooses the highlighted
airport, or the first when nothing is highlighted, exactly as a click does. It calls
`preventDefault`, so the same keypress never submits the form or moves to step 2.

What still keeps the typed text, which is then sent as typed:
- Tab, or a click outside;
- Enter when no airport is listed: the empty-state message, or only an outside-the-lower-48 line.

These go through the browser as before.

**Tests (Charter.test.jsx):**
- **New:** Enter with nothing highlighted after "New Hampshire" takes the first option; the
  keydown's default is prevented, step 1 stays, and the request carries that airport's code.
- **New:** Tab away from "New Hampshire" sends `To: New Hampshire` with code null.
- **New:** Enter on "Zzyzx Ranch" keeps the text.
- **Replaced:** the WO-4.75 test "'New Hampshire' left unpicked (Enter with nothing highlighted)
  is sent as typed, code null". It pinned the old Enter behaviour; its typed-text case now lives
  in the Tab test.

## 2. One line for every US place outside the lower 48

- **The line:** "Outside the lower 48 states? Reach out directly." replaces "Alaska or Hawaii?
  Reach out directly." everywhere:
  - the constant, now `US_OUTSIDE_LINE` in `airportFieldText.js`;
  - the tests, the case file, the data README, and the notes in `foreign-places.json` and
    `states.json`.

  A search of `src` and the built `dist` finds the old line nowhere. Foreign places keep "Have
  an international request? Reach out directly."
- **The key:** `alaskaHawaii` is renamed **`usOutsideLower48`** in the data, in
  `outsideLower48()` and in `OUTSIDE_LINE`.
- **The list:** Alaska and Hawaii as before, plus Puerto Rico, the US Virgin Islands and Guam, and
  their well-known places. Puerto Rico, San Juan, Vieques, Culebra, Virgin Islands, St Thomas,
  St Croix and St John moved out of `foreign`. Added: Ponce, Aguadilla, Fajardo, Dorado, Rincon,
  US Virgin Islands, USVI, Charlotte Amalie, Christiansted, Frederiksted, Hagatna and Tumon.
  "Dorado" was added at first and then taken off at the lead's word, because "El Dorado" (AR, KS,
  MO) holds it as a whole word. "Dorado Puerto Rico" still matches through Puerto Rico. An
  "El Dorado" case row holds it (ELD first, no line).
- **Other US territories,** added to the same list as the order says: American Samoa, Pago Pago,
  Northern Mariana Islands, Northern Marianas, Mariana Islands, Saipan, Tinian.
  - Left out: "Rota" (a Northern Marianas island, but also a Spanish town) and "Saint John"
    spelled out (Saint John, New Brunswick). "St John" is on the list.
- **The British Virgin Islands and Tortola stay foreign.** "British Virgin Islands" is added to
  `foreign` beside BVI, Tortola and Virgin Gorda.
  - "Virgin Islands" alone is on the US list, so when both lists match, the longer entry wins:
    "British Virgin Islands" is foreign and "St Thomas Virgin Islands" is US. A tie goes to the
    US list.
  - Tests hold both directions.
- **Case file:**
  - Puerto Rico, San Juan, St Thomas and Guam expect the new line, with no airports.
  - Tortola expects the international line.
  - Alaska, Hawaii, Anchorage, Honolulu and AK already expected it, under the renamed key.
  - Bahamas and Nassau already expected the international line.

  The "holds every row the order names" test lists the five new rows.
- **Notes for the lead:**
  - "Pago Pago" also lists PSO (Stevens Field, Pagosa Springs, CO), a typo match, with the line
    beneath. That follows the existing rule that matching airports show above the line.
  - "BVI" also lists BVI (Beaver County Airport, PA, the code itself), with the international line
    beneath, as on main.

## The two lists as shipped (src/data/airports/foreign-places.json), for Joseph

**usOutsideLower48** ("Outside the lower 48 states? Reach out directly."), 56 entries:

Alaska, AK, Anchorage, Fairbanks, Juneau, Ketchikan, Sitka, Kodiak, Denali, Homer, Kenai, Hawaii, HI, Honolulu, Oahu, Maui, Kahului, Kapalua, Lahaina, Kauai, Lihue, Princeville, Kona, Kailua Kona, Hilo, Big Island, Lanai, Molokai, Puerto Rico, San Juan, Vieques, Culebra, Ponce, Aguadilla, Fajardo, Dorado, Rincon, Virgin Islands, US Virgin Islands, USVI, St Thomas, St Croix, St John, Charlotte Amalie, Christiansted, Frederiksted, Guam, Hagatna, Tumon, American Samoa, Pago Pago, Northern Mariana Islands, Northern Marianas, Mariana Islands, Saipan, Tinian

**foreign** ("Have an international request? Reach out directly."), 165 entries:

Bahamas, The Bahamas, Nassau, Freeport, Grand Bahama, Exuma, Eleuthera, Harbour Island, Abaco, Marsh Harbour, Bimini, Caribbean, Turks and Caicos, Turks, Caicos, Providenciales, Bermuda, Cayman, Cayman Islands, Grand Cayman, Jamaica, Montego Bay, Kingston, British Virgin Islands, BVI, Tortola, Virgin Gorda, Anguilla, St Martin, St Maarten, Sint Maarten, St Barts, St Barth, St Barthelemy, Antigua, St Kitts, Nevis, Montserrat, Guadeloupe, Dominica, Martinique, St Lucia, St Vincent, Mustique, Grenadines, Barbados, Grenada, Trinidad, Tobago, Aruba, Curacao, Bonaire, Dominican Republic, Punta Cana, Santo Domingo, Casa de Campo, La Romana, Haiti, Cuba, Havana, Mexico, Cancun, Cabo, Cabo San Lucas, Los Cabos, San Jose del Cabo, Tulum, Cozumel, Playa del Carmen, Puerto Vallarta, Punta Mita, Mexico City, Guadalajara, Monterrey, Oaxaca, San Miguel de Allende, Acapulco, Mazatlan, Loreto, La Paz, Belize, Costa Rica, Liberia, Panama, Guatemala, Canada, Toronto, Montreal, Vancouver, Calgary, Ottawa, Quebec, Whistler, Banff, Halifax, Edmonton, Winnipeg, Victoria BC, Europe, England, United Kingdom, UK, London, Scotland, Edinburgh, Ireland, Dublin, France, Paris, Nice, Cannes, Monaco, Saint Tropez, St Tropez, Italy, Rome, Milan, Florence, Venice, Naples, Sardinia, Olbia, Sicily, Spain, Madrid, Barcelona, Ibiza, Mallorca, Majorca, Marbella, Malaga, Portugal, Lisbon, Faro, Germany, Munich, Berlin, Frankfurt, Switzerland, Geneva, Zurich, Gstaad, St Moritz, Austria, Vienna, Netherlands, Amsterdam, Belgium, Brussels, Greece, Athens, Mykonos, Santorini, Croatia, Dubrovnik, Split, Turkey, Istanbul, Bodrum, Iceland, Reykjavik, Norway, Sweden, Denmark, Copenhagen
These are T4's lists, and they are Joseph's to correct.

## Evidence (WO-4.77-evidence.txt; captures in `C:\Users\jspen\AppData\Local\Temp\claude\s\049440712901\scratchpad\enter-captures\`)

On the built copy, Chromium and WebKit gave the same results:
- **"New Hampshire" + Enter, nothing highlighted:** the field becomes "PSM · Portsmouth
  International Airport at Pease", the first option, and step 2 does not open.
- **"Zzyzx Ranch" + Enter:** the text stays.
- **"New Hampshire" + Tab:** the text stays.
- **The request with both typed** (send blocked): `From: Zzyzx Ranch`, `To: New Hampshire`,
  and `trip.from`/`trip.to` with code null.

Captures at 390:
- `wo477-390-puerto-rico.png` and `wo477-390-alaska.png`: "Outside the lower 48 states? Reach
  out directly."
- `wo477-390-tortola.png`: the international line.

## Checks

- `npm run lint`: exit 0.
  - This branch also carries main's `Waitlist.test.jsx` `pageUrl` fix, the same one-line change
    as on WO-4.83 and WO-4.85.
- `npx vitest run`: 40 files, 501 tests passed.
- `npm run build`: 44 HTML files, sitemap 42, prerender 44 of 44.
- `scripts/*.cache.json` restored.

## Stacked on WO-4.83 and WO-4.85 (the lead, 2026-12-22)

All steps are merge commits: no rebase, no force push.

1. **WO-4.85 into WO-4.83** (`e81f3a5`): the `AirportField`s get both `canada` and
   `tier={rankTier}`, and both sets of tests are kept.
   - The merge dropped the Canada test block's closing braces. They are restored in `5e89508`.
   - In the same commit, the US-results sample test gets a 60 s limit: it passed the 5 s default
     under the full suite on a busy machine.
2. **That into WO-4.77** (`052bd32`, then `f4cc026` with the brace fix brought in). The
   resolution:
   - `usOutsideLower48` with the longest-match rule;
   - `canadaListed` foreign only without `canada`;
   - the data file is WO-4.77's lists, with Toronto, Montreal, Ottawa and Quebec moved to
     `canadaListed`.

   The merge commit also carries the lead's two edits: Dorado off the US list with the
   "El Dorado" case row, and `NoteBody.test.js`'s `afterAll` given 60 s.
3. **WO-4.77's Enter test** sends through WO-4.85's `submitStepOne`, since a size is now
   required. A new test holds that "Montreal" + Enter takes CYUL.

**Checked on the stacked branch:**
- **The sweep against main:** every case row plus every US code and city, 5,975 queries × 3
  sizes = 17,925 searches.
  - /charter keeps main's results first in 17,922. The other three are "Ottawa", as approved in
    WO-4.83.
  - The Membership field is identical in all 17,925.
  - The line under the field changes for exactly five queries: Puerto Rico, San Juan, St
    Thomas and Guam get the new line, and Ottawa loses the international line because Canada
    lists it now.
- **The Canada query table** is in the evidence file, with the territory and El Dorado rows
  added.
- **Browsers:** on the built copy in Chromium and WebKit, "Montreal" + Enter takes "CYUL ·
  Montréal-Trudeau International" and shows the customs line, with no step 2. The earlier
  Enter, Tab and Zzyzx results hold.
- **Checks:**
  - `npm run lint`: exit 0.
  - `npx vitest run`: 41 files, 534 tests passed.
  - `npm run build`: 44 of 44.

**Lead's question:** checking the new single words against the picker's names and cities found
only Dorado among this order's additions. Three words from WO-4.75's Alaska list clash the same
way, and I left them alone, as outside this order: "AK" (AK-Chin Regional, Maricopa, AZ),
"Juneau" (Juneau, WI) and "Homer" (Homer, LA). Each shows its airport with the
outside-the-lower-48 line beneath.

## Merge notes (before stacking)

- **WO-4.83 also edits `outsideLower48` and `foreign-places.json`.** It adds `canadaListed` and
  a `canada` option, and takes Toronto, Montreal, Ottawa and Quebec off `foreign`.
  - Whichever merges second will conflict there.
  - The resolution keeps both changes: `usOutsideLower48` with the longest-match rule, plus
    `canadaListed` foreign only without `canada`.
- **WO-4.85 also edits `Charter.test.jsx`,** near the same tests: the step helpers.

## Running

Nothing. The 4177 preview and the test browsers are closed.
