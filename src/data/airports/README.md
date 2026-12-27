# Airport data for /charter (WO-4.69)

Joseph's files. The search (`src/services/airportSearch.js`) and the loader
(`src/services/airportData.js`) read them; nothing else does.

| File | What it is |
|---|---|
| `lower48-airports-picker.json` | The airports the search offers: 3,346, lower 48 + DC (Joseph's rebuild of 2026-12-16). Committed byte for byte as `build.py` writes it: Joseph's 2026-12-16 file (394,885 bytes, sha256 `598469a0…c6a29`) plus one key per airport, `z`, its size from OurAirports `type` (`l` large, `m` medium, `s` small), for "best first" in the search (WO-4.75, 2026-12-17). Now 421,714 bytes, sha256 `e806fabf341713d7917eed3293b2cb214317185aa37b9e26eb6c5a35434b6bb0`. Rebuilt from the same OurAirports files: the same 3,346 codes in the same order, every other key unchanged (89 large, 605 medium, 2,652 small). Not in the page's first load: fetched once, on first focus of From/To or when the browser is idle. |
| `places.json` | Joseph's place names ("Hamptons" → JPX, FOK) and his `suggest` list (an airport → the alternates he prefers to the nearest by distance, e.g. MTP → FOK). His words only. Joseph's 54 places, built from `docs/data/airports/place-names-starter-list.csv` (`place` → `name`, `also_matches` split on `;` → `also`, `airports_in_order` split on `>` → `airports`); `suggest` holds Joseph's one entry, MTP → FOK (2026-12-16, 4:30 PM). |
| `build.py` | Joseph's build script, as supplied 2026-12-16 (sha256 `3ee49f8c…89df`), with the `z` key added (WO-4.75; sha256 `8d3c07863c3d1de007c6dc5c8c1febdfc0e8cd434d89d4565597bfc41752a495`) and `TURBOPROP_MIN` with its `rules` key (WO-4.78; sha256 `757f561a3fe5b4e23644bfa29ce83cdbf2446bdc47bd126022f38d6f13540afa`). The rules and lists live here. |
| `states.json` | The lower 48 and DC: abbreviation and full name, for state searches (WO-4.75 rule 1). Alaska and Hawaii are not in it. |
| `foreign-places.json` | Places outside the lower 48 (WO-4.75): `foreign` shows the page's existing international line, `usOutsideLower48` Joseph's "Outside the lower 48 states? Reach out directly." (Alaska, Hawaii, Puerto Rico, the US Virgin Islands, Guam, American Samoa, the Northern Marianas; WO-4.77). When both lists match, the longer entry wins (British Virgin Islands is foreign). T4's starter draft; the list is Joseph's to correct. |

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
  2026-12-16; composite COP/COM does not). Turboprop: 3,000 ft, the
  floor, so every airport in the file fits (WO-4.78). Light jet: 3,500 ft.
  Midsize jet: 5,000 ft. The page reads these from the file's `rules`
  (`turboprop_min_paved_ft`, `light_jet_min_paved_ft`,
  `midsize_jet_min_paved_ft`, `floor_ft`), never from code; a file
  without `turboprop_min_paved_ft` (a cached older copy) falls back to
  `floor_ft`.
- WO-4.78 added `turboprop_min_paved_ft` to the shipped JSON by hand, with
  no airport row changed (the same 3,346 rows, byte for byte).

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
