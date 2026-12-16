# Airport data for /charter (WO-4.69)

Joseph's files. The search (`src/services/airportSearch.js`) and the loader
(`src/services/airportData.js`) read them; nothing else does.

| File | What it is |
|---|---|
| `lower48-airports-picker.json` | The airports the search offers: 3,346, lower 48 + DC (Joseph's rebuild of 2026-12-16). Committed byte for byte as Joseph supplied it (394,885 bytes, sha256 `598469a09a240175ac9d8534189f65e08dfe7e8fab072743adb75bd0418c6a29`). Not in the page's first load: fetched once, on first focus of From/To or when the browser is idle. |
| `places.json` | Joseph's place names ("Hamptons" → JPX, FOK) and his `suggest` list (an airport → the alternates he prefers to the nearest by distance, e.g. MTP → FOK). His words only. Joseph's 54 places, built from `docs/data/airports/place-names-starter-list.csv` (`place` → `name`, `also_matches` split on `;` → `also`, `airports_in_order` split on `>` → `airports`); `suggest` holds Joseph's one entry, MTP → FOK (2026-12-16, 4:30 PM). |
| `build.py` | Joseph's build script, as supplied 2026-12-16 (sha256 `3ee49f8cb87f4115323ba121bd6b4c93f77d12bb56e7a8e20354407b80ce89df`). The rules and lists live here. |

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
  (`MILITARY`, `MILITARY_EXTRA`, `GOVERNMENT_RESTRICTED`, and since
  2026-12-16 `SHARED_EXTRA`, `BASE_NAMED`, `CLOSED_FAA`; `JOINT_ALLOW` is
  empty).
- A paved, open runway of 3,000 ft or more (PER counts as paved since
  2026-12-16; composite COP/COM does not). Light jet: 3,500 ft. Midsize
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
