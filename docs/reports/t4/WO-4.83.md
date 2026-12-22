---
wo: WO-4.83
terminal: T4
branch: site/wo-4.83-canada (from site main a98548a)
model: claude-opus-5-5
tested_against: "the built branch at 3e82d23, served with vite preview on http://localhost:4177/ (since stopped to free memory for the lead's CRM build), headless Chromium via Playwright at 390 and 1280; every request off localhost aborted, the webhook POST stubbed (nothing sent); search sweeps and the benchmark in vitest against main a98548a's airportSearch.js; the CRM's readTrip from local main 15cd81a+ run with the CRM's tsx in the scratchpad; 2026-12-21"
date: 2026-12-21
status: built and pushed; for the lead's gate
---

# WO-4.83 report: twelve Canadian airports in From and To on /charter

## What was built

1. **Data.** `src/data/airports/canada-airports.json` (4,745 bytes, 1,296 gzipped) is built from
   the order's CSV by a scratchpad script. It holds the twelve rows marked `yes`; CYML and CYRQ
   are not in it. It carries:
   - the CSV's full name (searchable), city, province, runway, coordinates, the
     `search_also_matches` words and the `customs` value;
   - my display name for each airport (the table below);
   - Joseph's six place names;
   - a copy of the US file's runway rules, so it works alone. A test holds the copy equal to
     the US file's rules.

   The US file, `build.py` and its rules are untouched (the diff does not touch them).
   `airportData.js` fetches both files at the same moment, at first focus or when the browser
   is idle, as before:
   - if Canada's file fails, the US search works exactly as before;
   - if the US file fails, the twelve still work;
   - if both fail, the loader answers null and tries again later.

   Tests cover all three cases.
2. **The ICAO code is the key**, shown and stored. IATA (`YUL`), the full name and the extra
   words are searchable. A test holds that no code of the twelve, ICAO or IATA, is any US
   airport's FAA, IATA, ICAO or former code.
3. **Display:** "CYUL Montréal-Trudeau International · Montréal, QC, Canada".
4. **US searches do not change.** `searchAirports(..., { canada: true })` runs the US search
   as before and puts Canada below it, beyond the six if need be (all twelve for "Canada"). Two
   things lead instead:
   - Joseph's Canadian place names, when the whole text is one ("Ottawa", "Toronto",
     "Montreal");
   - a province abbreviation among other words ("Hamilton ON"), as a state abbreviation does.

   A typo offers Canada only when nothing matched exactly anywhere, and after the US typos.
5. **Provinces.** "QC", "Quebec", "Québec", "ON" and "Ontario" work as state words do.
   - Today "ON" gives ONT RHI ONO SCX IUA DEN. Those six are unchanged, with the four Ontario
     airports below.
   - "Ontario" still offers Ontario, California (ONT) first.
   - A whole province lists only its airports. "ON" alone does not also pull in Montréal for the
     letters inside its name.
6. **The international line.** Toronto, Montreal, Ottawa and Quebec are off `foreign` and on a
   new `canadaListed` list. That list is foreign only where Canada is not searched, i.e. the
   Membership field.
   - "Canada" stays on `foreign`: it lists the twelve with the line beneath.
   - Vancouver, Calgary, Halifax and the rest of the list are unchanged, as are "Bahamas" and
     "London".
7. **The nearest airport stays in one country.** `nearestFitting` searches the chosen airport's
   own country only. Tests use a made-up short Canadian airport at the border, which gets a
   Canadian answer, and every short US airport in northern New York and Vermont, none of which
   gets a Canadian one. All twelve meet the midsize rule. Bromont is exactly 5,000 ft, so none
   triggers a notice.
8. **On the request.**
   - `From:`/`To:` read "CYUL (Montréal, QC, Canada)", and the trip text reads
     "…, Montréal, QC, Canada". No new field and no CRM change.
   - For an airport whose `customs` is `limited`, the message gets one line after the
     `Aircraft:` and `Suggested airport:` lines: "Check customs with the operator: CYMX has
     limited customs service." The page never shows it.
9. **The customs line** (Joseph's, used exactly) shows under the booking bar's fields while a
   Canadian airport is chosen in either field, and goes when it is not.
10. **/charter only.** `AirportField` takes `canada`, and only Charter.jsx passes it. The
    sweep below shows the Membership field's results are identical to main's for every query.

Also on this branch, as the lead allowed: main's lint error in `Waitlist.test.jsx` 71 (the
unused `pageUrl`) is fixed with `delete`, so `npm run lint` exits 0 here.

## Display names, for Joseph

| Code | Shown as | The file's name |
|---|---|---|
| CYUL | Montréal-Trudeau International · Montréal, QC, Canada | Montreal / Pierre Elliott Trudeau International Airport |
| CYHU | Montréal Saint-Hubert Metropolitan · Montréal, QC, Canada | Montréal / Saint-Hubert Metropolitan Airport |
| CYMX | Montréal-Mirabel International · Montréal, QC, Canada | Montreal Mirabel International Airport |
| CYQB | Québec City Jean Lesage International · Quebec, QC, Canada | Quebec Jean Lesage International Airport |
| CYFJ | Mont-Tremblant International · La Macaza, QC, Canada | Mont-Tremblant International Airport |
| CZBM | Bromont Airport · Bromont, QC, Canada | Bromont (Roland Désourdy) Airport |
| CYSC | Sherbrooke Airport · Sherbrooke, QC, Canada | Sherbrooke Airport |
| CYND | Ottawa/Gatineau Airport · Gatineau, QC, Canada | Ottawa / Gatineau Airport |
| CYOW | Ottawa Macdonald-Cartier International · Ottawa, ON, Canada | Ottawa Macdonald-Cartier International Airport |
| CYYZ | Toronto Pearson International · Toronto, ON, Canada | Toronto Pearson International Airport |
| CYQA | Muskoka Airport · Gravenhurst, ON, Canada | Muskoka Airport |
| CYHM | Hamilton John C. Munro International · Hamilton, ON, Canada | John C. Munro Hamilton International Airport |

The city after each name is the CSV's, as given. So CYQB's city reads "Quebec" without the
accent, though Joseph's place name is "Québec". That is for his word; changing it is one value
in the file.

## Evidence

### US searches before and after (the sweep, in WO-4.83-evidence.txt)

Every row of the case file and every US airport's code and city: 5,970 queries, at each of the
three sizes, 17,910 searches. Each was run through main's `airportSearch.js` (a98548a) and
this branch's.

- **/charter (with Canada): 17,907 of 17,910** keep main's results as their first results. The
  other three are **"Ottawa"** at each size: main gave PCW 8N2 OWX OWI Z98, the branch gives
  CYOW CYND PCW 8N2 OWX OWI. That is the approved place name; Z98 drops out of the first six.
- **Membership (without Canada): 17,910 of 17,910** are identical to main's.
- **Outside the sweep:** "Hamilton ON" is not a US airport's city or code, so the sweep doesn't
  include it. There CYHM leads and MNZ drops out of the six (the province rule, item 5). "Toronto"
  had no US result.

### The order's queries (midsize; Canadian codes in bold)

| Typed | Main today (first six) | Line today | This branch, /charter | Line now |
|---|---|---|---|---|
| Montreal | none | international line | **CYUL** **CYHU** **CYMX** |  |
| Montréal | none | international line | **CYUL** **CYHU** **CYMX** |  |
| Quebec | none | international line | **CYQB** **CYMX** **CYUL** **CYHU** **CYND** **CYSC** **CYFJ** **CZBM** |  |
| Québec | none | international line | **CYQB** **CYMX** **CYUL** **CYHU** **CYND** **CYSC** **CYFJ** **CZBM** |  |
| Tremblant | none |  | **CYFJ** |  |
| Eastern Townships | none |  | **CZBM** **CYSC** |  |
| YUL | none |  | **CYUL** |  |
| CYUL | none |  | **CYUL** |  |
| Dorval | none |  | **CYUL** |  |
| Hamilton | CUB HAO HAB VGC HRF MNZ |  | CUB HAO HAB VGC HRF MNZ **CYHM** |  |
| Hamilton ON | CUB HAO HAB VGC HRF MNZ |  | **CYHM** CUB HAO HAB VGC HRF |  |
| Ontario | ONT ONO IUA |  | ONT ONO IUA **CYYZ** **CYHM** **CYOW** **CYQA** |  |
| ON | ONT RHI ONO SCX IUA DEN |  | ONT RHI ONO SCX IUA DEN **CYYZ** **CYHM** **CYOW** **CYQA** |  |
| QC | none |  | **CYMX** **CYUL** **CYQB** **CYHU** **CYND** **CYSC** **CYFJ** **CZBM** |  |
| Canada | none | international line | **CYMX** **CYYZ** **CYUL** **CYHM** **CYOW** **CYQB** **CYHU** **CYND** **CYQA** **CYSC** **CYFJ** **CZBM** | international line |
| Ottawa | PCW 8N2 OWX OWI Z98 | international line | **CYOW** **CYND** PCW 8N2 OWX OWI |  |
| Toronto | none | international line | **CYYZ** **CYHM** |  |
| Bahamas | none | international line | none | international line |
| London | LOZ GON UYF W90 | international line | LOZ GON UYF W90 | international line |
| Bagotville | none |  | none |  |
| Trenton | TTN TRX N87 S17 |  | TTN TRX N87 S17 |  |
| Charlevoix | CVX |  | CVX |  |
| Trois-Rivieres | none |  | none |  |

Bagotville, Charlevoix and Trois-Rivières offer no Canadian airport: Charlevoix gives only its
US airport, CVX in Michigan. Trenton gives its US airports only.

### The requests, send blocked, through the CRM's readTrip

Both bodies are in the evidence file. TEB to CYUL:
- message: "To: CYUL (Montréal, QC, Canada)", with no customs line (CYUL's customs is full);
- `trip.to`: `{"code":"CYUL","text":"Montréal-Trudeau International, Montréal, QC, Canada"}`.

TEB to CYMX:
- the message adds "Check customs with the operator: CYMX has limited customs service." right
  after `Aircraft: Midsize jet`.

`readTrip` (CRM `lib/leads/trip.ts` from local main, run with the CRM's own tsx from the
scratchpad, nothing written in the CRM repo) answers `ok: true` for both: `tripToCode` CYUL
and CYMX, and `tripToText` with ", Canada". The four-letter code passes its
`/^[A-Z0-9]{3,4}$/`.

### Size and speed

- **Added data:** the Canadian file is 4,745 bytes (1,296 gzipped), fetched with the US file,
  not in the first load. The app bundle is 391,523 bytes against live's 386,670: +4.9 KB, or
  +1.7 KB gzipped.
- **Search time:** main's search and this branch's, alternating in one process, median of 40.
  Every query is at or under main's.
  - "Montreal": 5.55 ms on main, 2.31 ms here.
  - "Canada": 7.44 ms on main, 3.85 ms here.
  - "teterborro": 6.81 ms on main, 6.47 ms here.
  - **A fix made along the way:** my first version ran the US search twice on a typo, which
    made it 30% slower there. The search now looks up Canada's exact matches first and runs the
    US search once.
- **In the page, on a phone throttled 6x:** I timed it at 390, before and after. The numbers
  swing with the machine's load (T3 was testing at the same time). Main's own search, timed
  twice minutes apart, gave "New Hampshire" 6.9 ms and then 67.1 ms. So I don't claim a phone
  figure from them. All runs are in the evidence file.
- **Rendering:** the page draws more rows for a query with Canadian matches: up to 14 for "M",
  and 12 for "Canada".

### Captures (`C:\Users\jspen\AppData\Local\Temp\claude\s\049440712901\scratchpad\ca-captures\`)

- `wo483-390-montreal.png`, `wo483-390-hamilton.png`, `wo483-390-hamilton-scrolled.png`,
  `wo483-390-canada.png`, `wo483-390-customs-line.png`;
- the same four at 1280, without the scrolled one.

The 390 runs use a 390×1400 window, so the site's sticky Call bar sits below the list instead of
on top of it.

- **Hamilton on a phone:** the list holds about six rows, so Hamilton, ON (the seventh) is
  reached by scrolling inside the list. The scrolled capture shows it.
- **Customs line:** it shows after choosing CYUL and goes after typing PBI over it, at both
  widths.
- **No sideways scroll** at either width.

### Privacy policy

No change. The policy already says a charter request holds "the airports", and a Canadian
airport is an airport. The internal customs line is worked out from the airport chosen; it is
not new data from the visitor.

## Checks

- `npm run lint`: exit 0.
- `npx vitest run`: 41 files, 521 tests passed.
  - New: `src/services/canadaAirports.test.js` (17 tests), four page tests in
    `Charter.test.jsx`, and three loader tests.
  - The Charter page tests now load both files, as the page does.
- `npm run build`: 44 HTML files, sitemap 42, prerender 44 of 44. The `ERR_FAILED` lines are
  the blocked Google tag, as always.
- `scripts/*.cache.json` restored.

## For the lead

- **Joseph's live check is still to come:** "Montreal" on his phone, and one request from
  Teterboro to Montréal-Trudeau. T4 submitted nothing live.
- **WO-4.85** also changes Charter.jsx. Whichever of the two merges second takes main in first.

## Running

Nothing. I stopped the 4177 preview because the lead asked for memory during a CRM build. It
can serve this branch again when asked. Any form sent from it is a real lead.
