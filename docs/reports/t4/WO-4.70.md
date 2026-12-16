---
wo: WO-4.70
terminal: T4
branch: site/wo-4.70-charter (cut from site/wo-4.67-policy-confirm dbe09d1, so one merge carries WO-4.67, WO-4.69 and WO-4.70)
commit: 88a9048
tested_against: "88a9048 built with npm run build (exit 0; vite + postbuild + prerender, 44 of 44 routes, 0 CRM calls), dist served by vite preview :4174; Playwright Chromium at 390x844 (touch, mobile) and 1280x900, DPR 1; every request off localhost aborted (registered first), the webhook stubbed to 200 {success:true} or 500; Google's tag aborted, conversions read from window.dataLayer; npx vitest run 35 files, 449 passed (88a9048); npm run lint exit 0"
model: claude-opus-5-5
date: 2026-12-16
status: HANDED OVER 5:23 PM ET: Joseph's 5:20 PM correction (e8ec16c) and the 5:30 PM passenger cap (88a9048); built, tested, pushed; :4174 serves it, :4173 refreshed after the push
---

# WO-4.70 report: the new /charter, the booking bar

## Commit

`site/wo-4.70-charter`, pushed to origin.

| Commit | What |
|---|---|
| `dbe09d1` | WO-4.67 (accepted earlier, carried) |
| `6ddd6de` | WO-4.69: the data, the search, the loader |
| `cd05994` | "Last updated" reads 16 December 2026 (privacy policy + its draft) |
| `5257b88` | WO-4.70: the page, the payload, the tests |
| `5881980` | CLAUDE.md: the logo rule |
| `1d80675` | The 2026-12-16 airport data, 54 places, Light notice logic |
| `6b3c6ef` | The approved privacy sentence and Light notice; MTP → FOK |
| `af99c7c` | Label, sub-line, Light "Coming soon", Joseph's 5:00 PM words (change 3 and the two words reverted by e8ec16c) |
| `e8ec16c` | The 5:20 PM correction: Light selectable again, Large jet "Coming soon" |
| `88a9048` | The 5:30 PM item: passengers 1 to 8 |

Compare / PR: https://github.com/jspennella314/PennJets-Development-2.0/compare/main...site/wo-4.70-charter
(no PR opened: no gh CLI on this machine).

## Handed over, 5:23 PM ET: Joseph's 5:20 PM correction and the 5:30 PM passenger cap (read first)

**Handed over.** Commits `e8ec16c` (the Light/Large correction) and
`88a9048` (the passenger cap). The order allows "one commit or two, one
hand-over". `e8ec16c` was already pushed when the 5:30 PM item arrived,
and folding the cap into it would have needed a force push, which is
blocked. So the cap is its own commit.

- **Passengers 1 to 8** (5:30 PM):
  - The plus button is `disabled` at 8, and its label then reads "More
    passengers (8 is the most)". The minus button is disabled at 1, as
    before.
  - `buildMessage` and `buildTrip` clamp too, so `Passengers:` and
    `trip.passengers` are 1 to 8 whatever they are given. A unit test
    feeds 19, 9, 0, -3, "12", NaN and undefined; a page test sends a
    request at the most and finds 8.
  - On the built page at 390 and 1280: 12 presses of + stop at 8, the
    plus button is disabled, and its label says so.
- 35 files, 449 passed. Lint exits 0. The build exits 0 with 44 of 44
  routes; JS is 385.57 kB (gzip 117.85). The evidence was re-run on this
  build (`WO-4.70-evidence.txt`), and the results below still hold.

The Light/Large correction (`e8ec16c`): It supersedes change 3 and the two
word changes in the 5:03 PM section below.

- **Change 3 reverted.** I reverted `af99c7c` and re-applied only
  changes 1 and 2.
  - Light jet is selectable again, and the request carries the tier the
    visitor chose.
  - `charterTrip.js` and `privacyPolicy.js` are byte-identical to
    `8533451` (the diff is empty). So the Light notice works with its
    approved sentence, the Midsize notice ends "We will confirm with the
    operator, or choose Light jet." again, and the privacy sentence says
    "the aircraft size you chose" again (draft regenerated).
- **Kept:** the label "Private jet charter · We'll get you there." and
  the line "Penn Jets arranges charter nationwide through a network of
  FAA-certificated operators."
- **Large jet · Coming soon:**
  - It's the third option, last in the row (the row is now three
    columns).
  - It's `disabled` with `aria-disabled="true"`, greyed, and has no
    description line.
  - The tier can only be set to `light` or `midsize`. The submitted
    values fall back to `midsize` if anything else were ever set, so no
    request can carry Large.
  - A page test presses Large, sends a request, and holds that the whole
    POST body never matches /large/i and that `trip.tier` is light or
    midsize.
- **Tests:** 35 files, 447 passed. Lint exits 0.
- **Build:** exits 0, 44 of 44 routes. JS is 385.42 kB (gzip 117.77).
- **Re-run on the built page, at 390 and 1280, identical**
  (`WO-4.70-evidence.txt`; `-05-light-chosen-large-coming-soon`
  replaces `-05-light-coming-soon`):
  - The three options fit in the row at 390: right edges at 135, 247
    and 358 px inside 390, with no horizontal scroll.
  - Pressing Large leaves Midsize checked; Large is disabled with
    `aria-disabled` `true`.
  - Pressing Light selects Light. East Hampton on Light shows no notice.
    Montauk on Light: "…is short for a light jet. Nearest airport that
    fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with
    the operator."
  - Montauk on Midsize: "…FOK, 35 nm. We will confirm with the
    operator, or choose Light jet."
  - No captured POST body mentions Large.
  - Conversions: 0 on "Request a quote", 1 per accepted request, 0 on a
    refusal, 1 on a double press.
  - No price.
- **Phone:** http://172.20.5.154:4174/charter serves this build. The
  Penny test copy on :4173 is refreshed right after this push.

## Handed over, 5:03 PM ET: the 4:55 PM and 5:00 PM sections (superseded in part by the 5:20 PM correction above)

**Handed over.** Commit `af99c7c`. I said 5:40 PM; it was pushed at 5:03.

- **The label** now reads "Private jet charter · We'll get you there."
  The page's existing style shows it in capitals.
- **The line under the headline** now reads "Penn Jets arranges charter
  nationwide through a network of FAA-certificated operators."
  "New York & New Jersey" no longer appears on `/charter`. The Contact
  page and home page lines are unchanged, as ordered.
- **Light jet · Coming soon:**
  - The Light radio is `disabled` with `aria-disabled="true"`. It
    can't be focused or chosen, and it's greyed. Its line "Smaller
    cabin, shorter trips" stays.
  - The tier is a constant `"midsize"`. The submitted values set
    `tier: "midsize"` explicitly, so the message always reads
    `Aircraft: Midsize jet` and `trip.tier` is `"midsize"`.
  - The Light notice code and Joseph's approved Light sentence stay in
    `charterTrip.js`, unreachable, and their unit tests still run.
- **The Midsize notice** now ends "We will confirm with the operator."
- **The privacy sentence** now ends "and the aircraft size." The draft
  is regenerated, and `dist/privacy-policy.html` carries the new
  wording.
- **Tests:** the copy, the disabled Light radio and its `aria-disabled`,
  the absence of "New York & New Jersey" and of "or choose Light jet",
  pressing Light still sending Midsize (one-way and Montauk), and both
  new sentences word for word. 35 files, 446 passed. Lint exits 0.
- **Build:** exits 0, 44 of 44 routes. JS is 385.25 kB (gzip 117.69).
- **Re-run on the built page, at 390 and 1280, identical**
  (`WO-4.70-evidence.txt`; captures replaced; `-05-light-coming-soon`
  replaces `-05-jpx-light-no-notice`):
  - After pressing Light: Midsize is still checked, Light is disabled,
    and `aria-disabled` is `true`.
  - East Hampton and Montauk notices end at the operator. Montauk names
    FOK, 35 nm.
  - Every POST carries `Aircraft: Midsize jet`.
  - Conversions: 0 on "Request a quote", 1 per accepted request, 0 on a
    refusal, 1 on a double press.
  - No horizontal scroll, and no price.
- **A note on how this was built.** The OneDrive checkout refused the
  branch switch (`cannot stat 'src'`: OneDrive made the folder a
  reparse point). I left OneDrive alone, built from a git worktree
  outside it, and pushed from there. The commit is identical either way.
- **Phone:** http://172.20.5.154:4174/charter serves this build.

## Handed over, 4:30 PM ET


**Handed over.** `site/wo-4.70-charter` is pushed with everything the
order asks for. Nothing of Joseph's is outstanding except the design
images, which the order says I'm not held on.

Commit `6b3c6ef` carries the 4:20 PM and 4:30 PM sections together:

- **The privacy sentence**, word for word. `CHARTER_TRIP_SENTENCE` is the
  third paragraph of the "When you send us a form" section, and the
  draft is regenerated. The built `dist/privacy-policy.html` carries it.
  A test holds the wording.
- **The Light-jet notice**, word for word. `LIGHT_SHORT_RUNWAY_SENTENCE`
  is filled. A Light notice now sends its `Suggested airport` line and
  `fromSuggested` / `toSuggested`, as Midsize does; a page test checks
  the POST body.
- **`MTP → FOK`** is in `places.json` `suggest`. Montauk now names
  Gabreski (FOK), 35 nm, on both tiers: FOK fits Light, so Joseph's
  choice wins there too. Tests check both tiers and the page.
- **Checks:** lint exits 0. Tests: 35 files, 446 passed (was 443). The
  build exits 0 with 44 of 44 routes; first-load JS is 385.16 kB (gzip
  117.65).
- **The re-run on the built page, at 390 and 1280, identical**
  (`WO-4.70-evidence.txt`; captures replaced):
  - Montauk on Light: "Montauk Airport (3,246 ft runway) is short for a
    light jet. Nearest airport that fits: Francis S Gabreski Airport
    (FOK), 35 nm. We will confirm with the operator."
  - Montauk on Midsize names FOK, 35 nm.
  - East Hampton on Light shows no notice, because 4,255 ft fits a light
    jet.
  - The search lines, payloads and conversions are unchanged: 0 on
    "Request a quote", 1 per accepted request, 0 on a refusal, 1 on a
    double press.
  - No horizontal scroll, and no price.
- **Phone copy:** this build is served at
  **http://172.20.5.154:4174/charter**. A request sent from it is a real
  lead, and only Joseph sends one.

## Update, 4:15 PM ET: the 1:20 PM and 4:00 PM additions

Commit `1d80675`, on top of `0fd5390`.

- **Airport data replaced.** The 2026-12-16 JSON and `build.py` are
  committed byte for byte. The committed blob hashes are: JSON
  `598469a09a240175ac9d8534189f65e08dfe7e8fab072743adb75bd0418c6a29`
  (394,885 bytes), `build.py` `3ee49f8c…`. The CSVs are under
  `docs/data/airports/`, including `place-names-starter-list.csv`
  (`a85cc489…`). All seven files match `CHANGES-2026-12-16.md`.
- **`places.json`** is built from the CSV as the order maps it. It holds
  54 places and no duplicate names, and `checkPlaces` finds no problem.
  `suggest` is `{}`, because no note in the CSV names one.
- **Notice on Light: the logic is built. The sentence is not approved,
  so nothing shows yet.**
  - `shortRunwayFor` finds an airport below the Light rule and names the
    nearest airport that fits a light jet. Montauk (3,246 ft) is the
    tested case.
  - `LIGHT_SHORT_RUNWAY_SENTENCE` in `charterTrip.js` is `null`. Until it
    is filled, Light shows no notice and sends no `Suggested airport`.
  - When Joseph's words are written into the order as approved, filling
    the constant is a one-line change.
- **Privacy sentence: not approved** (checked 4:10 PM: the order still
  says "use it when the lead writes approved").
  - `CHARTER_TRIP_SENTENCE` in `privacyPolicy.js` is `null`. The forms
    section and its draft are unchanged.
  - Filling it adds the sentence as the forms section's third paragraph.
    The draft is then regenerated (`node scripts/legal-drafts.mjs`).
  - **The PR should not merge until it is filled.**
- **Test expectations that changed:**
  - The file size, hash and counts: 3,360/2,853/1,726 became
    3,346/2,841/1,720.
  - Added: the 15 removed codes are absent; CID and the kept fields are
    present; no airport carries NYC, WAS, CHI, DTT, MFW, QDF or QHO as a
    former code.
  - Added on the shipped list: "NYC" gives TEB, HPN, MMU and nothing
    else; "Hamptons" gives JPX, FOK; "Manhattan" gives TEB, HPN, MMU,
    then MHK; "Charleston" gives JZI first and no CHS; the list has 54
    places.
  - Added: Light logic on Montauk.
  - No earlier expectation named CHS or a removed field, so none had to
    be rewritten.
  - 443 tests pass in 35 files (was 438). Lint exit 0.
- **Build** exits 0, with 44 of 44 routes. The JSON is emitted as
  `assets/lower48-airports-picker-598469a0.json` (gzip 110.31 kB).
  First-load JS is 384.77 kB (gzip 117.58), up from 380.75. The 4 kB
  difference is the 54 places, which are bundled.
- **Evidence re-run on the new build** (`WO-4.70-evidence.txt`;
  captures replaced, plus `-nyc`, `-charleston` and `-pahute`), at 390
  and 1280, identical:
  - NYC: TEB, HPN, MMU, each labelled "New York"; nothing reads
    "formerly NYC".
  - Hamptons: JPX, FOK.
  - Manhattan: TEB, HPN, MMU, then MHK.
  - Charleston: JZI, then CRW, CHQ, 09M.
  - Pahute: nothing.
  - PBI: DJT, labelled "formerly PBI".
  - The JPX notice shows on Midsize, unchanged. On Light, JPX and MTP
    show none.
  - The payloads and conversions are as before. There is no horizontal
    scroll, and no price.
- **For Joseph's eye: Montauk on Midsize suggests Groton, CT (GON), 16 nm,
  across the water.** The CSV gives no `suggest` entry, so distance
  decides. One `suggest` row (MTP → FOK) would make it Gabreski, 35 nm.
  It's his call, so I left it out.
- **Phone copy:** this build is served at
  **http://172.20.5.154:4174/charter** (`vite preview --host`). The Wi-Fi
  profile is Public and NordVPN is on, so the phone may not reach it;
  I changed neither. A request sent from it is a real lead, and only
  Joseph sends one.
- **The design images** are still not in the folder. I'm not held on
  them, per the order.

## Still waiting on Joseph

The design images only (not held). Both sentences arrived at 4:20 PM and
are in `6b3c6ef` (above).

## What is built (as on the captures)

- **One dark band, no photo** (`from-gray-950 via-gray-900
  to-primary-900`, the old hero's own tokens). Inside it:
  - the approved label, headline and line;
  - the booking bar in a white card: Round trip / One way, Passengers
    (− 4 +, 1 to 19), Light jet / Midsize jet with their lines (Midsize
    selected), From ⇅ To, Depart, Return (round trip only), **Request a
    quote**;
  - under the card, "Have an international request? Reach out
    directly." (to /contact) and "Call (201) 241‑2749".
- **Below the band:** "How it works" with Joseph's three steps, then
  `BROKER_DISCLOSURE` word for word.
- **Quick picks** TEB / HPN / MMU under From on a phone. They work with
  no airport file (tested with the loader returning null).
- **The search:** From and To are ARIA 1.2 comboboxes
  (`role=combobox`, `aria-expanded`, `aria-controls`,
  `aria-activedescendant`; a `listbox` of `option`s). Arrows, Enter,
  Escape and touch all work. Choosing fills "`TEB · Teterboro
  Airport`". Text that matches nothing stays as typed.
- **The notice:** Joseph's sentence, for an airport under the Midsize
  rule while Midsize is chosen. Switching to Light clears it, switching
  back restores it, and the request always goes on.
- **Step 2:**
  - "Where should we send your options?" (focused when step 2 opens);
  - the recap: `TEB → DJT · 2027-01-15 – 2027-01-18 · 4 passengers ·
    Midsize jet` with **Edit**, which goes back with the trip kept;
  - Name / Email / Phone / Notes (the live labels);
  - **Send my request**;
  - "By submitting you agree to be contacted about this request.
    Privacy Policy" (link);
  - after sending: "Thanks. Your request is in. We'll be in touch."
- **Removed:** the "Travel, Simplified." hero and its line, the three
  "Why charter through a broker" cards, the Popular routes tiles (after
  launch, per the order), the "Ready to go wheels up?" footer block with
  its "Buy an Aircraft" button, and "What happens next" (replaced by the
  approved "How it works"). They're cut because "a line not listed here
  is not approved". If Joseph wants any of them back, it's a few lines.
- **No price anywhere** (tested: no `$`, "per hour", "/hr" or
  "estimat" on the page). There was no fleet grid or estimator on main
  to remove.

### Labels for Joseph (needed, not in the approved list; plainest noun used)

| Where | Text |
|---|---|
| Field labels | From, To, Depart, Return, Passengers, Round trip, One way (the order's own nouns) |
| Field placeholder (From, To) | Airport or city (from the live label "From (airport or city)") |
| Section heading | How it works (the order's heading for the three steps) |
| Screen-reader only | "Trip" (trip-type group), "Aircraft" (tier group), "Fewer passengers" / "More passengers", "Swap From and To" |
| Search result | "formerly PBI" (the order's own label); a place's name as a tag |
| Recap | "N passengers", "Edit" (the order's word) |
| Kept from the live page | "Name *", "Email *", "Phone *", "Notes (pets, catering, ground, etc.)", "Sending...", the error line, "Call (201) 241‑2749" |

**On Light, an airport under 3,500 ft shows no notice.** Joseph's
sentence is written for a midsize jet ("…or choose Light jet"). Montauk
(3,246 ft) on Light is an example. It needs a Light version of the
sentence from him, or he confirms that no notice is right.

The sticky contact bar on phones still reads "Request a Quote"
(capital Q, `quoteTarget.js`). It is the site-wide bar, outside this
order, and I left it alone.

## The logo rule (the lead, 12:30 PM)

- The new `/charter` keeps the site header unchanged, with the real
  `public/images/pennjets-logo-192.png`. It shows at the top of every
  capture.
- **The header changes the logo's colour by a filter, on every page:**
  `Header.jsx:197`, `style={{ filter: 'brightness(0) saturate(100%)' }}`,
  draws the logo black on the solid white header. It has been there
  since WO-4.49 (`32848d3`, 2026-10-20). Per the order, I changed
  nothing.
- `CLAUDE.md` gains the section "The Penn Jets signature logo always
  appears (Joseph, 2026-12-16)". **The words are the order's**, not the
  CRM `CLAUDE.md`'s: that file is outside my read-only scope (only
  `docs/orders/t4/` and the integration spec), and git commands there
  are barred. The lead can swap in the exact CRM wording if it differs.
- The design images: the order says I'm not held on them, so the page is
  built from the description. If they arrive before the merge, I'll
  match them where it costs no time and list what differs.

## The payload (captured from the built page, 390; 1280 identical)

One way, TEB → SCF, chosen by keyboard:

```json
{"name":"Test Evidence","email":"evidence@example.com","phone":"5555550100","service":"charter",
 "message":"Charter quote request\nFrom: TEB (Teterboro, NJ)\nTo: SDL (Scottsdale, AZ)\nDeparture: 2027-01-15\nReturn: one-way\nPassengers: 4\nAircraft: Midsize jet",
 "pageUrl":"http://localhost:4174/charter",
 "trip":{"v":1,"type":"one_way","tier":"midsize","passengers":4,"depart":"2027-01-15","return":null,
   "from":{"code":"TEB","text":"Teterboro Airport, Teterboro, NJ"},"to":{"code":"SDL","text":"Scottsdale Airport, Scottsdale, AZ"},
   "fromSuggested":null,"toSuggested":null}}
```

Round trip HPN → JPX (East Hampton, short for Midsize; the notice
showed FOK):

```json
{"name":"Test Evidence","email":"evidence@example.com","phone":"5555550100","service":"charter",
 "message":"Charter quote request\nFrom: HPN (White Plains, NY)\nTo: JPX (East Hampton, NY)\nDeparture: 2027-01-15\nReturn: 2027-01-18\nPassengers: 4\nAircraft: Midsize jet\nSuggested airport: FOK (Westhampton Beach, NY)",
 "pageUrl":"http://localhost:4174/charter",
 "trip":{"v":1,"type":"round_trip","tier":"midsize","passengers":4,"depart":"2027-01-15","return":"2027-01-18",
   "from":{"code":"HPN","text":"Westchester County Airport, White Plains, NY"},"to":{"code":"JPX","text":"Town of East Hampton Airport, East Hampton, NY"},
   "fromSuggested":null,"toSuggested":"FOK"}}
```

A typed place with no match:

```json
{"message":"Charter quote request\nFrom: MMU (Morristown, NJ)\nTo: Lake Como villa strip\nDeparture: 2027-01-15\nReturn: 2027-01-18\nPassengers: 4\nAircraft: Midsize jet",
 "trip":{"v":1,"type":"round_trip","tier":"midsize","passengers":4,"depart":"2027-01-15","return":"2027-01-18",
   "from":{"code":"MMU","text":"Morristown Municipal Airport, Morristown, NJ"},"to":{"code":null,"text":"Lake Como villa strip"},
   "fromSuggested":null,"toSuggested":null}}
```

- Every field sent before is still sent: `name`, `email`, `phone`,
  `service: "charter"`, `message`, `pageUrl`, and `utm_*` when present.
- `submitLead` gained `trip: trip || undefined`, so the buy, sell,
  consulting and PennShare forms send exactly what they sent.
- `?model=Premier 1A` still puts `Aircraft of interest: Premier 1A`
  first in Notes (tested).
- No webhook ID appears in this report or in the evidence log.

## The conversion (built page, dataLayer)

| Case | 390 | 1280 |
|---|---|---|
| Page load, "Request a quote", Edit | 0 | 0 |
| Accepted one-way request | 1 (`AW-18544502023/HfIdCJrgta4dEIfK2opF`) | 1 |
| Three accepted requests in one visit | 3 | 3 |
| Refused (webhook 500) | 0, with the error line | 0 |
| Double press (webhook delayed 800 ms) | 1 POST, 1 conversion | 1 POST, 1 conversion |

`SEND_TO_CALL` stays on the call link (tested). **Enhanced
conversions:** the code sets none. Google's tag was aborted here, so I
can't say whether the Ads account reads the email field. That needs the
live tag's requests after launch.

## The "Done means" search lines (built page, both widths)

| Typed | First results |
|---|---|
| Teter / TEB / KTEB | TEB Teterboro Airport, Teterboro, NJ |
| PBI | DJT President Donald J. Trump International Airport, West Palm Beach, FL, formerly PBI |
| SCF | SDL Scottsdale Airport |
| Ocean Reef | 07FA Ocean Reef Club Airport, Key Largo, FL |
| Hamptons | nothing (no place list; the test suite covers it with the example list) |
| Manhattan | MHK Manhattan, KS (no place list; TEB, HPN, MMU first once the list has Manhattan, tested) |
| Dover | ENV Wendover, UT; 33N Delaware Airpark, Dover/Cheswold, DE. No military or shared field |
| Yuma | 2V6 Yuma Municipal, CO. No military or shared field |
| East Hampton, Midsize | the notice: "...Francis S Gabreski Airport (FOK), 19 nm..." |
| East Hampton, Light | no notice |

"Dover" puts Wendover first. WO-4.69 ranks airports that fit the tier
above the rest in each group, and Wendover fits Midsize while Delaware
Airpark (Dover itself) does not. If Joseph would rather have a word that
starts with the query first, that is a one-line swap in
`airportSearch.js`.

## Accessibility and layout

- **Keyboard only:** focus From, type "Teter", ↓, Enter, Tab past swap
  to To, "SCF", ↓, Enter, then Depart and Enter. Step 2 opened with its
  heading focused, and the request went through.
- **Names** from Playwright's accessibility tree:
  - groups "Trip", "Passengers" and "Aircraft";
  - radios "Round trip" and "One way";
  - radios "Light jet Smaller cabin, shorter trips" and "Midsize jet
    More room, more range";
  - combobox "From" [expanded], with a listbox "From" whose option "TEB
    Teterboro Airport Teterboro, NJ" is [selected];
  - buttons "Swap From and To" and "Request a quote".

  The full snapshot is in `WO-4.70-evidence.txt`.
- **No horizontal scroll:** scrollWidth 390 at 390 and 1280 at 1280.
- **Cookie policy:** no change. The search stores nothing (no cookie,
  no local or session storage) and asks for no device location.

## Captures (built dist, CRM stubbed)

In `docs/reports/t4/`, `wo470-390-*` and `wo470-1280-*`:

| Capture | Shows |
|---|---|
| 01-first-screen, 02-full | the page |
| 03-search-teter, -pbi, -dover | the list open |
| 04-jpx-midsize-notice, 05-jpx-light-no-notice | the notice, then none on Light |
| 06-step2-recap, 07-success, 08-refused | step 2, the thanks line, the error line |

The other search captures are in the scratchpad if wanted.

## For Joseph's phone test

`dist` of `5257b88` is served on the local network by my `vite preview
--host`:

**http://172.20.5.154:4174/charter**

- It stays up until the lead says stop.
- **A request sent from it is a real lead in PennForce** (the real
  webhook). Only Joseph sends one.
- Windows has this Wi-Fi marked **Public** and NordVPN is connected,
  either of which can stop a phone reaching it. If the page doesn't
  load on his phone, the fix is his to choose: allow Node.js on this
  network in the Windows firewall, or turn off the VPN. I have not
  changed either.

## The revert

Live now: site main **`21f9e44`** (PR #31). After this PR merges as
merge commit `M`:

1. `git fetch origin main:main && git switch -c site/revert-charter main`
2. `git revert -m 1 M` (one commit; it takes out WO-4.67, WO-4.69 and
   WO-4.70 together, because they ride one merge)
3. `git push -u origin site/revert-charter`, open the PR, and Joseph
   merges it. Pages redeploys in about two minutes and the site is
   21f9e44's content again.

To keep WO-4.67's policy sentence while reverting only the page, revert
`5257b88` and `6ddd6de` instead of the merge: `git revert 5257b88
6ddd6de`. `cd05994` (the date) can stay.

## Build

```
> vite build && node scripts/postbuild.mjs && node scripts/prerender.mjs
dist/index.html                                      4.87 kB │ gzip:   2.15 kB
dist/assets/lower48-airports-picker-b805d848.json  396.84 kB │ gzip: 110.86 kB
dist/assets/index-8404fb9e.css                      45.33 kB │ gzip:   7.78 kB
dist/assets/index-68d53fcf.js                      380.75 kB │ gzip: 115.84 kB
✓ built in 7.92s
[prerender] 44 of 44 routes rendered in 73.6s
[prerender] 30 view beacon(s) intercepted; none reached the CRM.
[prerender] 44 Google Ads tag request(s) blocked; none reached Google.
[prerender] ... left on createRoot: /charter.
exit 0
```

The postbuild's article-cache refresh was restored, not committed.

## Tests

`npx vitest run`: **35 files, 438 passed**. That is 410 after WO-4.69,
plus 28: `Charter.test.jsx` went from 5 to 29 cases with every WO-4.56
case kept, and `charterTrip.test.js` adds 4. `npm run lint`: exit 0.

## Scope

This repository only. The CRM repo was read (`docs/orders/t4/`,
`docs/integration/PENNJETS-SITE.md` §3), with no git commands there.
The webhook IDs, the view beacon and analytics are untouched. The lead
payload changed only as the order says (`message` format, `trip`
added). The untracked `public/images/Gallery/` files are not mine and
not committed.

## Known gaps

- The privacy sentence, the design images and the place list (above).
- The page is built from the order's description, not from the Version
  B images.
- Timings and captures come from Playwright Chromium. No real iPhone or
  Android has been tried; Joseph's phone test is the first.
- WO-3.78 is not needed for launch (the lead). Until it is live, the
  CRM drops `trip` and the `message` lines are the record.
