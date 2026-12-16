---
wo: WO-4.69
terminal: T4
branch: site/wo-4.70-charter (one branch and one PR with WO-4.70, as the lead allowed 2026-12-16; cut from site/wo-4.67-policy-confirm dbe09d1)
commit: 6ddd6de (WO-4.69's commit on that branch)
tested_against: "6ddd6de's content, first built on its own on site main 21f9e44: npx vitest run (34 files, 410 passed); npm run lint exit 0; npm run build exit 0 (vite + postbuild + prerender, 44 of 44 routes, 0 CRM calls); dist compared file for file against a vite build of origin/main 21f9e44 in a scratch copy (same inputs, no .env in either): 50 of 50 files identical. With WO-4.70 on top (5257b88): 35 files, 438 passed; data: Joseph's six files from C:\\Users\\jspen\\Documents\\pennjets-charter-redesign-2026-12-15\\ (hashes below); OurAirports snapshot downloaded 2026-12-16 11:56 ET; FAA NASR APT CSV, cycle effective 2026-11-26 (nfdc.faa.gov 28DaySub/extra/26_Nov_2026_APT_CSV.zip); phone timing: Playwright Chromium, Pixel 5 profile, CDP CPU throttling 4x"
model: claude-opus-5-5
date: 2026-12-16
status: reported; items 1-4 and 6 built; item 5 ships an empty places.json until Joseph's list arrives (not in the folder at 12:07 ET)
---

# WO-4.69 report: the airport data, the search and the place-name list

No page changes. Nothing imports the loader yet: WO-4.70 wires it into
`/charter`.

## Commit

`6ddd6de` on `site/wo-4.70-charter`, pushed. WO-4.70 sits on top of it
(see its report). Not merged. No PR is opened, because there is no gh
CLI on this machine; the compare URL is in WO-4.70's report.

**Launch day (the lead, 12:10 PM ET):** the Node port and item 6 are
"after launch". I had both done by then. **The port is parked, not in
this PR** (kept outside the repository, ready to go on its own branch
after launch). The README says Joseph's project rebuilds the file for
now. The item 6 findings are reported below because some bear on the
launch.

Files in `6ddd6de`:

- `src/data/airports/lower48-airports-picker.json`, `build.py`, `places.json` (empty), `README.md`
- `docs/data/airports/` the four CSVs, for the record (not in `dist`)
- `.gitattributes`: the supplied files are stored `-text`, so `core.autocrlf=true` cannot change their bytes (committed blobs re-hashed: they match)
- `src/services/airportSearch.js` + test; `src/services/airportData.js` (the loader) + test

The report commit adds `docs/reports/t4/WO-4.69.md` and `WO-4.69-faa-differences.csv` (item 6).

## 1. The data

As committed, identical to the lead's hashes:

```
b805d8484cca74a21ebfcbe6b573f65acc39fdbefdd4e0264525d918e810b0c6  src/data/airports/lower48-airports-picker.json (396,837 bytes)
817055bba21ffdd92dfde11383a9e9a441cc9f135d0a7c74fdc6a75ba82e17c9  src/data/airports/build.py
b03fcce7f8d21bdae4f901216755c2dfe6c1d551dfbe760a4bf82172fc4c53b2  docs/data/airports/lower48-airports-all.csv
3f211e7577060241c86ebe4b38924602be8b594201dd23911fa659f4224517cd  docs/data/airports/lower48-airports-picker.csv
8973d76e09fa4dc972a02abccb7413e3dfaa719ed44c326ada91c8756f0b4bbe  docs/data/airports/military-fields-for-review.csv
bada13a40004aa84c98e116e000dc7924133bd2f7945d1286d299e5c7f66638e  docs/data/airports/private-fields-for-review.csv
```

A test checks the JSON's size and hash, so a changed file fails the suite.

**The port (the lead's preference; parked until after launch).** A
`scripts/build-airports.mjs` that is `build.py` line for line. The proof: on today's OurAirports snapshot,
`python build.py` and `node scripts/build-airports.mjs` wrote the same
five files, byte for byte, and the same summary lines. The JSON was also
identical to Joseph's supplied file, so today's snapshot rebuilds his
file exactly.

```
IDENTICAL lower48-airports-all.csv
IDENTICAL lower48-airports-picker.csv
IDENTICAL lower48-airports-picker.json
IDENTICAL military-fields-for-review.csv
IDENTICAL private-fields-for-review.csv
STDOUT-IDENTICAL
NODE-EQUALS-SHIPPED-JSON
```

The first run differed in one row of `all.csv`: 0AZ2's longitude,
-113.640625, is an exact tie. Python's `round` goes half to even
(-113.64062), and `toFixed` goes away from zero. The port now rounds as
Python does. The daily Pages build will not run it.

The military-name test reads the `MILITARY` pattern from `build.py`
itself, so it needs no port.

## 2. Loading

`airportData.js` imports the JSON with `?url`, so Vite emits it as its
own file on the site's origin. It is fetched once, on the first focus of
From/To or on browser idle after load, whichever comes first (with a
timer fallback where `requestIdleCallback` is missing). A failed fetch
resolves to `null` and never throws, and a later focus tries again. The
page keeps the typed text either way: that wiring is WO-4.70's.

- JSON: 396,837 bytes raw, 109,725 bytes gzip -9.
- First-load bytes, WO-4.69 alone: **unchanged**. The two dists are
  identical (50/50 files). The JSON is not in `dist` until WO-4.70
  imports the loader.
- **With WO-4.70** (same `.env`, real builds): JS 373.85 → 380.75 kB
  (gzip 112.22 → 115.84), CSS 44.39 → 45.33 kB (gzip 7.56 → 7.78),
  index.html 4.87 kB both. The JSON is its own file,
  `assets/lower48-airports-picker-b805d848.json` (396.84 kB, gzip
  110.86 kB). It is not in the first load: at 390 it was not requested
  by load + 300 ms and was fetched at browser idle. At 1280, idle came
  sooner.

## 3-4. The search and the nearest fitting airport

Pure functions in `src/services/airportSearch.js`. The groups come in
order: places, then exact FAA, IATA, ICAO (with or without the K) and
former codes, then name, city or any part of a code. Within a group,
airports that fit the chosen tier come first. In the last group a word
that starts with the query beats a match inside a word, then the longer
runway wins. The rules come from the file's `rules`, and a test moves
them to prove it.

The brief's lines, from the tests (the real file, with the order's two
example places):

| Typed | Result |
|---|---|
| Teter / TEB / KTEB | TEB first (name / FAA / ICAO) |
| PBI | DJT, labelled "formerly PBI" |
| SCF | SDL Scottsdale (airline code) |
| Ocean Reef | 07FA |
| RED | RED Red Lodge, then RVL Mifflin County |
| Dover | ENV Wendover, 33N Delaware Airpark: no military or shared field (DOV absent) |
| Yuma | 2V6 Yuma, CO: NYL absent |
| Air Force / Navy | nothing. Army: nothing. Marine: Marine City, Menominee-Marinette (civil) |
| Hamptons | JPX, FOK (labelled Hamptons); Hampton, VA does not appear |
| Hampton | JPX, FOK, then HMP, PVG, IXA, 0R6 |
| Manhattan | TEB, HPN, MMU (labelled), then MHK Manhattan, KS |
| NYC | TEB, HPN, MMU, then EWR, JFK, LGA: none labelled "formerly" |
| JPX on Midsize / Light | FOK Gabreski, Westhampton Beach NY, 19 nm / nothing |
| MTP on Midsize | GON Groton CT 16 nm without the suggest list; FOK 35 nm with `MTP → FOK` |

The "Dover", "Yuma" and base-word cases check up to 50 results each
against every code in `military-fields-for-review.csv`. A test also
checks that no name in the shipped JSON matches `build.py`'s military
pattern, using the port's copy of that pattern.

**Search time per keystroke** (Pixel 5 profile, CPU throttled 4x, 67
keystrokes typing nine queries letter by letter; three runs):
median 4.9-6.8 ms, p95 16-19 ms, max 38-44 ms (the one-letter queries).
Preparing the index once costs 59-73 ms, plus 21-28 ms to parse the JSON;
the idle load does this. `nearestFitting` takes 8-16 ms. Skipping the
Unicode decomposition for ASCII names cut the prepare step from about
195 ms.

## 5. Place names

`places.json` ships as `{"places": [], "suggest": {}}`. The search works
without it (tested). The two examples are used only in the tests.
`checkPlaces` fails a place that names no airport or a code not in the
picker, and a `suggest` entry with a bad code. The suite runs it on the
shipped file, so Joseph's list fails the build's tests if a code is wrong.

**Joseph's list is not in the folder** (checked 12:07 ET). The lead adds
it to this order when he sends it, and merging it is one file.

## 6. FAA check (report only; nothing changed; "after launch", done early)

**Launch-relevant:** under B below, the picker offers Pahute Mesa (the
Nevada Test Site), Volk Field ANGB, Camp Guernsey, Fort McCoy, Mettie
(Yakima Training Center) and Port Angeles Coast Guard Air Station.
Visitors can find these on /charter today. One line per code in
`MILITARY_EXTRA` / `GOVERNMENT_RESTRICTED` and a rebuild takes them out:
Joseph's call.

FAA NASR APT CSV, cycle effective 2026-11-26: 12,228 lower-48 + DC
airports. 3,373 are public use, open, with a paved runway of 3,000 ft or
more. All 72 rows are in `docs/reports/t4/WO-4.69-faa-differences.csv`.

**Palm Beach: the FAA's file gives `DJT`** ("PRESIDENT DONALD J TRUMP
INTL", ICAO `KDJT`). PBI is not in the file. This agrees with the picker.

**A. Public-use airports the picker lacks (57).**
- **10 expected**, the shared civil-military airports Joseph took out:
  FHU NYL DOV LHW BLV ESF CEF ECG GRK SPS.
- **34 are out because OurAirports gives no paved surface** that
  `build.py`'s `PAVED` pattern knows:
  - **PER** (permanent): **CID Cedar Rapids, The Eastern Iowa Airport, 8,600 ft**, an airline airport.
  - **COP / COM** (composite): **T31 McKinney National, TX**, plus 5U1, 78Y, N51, X04, 8Y6, C17.
  - **Blank surface**: BWW, SUO, 1KS, MO9.
  - The other 21 are turf, dirt or gravel in OurAirports, where the FAA
    records a paved runway (1Z1 99V X04 F95 6J8 48X U94 2U7 C17 K17 1KS
    51M 8Y6 25D 3N8 MS9 M28 78Y MO9 5U1 4D9 K01 L92 N51 E02 BWW 6D3 S49
    8N8 SUO T31 2TX UT9 is the full list of 34).
  - **For Joseph:** adding `PER|COP|COM` to `PAVED` in `build.py` (and the
    port) would bring back CID and T31 among others. That is his rule
    change, not mine.
- **7 are judged military or restricted by `build.py`:** PMD (on his
  restricted list), RIV GUS FLV GOV SKF BKT (military words).
- **5 have no OurAirports row with that FAA code:** O61, N69, 0A9, 3I2, MDY.
- **1 is under the floor in OurAirports:** 2F6, 2,900 ft (the FAA gives 3,002).

**B. Military-owned or private-use fields the picker holds (11):**
- 07FA, FA54: private use, on Joseph's `PRIVATE_ALLOW` list. Expected.
- **Restricted or military in all but name (OurAirports' names carry no
  base word):**
  - **L23 Pahute Mesa Airstrip** (Mercury, NV: the Nevada Test Site), private use
  - **VOK Volk Field** (Camp Douglas, WI, Air National Guard), Air Force owned, private use
  - **NOW Port Angeles CGAS** (Coast Guard), private use
  - **Z99 Mettie Airstrip** (Yakima, WA: Army), private use
  - **GUR Camp Guernsey** (WY, Army)
  - **CMY Sparta/Fort McCoy** (WI, Army)
  - **TBN Waynesville-St Robert / Forney Field** (Fort Leonard Wood, MO, Army)
- **Shared civil-military with airline service:** **VPS** (FAA name "Eglin
  AFB/Destin-Ft Walton Beach") and **CHS** (FAA name "Charleston
  AFB/Intl"). By Joseph's rule ("no airport whose name carries a base
  name") both would be out under the FAA's names. Both are commercial
  airports a charter client may well want. This is his call.
- **Suggestion for Joseph:** add the restricted and military fields to
  `MILITARY_EXTRA` / `GOVERNMENT_RESTRICTED`, and decide VPS and CHS.

**C. In the picker but not open, or not found (35):**
- Closed indefinitely per the FAA: 3A7 Eutaw, M90 Mendota, 8M9 Providence, 20R Crystal City.
- 31 picker codes are not lower-48 airports in the FAA file. These are
  most likely identifier changes OurAirports has not caught up with:
  67A 70A 71A A09 2J2 4J6 K32 8B5 48Y 2A5 W17 42V 7K8 7D9 F31 5S9 S48 3G1
  5G2 79N 9G1 38J 9SC 3V0 ELT M31 2E3 54F 7F5 T93 C02. A lead could store
  a code the FAA no longer uses for these. Worth one check by Joseph
  before WO-4.70 goes live.

## The two things the lead saw

- **DJT:** settled. The FAA's file agrees (above). PBI and KPBI are
  searchable former codes on DJT, and "PBI" shows "formerly PBI".
- **City codes among former codes:** seven former codes sit on more than
  one airport, and every one is a metro city code, not a former airport
  code:
  - NYC: CDW EWR LDJ MMU TEB HPN JFK LGA
  - WAS: DCA BWI IAD
  - CHI: MDW ORD
  - DTT: DTW YIP
  - MFW: DJT FLL MIA
  - QDF: DAL DFW
  - QHO: HOU IAH

  The search drops the "formerly" label for any code a matched place name
  covers (tested with NYC). With `places.json` empty, though, **typing
  "NYC" today would label eight airports "formerly NYC"**. This fixes
  itself if Joseph's list covers NYC (and Washington, Chicago, Detroit,
  Miami, Dallas, Houston). Otherwise the lead can order one of two fixes:
  a code list that never takes the label, or removing these from
  `build.py`'s former codes. I did not fix it silently.

## Build

```
> vite build && node scripts/postbuild.mjs && node scripts/prerender.mjs
✓ 104 modules transformed.
dist/index.html                   4.87 kB │ gzip:   2.15 kB
dist/assets/index-0ebd073f.css   44.39 kB │ gzip:   7.56 kB
dist/assets/index-3720051f.js   373.85 kB │ gzip: 112.22 kB
✓ built in 5.46s
[prerender] 44 of 44 routes rendered in 80.9s
[prerender] 30 view beacon(s) intercepted; none reached the CRM.
[prerender] 44 Google Ads tag request(s) blocked; none reached Google.
exit 0
```

The "console errors during render" lines (`net::ERR_FAILED`, one per
page) are those 44 blocked Ads tag requests. The postbuild refreshed
both article caches; I restored them and did not commit them, so this
branch carries no cache commit.

## Tests

`npx vitest run`: **34 files, 410 passed** (377 before plus 33 new:
`airportSearch.test.js` 25, `airportData.test.js` 8). `npm run lint`:
exit 0.

## Scope

Only this repository: the files listed above. The CRM repo was read
only (`docs/orders/t4/`, `docs/integration/PENNJETS-SITE.md`,
`docs/reports/_TEMPLATE-report.md`), with no git commands there. The 23 untracked files in `public/images/Gallery/` were there
before this session and are not mine. They are not committed.

## Known gaps

- Joseph's place-name list has not arrived, so `places.json` is empty
  (see item 5 and the NYC label).
- The timings come from a throttled desktop Chromium, not a real phone.
- The FAA comparison uses my own paved test on the FAA file
  (CONC/ASPH/PEM/BIT, helipads skipped). The CSV gives every row so
  Joseph can check them.
