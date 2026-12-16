# Airport data for /charter (WO-4.69)

Joseph's files. The search (`src/services/airportSearch.js`) and the loader
(`src/services/airportData.js`) read them; nothing else does.

| File | What it is |
|---|---|
| `lower48-airports-picker.json` | The airports the search offers: 3,360, lower 48 + DC. Committed byte for byte as Joseph supplied it (396,837 bytes, sha256 `b805d8484cca74a21ebfcbe6b573f65acc39fdbefdd4e0264525d918e810b0c6`). Not in the page's first load: fetched once, on first focus of From/To or when the browser is idle. |
| `places.json` | Joseph's place names ("Hamptons" → JPX, FOK) and his `suggest` list (an airport → the alternates he prefers to the nearest by distance, e.g. MTP → FOK). His words only. Ships empty until he sends the list. |
| `build.py` | Joseph's build script, as supplied (sha256 `817055bba21ffdd92dfde11383a9e9a441cc9f135d0a7c74fdc6a75ba82e17c9`). The rules and lists live here. |

The four CSVs the build also writes (every row with its decision, and the
military and private fields for review) are under `docs/data/airports/`,
for the record. They are not shipped in `dist`.

## Source

OurAirports, `airports.csv` and `runways.csv`
(https://github.com/davidmegginson/ourairports-data), public domain.
Volunteer-edited: an identifier can lag the FAA (Palm Beach is `DJT`; PBI
is searchable as a former code).

## The rules (in `build.py`)

- Lower 48 + DC; small, medium and large airports; no heliports, seaplane
  bases or closed fields.
- An FAA identifier is required, and public use is judged by it: three
  characters. Four-character (private-use) fields are out unless on
  `PRIVATE_ALLOW` (07FA Ocean Reef Club, FA54 Coral Creek).
- Military, restricted government and shared civil-military fields are out
  (`MILITARY`, `MILITARY_EXTRA`, `GOVERNMENT_RESTRICTED`; `JOINT_ALLOW` is
  empty).
- A paved, open runway of 3,000 ft or more. Light jet: 3,500 ft. Midsize
  jet: 5,000 ft. The page reads these from the file's `rules`, never from
  code.

## Rebuilding

The daily Pages build never rebuilds this file. A rebuild is an order:
when Joseph changes a list in `build.py`, or about twice a year.

**For now, Joseph's project rebuilds the file** with `build.py`
(Python, not part of this repository's toolchain), from OurAirports'
`airports.csv` and `runways.csv`:

```
python3 build.py <folder with airports.csv and runways.csv> <output folder>
```

Copy the JSON here and the four CSVs to `docs/data/airports/`, update the
hash above and in `src/services/airportSearch.test.js`, run `npm test`,
and report the new counts. A Node port of `build.py` follows after the
launch as its own change (the lead, 2026-12-16).
