---
wo: WO-4.78
terminal: T4
branch: site/wo-4.78-turboprop (from site main a74654e)
model: claude-opus-5-5
date: 2026-12-19
status: built and pushed; for the lead's audit, then Joseph's look at the captures and at http://localhost:4177/ before any merge
---

# WO-4.78 report: a Turboprop option on /charter

## In one look

- **Turboprop is the first of four tiles,** with the line "Shorter runways, shorter trips". The tiles run smallest
  to largest: Turboprop, Light jet, Midsize jet, then Large jet · Coming soon. **Midsize is still
  selected at load and after a reset**: those lines are unchanged, and the built page shows
  Midsize checked at every width.
- **The rule is in the airport file:** `rules.turboprop_min_paved_ft: 3000`,
  the file's floor. On Turboprop, no airport in the search shows a notice.
- **A request says `Aircraft: Turboprop`,** with `trip.tier: 'turboprop'` and never a suggested
  airport.
- **The notice endings are as Joseph approved them.** Midsize at an airport under 3,500 ft, and Light, now end
  "…or choose Turboprop." Midsize at an airport from 3,500 to 4,999 ft still ends "…or choose Light jet."
- **The page title and description are Joseph's:** "Private Jet and Turboprop
  Charter from NY/NJ | Penn Jets" and "Private jet and turboprop charter
  from Teterboro, Westchester and Long Island, arranged by Penn Jets, an air
  charter broker." This is the rendered `<title>` and description, read from the built page.
- **The Membership form's home airport ranks by the turboprop rule when Turboprop is
  chosen.** This is the lead's README note of 2026-12-18; the other sizes rank as before.
- There is no price, availability, operator, aircraft type or tail number anywhere. The built page has no
  "$".

## 1. The airport file

- `src/data/airports/lower48-airports-picker.json` gets one key in `rules`, by hand, placed first:
  `{"turboprop_min_paved_ft":3000,"light_jet_min_paved_ft":3500,"midsize_jet_min_paved_ft":5000,"floor_ft":3000}`.
  - Before: 421,714 bytes, sha256 `e806fabf…6bb0`. After: 421,744 bytes (+30, the key itself), sha256
    `84cadef7483a1c2d62f2ec87f197cc1af6a6f026e16f4e78ecff3701464650b1`.
  - **No airport row changed:** the same 3,346 rows, and the text from `"airports":[` to the end of the file is identical,
    byte for byte. I checked this on the two files, and a test holds it: removing the key gives back the
    old length, with 3,346 rows.
  - 505 airports have a longest paved runway of 3,000 to 3,499 ft. The shortest is 3,000 ft.
- `build.py`: `TURBOPROP_MIN = 3000` and the same key, written first in `rules`,
  so a rebuild gives the same line. New sha256: `757f561a…0afa`, recorded in the README.
- `src/data/airports/README.md`: the rules paragraph names Turboprop and the
  four keys, with a note on the hand edit.
- **A file without the key** (a cached older copy) falls back to `floor_ft`, then
  to 0. It never throws, and the option is never hidden. A test covers all three cases.

## 2. `meetsTier` and best first

- `meetsTier` knows `turboprop`, `light` and `midsize` by name. **An unknown tier
  now fits no airport**, where before it was judged as midsize. The page's
  own fallback at `Charter.jsx:113` (an unknown tier is sent as midsize) stays.
- `prepareAirports` sets `meetsTurboprop`. Each result carries it, beside
  `meetsLight` and `meetsMidsize`, and so do the TEB, HPN and MMU quick picks. `TIERS` is
  `['turboprop', 'light', 'midsize']`.
- Best first needed no new rule. On Turboprop everything fits, so results run by
  airport size, then the longer runway, then the code; a test checks this order on
  New Jersey's airports.

**The top results, Turboprop beside Midsize** (from the shipped file and place list, six at most):

| Query | Turboprop | Midsize |
|---|---|---|
| montauk | MTP (3,246 ft), JPX (4,255), FOK (9,002) | the same |
| princeton | 2M0 (4,099), PNN (4,007), PNM (3,900), 39N (3,499) | the same |
| NJ | EWR, ACY, TEB, TTN, MIV, MMU | the same |
| teterboro | TEB | the same |

They are the same because Midsize's own fit-first ranking leaves these orders
unchanged. "Montauk" is a place, and its three airports come in the place's order. "Princeton" is
all small airports, none fitting Midsize, so on both tiers they run by runway. The
New Jersey list's top six all fit Midsize. Where the tier does change the order (a list mixing short
and long airports of the same size), Turboprop stops pushing the short ones down.

## 3 and 4. The four tiles

From the start of the form to the Depart field, measured on the built pages: **main** (the
part C build, whose /charter is site main's) and **this branch**.

| Width | main | branch | Change |
|---|---|---|---|
| 320 | 492 px | 532 px | +40 |
| 375 | 492 px | 532 px | +40 |
| 390 | 492 px | 532 px | +40 |
| 430 | 476 px | 520 px | +44 |
| 1280 (laptop) | 134 px | 134 px | 0 |

- I built the lead's arrangement. **Under 640 px the tiles are two by two** (Turboprop, Light jet / Midsize jet, Large jet · Coming soon), and Large is an ordinary cell, no longer a slim full row. **From 640 px they are one row of four.**
- The dates move down 40 px on phones. Large's old slim row was 38 px plus an 8 px gap, and it now shares a 78 px row with Midsize.
- At 430 the lines wrap to two in the first row, so that row is 78 px and the second is 66, which makes 44 px.
- I found no better arrangement. Four across at 320 would leave about 60 px a tile, too narrow for "Midsize jet".
- There is no sideways scroll at any width.

Captures: `wo478-{320,375,390,430,1280}-load.png` (at load, Midsize
selected) and `wo478-{…}-turboprop.png` (Turboprop selected). Each shows the whole form down to the dates.

## 5. The notices: Montauk (MTP, 3,246 ft) on the built page at 390

- **Turboprop:** no notice.
- **Light:** "Montauk Airport (3,246 ft runway) is short for a light jet. Nearest airport that fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop."
- **Midsize:** "Montauk Airport (3,246 ft runway) is short for a midsize jet. Nearest airport that fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop."
- Midsize at an airport that fits a light jet (East Hampton JPX, 4,255 ft, tested): "…We will confirm with the operator, or choose Light jet."

Captures: `wo478-montauk-turboprop-390.png`, `wo478-montauk-light-390.png`,
`wo478-montauk-midsize-390.png`.

The endings are one constant each, `ENDING_CHOOSE_LIGHT` and `ENDING_CHOOSE_TURBOPROP`
in `charterTrip.js`. The rest of both sentences is unchanged. "Nearest airport that fits" is
still the nearest that fits the selected tier.

## 6. The request

This is a Turboprop trip, TEB to MTP, sent from the built copy with the webhook stubbed, so nothing left
the laptop:

```
message:
Charter quote request
From: TEB (Teterboro, NJ)
To: MTP (Montauk, NY)
Departure: 2027-01-15
Return: 2027-01-18
Passengers: 4
Aircraft: Turboprop

trip: {"v":1,"type":"round_trip","tier":"turboprop","passengers":4,"depart":"2027-01-15","return":"2027-01-18",
       "from":{"code":"TEB","text":"Teterboro Airport, Teterboro, NJ"},"to":{"code":"MTP","text":"Montauk Airport, Montauk, NY"},
       "fromSuggested":null,"toSuggested":null}
```

The body's keys are unchanged: name, email, phone, service, message, pageUrl, trip.
Even to Montauk, there is no `Suggested airport:` line and no `fromSuggested` or `toSuggested`.

## 7 and 8. Left alone

Step 2 of the form, the conversion, Large jet's "Coming soon", the 3,000 ft
floor, the airport list, and anything of Penny's are all untouched. The Membership form's size list
was part C's and already has Turboprop. This order only changes which rule its
home-airport search ranks by.

## Tests

The new or changed tests are in `airportSearch.test.js`, `charterTrip.test.js`
and `Charter.test.jsx`:
- `meetsTier` for the three tiers and four unknown ones;
- the file without the key, falling back to the floor and then to 0;
- every airport fits Turboprop, and 505 are under 3,500 ft;
- the best-first order on Turboprop;
- the file's new hash and rules, with the rows unchanged;
- the three notice cases plus the Light-jet ending;
- no Turboprop notice anywhere in the file;
- the message and trip values, as a unit test and through the page;
- the four tiles and their grid;
- the quick picks with `meetsTurboprop`.

**The search case file passes unchanged on Light and Midsize** (`TIERS_UNDER_TEST` is still those two).

## Checks on `c8ae880`

`npx eslint src` exit 0; `npx vitest run`: 38 files, 492 passed; `npm run build`
exit 0, 44 of 44 routes. The built airport file is
`assets/lower48-airports-picker-84cadef7.json`. The measurements and notices are in
`WO-4.78-evidence.txt`, and the captures are in the scratchpad folder `t-captures`.

**Running:** only **http://localhost:4177/**, serving this branch (also
http://192.168.1.94:4177/ on the laptop's network). I stopped part C's preview, since part C is
live. **A form sent from it is a real lead.**
