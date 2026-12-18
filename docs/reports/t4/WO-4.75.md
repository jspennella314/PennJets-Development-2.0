---
wo: WO-4.75
terminal: T4
branch: site/wo-4.75-airport-search (from site main 36009e8)
commit: 9753261
tested_against: "9753261: npx eslint . exit 0; npx vitest run 35 files, 468 passed; npm run build exit 0, 44 of 44 routes; the To-pick check in Chromium and WebKit (click, tap, keyboard) on the built copy at :4176 with the webhook stubbed"
model: claude-opus-5-5
date: 2026-12-18
status: the To-pick finding answered (no pick is lost; typed text is sent only when nothing is picked); Joseph's decisions of 2:32 PM and 1:01 AM built; site main 3791165 merged; ready for the lead's audit
---

# WO-4.75 report: the /charter airport search

## 2026-12-18: the To-pick finding, and Joseph's decisions of 2:32 PM and 1:01 AM (read first)

**Model:** claude-opus-5-5. **Branch:** `9753261` (site main `3791165`, WO-4.73, merged in; no conflict).

### The finding: the pick arrives; "New Hampshire" is sent only when nothing is picked

Reproduced on the built branch (`9753261`, served at :4176), webhook stubbed,
From typed "Zzyzx Ranch", To "New Hampshire" then Manchester
(`WO-4.75-to-pick.txt`):

| How | Chromium | WebKit |
|---|---|---|
| Real mouse click on MHT (1280) | To: MHT (Manchester, NH), code MHT | the same |
| Touch tap on MHT (390 / iPhone 13) | To: MHT (Manchester, NH), code MHT | the same |
| ArrowDown to MHT, Enter | To: MHT (Manchester, NH) | the same |
| Enter with nothing highlighted | **To: New Hampshire**, code null | the same |
| Tab away, then "Request a quote" | **To: New Hampshire**, code null | the same |

The same five, run on `d9951a3` (the build Joseph used at 2:27 PM), gave the
same results. **No pick is lost.** A stored `To: New Hampshire` means the field
still held exactly what was typed when the form went on: the list was left
without choosing (Enter with nothing highlighted, Tab, or a click outside
it). Step 2's recap then reads "Zzyzx Ranch → New Hampshire" before sending.
Whether Enter on an open list with nothing highlighted should take the first
airport is a question for Joseph and the lead; this branch does not change
it.

Component tests (`Charter.test.jsx`): Manchester clicked from a "New
Hampshire" search is sent as `To: MHT (Manchester, NH)`, `trip.to.code`
MHT; left unpicked with Enter it is sent as `To: New Hampshire`, code null.

### Joseph's decisions

1. The Alaska and Hawaii line reads **"Alaska or Hawaii? Reach out
   directly."** everywhere (the constant, the tests, the data README).
2. **A two-letter state code beats a place that only starts with it:** "PA"
   gives Pennsylvania (PHL, PIT…), "MA" gives Massachusetts (BOS first); a
   place wins only by its exact name or `also`: "LA" is Los Angeles, then
   Louisiana.
3. **Military words are never typo-corrected:** "Air Force", "Navy", "Army"
   find nothing (and "Corps" no longer becomes Corpus Christi). **"Marine"**,
   as amended at 1:01 AM: never typo-corrected, and its exact match keeps
   **MNM and 76G**, as on the live page. The case file expects exactly those
   two.

The case file now has 42 rows (Air Force, Navy, Army, Marine, PA, MA, LA
added), run for both jet sizes.

### Checks on `9753261`

`npx eslint .` exit 0; `npx vitest run` 35 files, **468 passed**; build
exit 0, 44 of 44 routes (one earlier attempt lost a route while the
computer slept). The built copy is served at **http://10.101.7.241:4176/charter**
(and http://localhost:4176/charter on this laptop). A request sent from it is
a real lead.

## The one real request (1:44 PM): Joseph sends it

Not sent by T4, and not to be (Joseph, 2026-12-17). **Joseph sends that one
request himself** from the copy at http://10.101.7.241:4176/charter: a typed
From that matches no airport and a chosen To. The lead then reads the lead in
PennForce. The component tests show what it carries: the typed From goes as
typed with `code: null`, and the chosen To carries its code.

## What was built

All in `airportSearch.js` and its data. Results keep their shape, the
six-result limit and what is stored for a chosen airport. `charterTrip.js`,
the payload, the conversion and PennForce are untouched.

| Rule | How |
|---|---|
| 1 States | `src/data/airports/states.json`: the lower 48 and DC, exactly the picker's 49 states (a test). Whole text a state's name or abbreviation: its airports best first, after places and exact codes, above everything else. A state word among others narrows: an abbreviation first ("Teterboro NJ", "Bozeman MT"); a full name only when the words alone find nothing ("Kansas City" stays the city; "Portland Maine" narrows). |
| 2 Every word | The typed text is split into words; an airport matches when each word is a code, starts a word of its name or city (ranks above), sits inside one, or is part of a code. One word behaves as before. |
| 3 Spellings | `normalize`: st/saint, ft/fort, mt/mount become one form (saint, fort, mount), for data, typed text and the place list alike; an apostrophe is dropped ("Martha's" = "Marthas"). State abbreviations are read before this, so "MT" stays Montana. |
| 4 Typos | Only when stages 1-4 found nothing; only words of five letters or more that matched nothing exactly; one edit for 5-7 letters, two from 8 (insert, delete, swap, replace); against the unique words of names, cities and place names, by length bucket, stopping past the limit. Never codes. Results labelled `typo`. |
| 5 Best first | Fit for the chosen jet; then size (large, medium, small); then runway; then code. **`build.py` writes the new key `z`** (`l`/`m`/`s`, from OurAirports `type`). Rebuilt from the same OurAirports files that reproduce Joseph's file byte for byte: the same 3,346 codes in the same order, every other key unchanged (a test compares the codes with `docs/data/airports/lower48-airports-picker.csv`). **New file: 421,714 bytes, sha256 `e806fabf341713d7917eed3293b2cb214317185aa37b9e26eb6c5a35434b6bb0`** (was 394,885, `598469a0…c6a29`); `build.py` sha256 `8d3c0786…a495`. 89 large, 605 medium, 2,652 small. |
| 6 Empty state and lines | Nothing matched: Joseph's "No airport found. Try the airport name, its code or the nearest city. We'll still send what you typed." Foreign place: the page's existing "Have an international request? Reach out directly." (one constant, also used by the page's own link). Alaska and Hawaii: "Flying to Alaska or Hawaii? Reach out directly." (1:45 PM, as written). Both lines link to `/contact`, as the existing one does. While the list is open the line sits at its foot (it would be hidden under the open list otherwise: Nassau); closed, under the field. Nothing blocks sending: no error colour, no refusal. |
| 7 Places first | Unchanged: Joseph's 54 places rank above everything. Nassau lists FRG, ISP, FOK (Long Island) with the international line. |

AK and HI list no airports (they used to give code fragments: CAK, AKR…).

## The lists for Joseph (`src/data/airports/foreign-places.json`)

A starter draft, his to correct: `foreign` (Caribbean, Bahamas, Bermuda,
Mexico, Central America, Canada, Europe; countries, island groups and the
obvious cities, 172 entries) and `alaskaHawaii` (Alaska, AK, Anchorage,
Fairbanks, Juneau, Ketchikan, Sitka, Kodiak, Denali, Homer, Kenai, Hawaii,
HI, Honolulu, Oahu, Maui, Kahului, Kapalua, Lahaina, Kauai, Lihue,
Princeville, Kona, Kailua Kona, Hilo, Big Island, Lanai, Molokai; 28 entries). A word
on a list that is also a picker city shows the airports and the line
(Paris: PRX TX, PRG IL, PHT TN, 1U7 ID; Kingston: 20N NY, F31 OK; Homer: 5F4 LA).

## Report these, not decided (full lists in `WO-4.75-evidence.txt`)

**Six results, Midsize (Light the same):**

- Texas: DFW, AUS, ELP, IAH, DAL, SAT. Size-then-runway puts the airline
  airports first; Love (DAL) is fifth, Hobby and Addison are not in the six.
- Florida: the Florida Keys place first (07FA, MTH, EYW), then MIA, MCO, RSW.
- California: LAX, ONT, SFO, SJC, OAK, LGB.
- New York: the New York place (TEB, HPN, MMU), then JFK, SYR, BUF.
- NH: PSM, MHT, EEN, CON, LEB, ASH. VT: BTV, RUT, MPV, VSF, EFK, MVL.
  ME: PWM, BGR, BXM, PQI, RKD, BHB.

Whether a state gets a hand-picked order is Joseph's.

**Collisions between the state table and places or cities:**

- Exact: "DC" and "Washington"/"WA" (the Washington DC place: IAD, HEF
  first, then Washington State's SEA, GEG…); "Florida"/"FL" (Florida
  Keys); "New York"/"NY" (New York place); "Rhode Island" (Newport place:
  OQU, PVD, then SFZ, WST).
- Two-letter abbreviations that start a place's name: places match on the
  start of what is typed, so a two-letter state abbreviation first lists
  the places beginning with those letters, as it did before: "PA" → Palm
  Beach (DJT, F45), Park City…; "MA" → Manhattan's TEB, HPN, MMU; "CA" →
  Cape Cod; "IN"; "GA"; "CO"; "DE"; "MI"; "MO" (Montauk); "NE"; "OR"
  (Orlando); "SC" (Scottsdale); "VA" (Vail); "WI"; "LA" (Lake Tahoe, Las
  Vegas, Los Angeles: no Louisiana airport makes the six). The state's
  airports follow in what room is left.
- State names that are picker cities: California (MD), Delaware (OH),
  Indiana (PA), Nevada (MO), New York, Washington: the state is listed;
  the city's airport shows only if it has room or a word narrows.

## Changed behaviour to know

- "Air Force" now returns GKT (Gatlinburg-Pigeon Forge): "force" matches
  no word, so rule 4 reads it as "forge". Still no military field; the
  WO-4.69 test now pins GKT instead of nothing.
- Ranking inside name matches now includes size: "St Louis" gives STL,
  ALN, SUS, HSA (was STL, HSA, ALN, SUS). Every search that worked on
  2026-12-17 gives exactly its results at `36009e8`, recorded before the
  change (`WO-4.75-search-at-36009e8.json`) and pinned per row in the case
  file.
- The page's shared JS grows 9.3 kB raw (385,658 → 394,930 bytes; gzip -9
  117,317 → 121,310): the search code, the state table and the foreign list ship in
  the first load. The two lists could move into the airport file that loads
  on focus, if the lead prefers.

## Evidence

- `src/services/airportSearch.cases.json`: 35 rows (the brief's table,
  every search that worked, Alaska, Hawaii, Anchorage, Honolulu, AK,
  Bahamas, Nassau, a text that matches nothing), run for both jet sizes.
  Green.
- Before/after: every row that failed at `36009e8` now works: New
  Hampshire → PSM, MHT, …; NH (was ICT, BXM, MHK… code fragments);
  Teterboro NJ, TEB Teterboro, teterborro → TEB; ft lauderdale,
  Ft. Lauderdale → FXE, FLL; Saint Louis → STL; Marthas Vineyard → MVY.
- Component tests (`Charter.test.jsx`): typed "Zzyzx Ranch" From shows the
  message and is sent as `From: Zzyzx Ranch`, `trip.from {code: null}`,
  with a picked To; both ends typed (Anchorage, Bahamas) show both lines
  and are sent; no message before the file arrives; Nassau shows the line
  in the open list.
- Captures at 390 (WebKit, iPhone 13): `wo475-390-new-hampshire.png`,
  `-nh`, `-teterboro-nj`, `-teterborro`, `-ft-lauderdale`, `-zzyzx-ranch`
  (the empty message), `-bahamas`, `-nassau`, `-alaska`.
- **Speed: under 16 ms is not met with the CPU slowed four times, for
  main either.** Main's own page: slowest 137-154 ms, the branch 88-195
  ms, both varying 2-3x between runs on this machine (memory-short). WebKit
  unthrottled: main 10-20 ms slowest, branch 4-54 ms. Most of a keystroke
  is the page re-rendering, not the search: the search alone in Node is at
  most 4.6 ms (the typo stage), median well under 1 ms. The typo stage runs
  only when everything else found nothing. Table in
  `WO-4.75-evidence.txt`.
- Lint 0; tests 35 files, 464 passed; build exit 0, 44 of 44.
- Not regenerated: `docs/data/airports/lower48-airports-all.csv` (the
  build writes a version that differs from the committed one; the picker,
  military and private CSVs are byte-identical). Left as committed.

## Copy for a look

The built branch is served at http://10.101.7.241:4176/charter (this
computer). A request sent from it is a real lead.
