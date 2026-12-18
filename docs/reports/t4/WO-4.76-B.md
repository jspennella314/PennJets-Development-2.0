---
wo: WO-4.76 part B
terminal: T4
branch: site/wo-4.76b-buy-sell (from site main 3791165)
model: claude-opus-5-5
date: 2026-12-18
status: built with Joseph's 2:07 AM changes and pushed; served at http://localhost:4177/ for his look; does not merge before he approves PennShare
---

# WO-4.76 part B report: the Buy and Sell pages come off

## 2026-12-18: Joseph's changes of 2:07 AM (read first; they override the tables below where they differ)

**The copy for Joseph's look, on this laptop: http://localhost:4177/** (also
http://10.101.7.241:4177/ on the network). The built branch at this
report's commit, `vite preview`. **A form sent from it is a real lead.**
Left up.

**Part B does not merge before Joseph approves PennShare as listed below.**

### 1. The home page's Buy and Sell tiles are off

- `content/home.js` holds the Charter tile alone; the list is one column,
  one tile wide (`max-w-md`), so nothing sits empty beside it: 342 px wide
  at 390, 448 px at 1280, no horizontal scroll. Captures:
  `wo476b-390-home-tiles.png`, `wo476b-1280-home-tiles.png`.
- The heading above it reads, unchanged: **"Buy, sell, or charter with
  someone who shows you the numbers."** It is a plain heading (`h2`),
  **not a link**; it links nowhere. Not reworded, as ordered; with Buy and
  Sell gone from the home page it now names two things the section does not
  offer. Joseph's.
- **The two tile sentences are on Consulting, word for word, under
  Joseph's sentence**, each its own constant:
  1. "Buying or selling an aircraft? Penn Jets works with you from the
     first search or valuation through closing."
  2. "Tell us the mission and the budget, and we'll find the aircraft
     that fits both."
  3. "We price your aircraft against the current market and run the sale
     through closing."
  Then the page's own paragraph as before. Penny's fact sheet lines 8 and
  9 still find the last two on the site, exactly. Captures:
  `wo476b-390-consulting.png`, `wo476b-1280-consulting.png`.

### 2. PennShare: one button, no Premier 1A

- "View Available Shares", "View Aircraft Details" and "View Complete
  Details" are gone; **one button, "Talk to us about PennShare", to
  `/consulting`**, where "View Available Shares" stood in the hero, beside
  "Get Started Today" (to `/contact`, unchanged).
- **The Premier 1A is off the page:** the hero's "Current Share Offering"
  card (Aircraft: 2006 Beechcraft Premier 1A; Share Available: 1/4
  Ownership; Pricing: On request; Annual Hours: 100 Hours; and its "View
  Aircraft Details" button) and the whole aircraft section (the picture,
  the heading "2006 Beechcraft Premier 1A", its paragraph, the four figures
  1,460 nm / 6 passengers / 456 kts / 41K ft, the interior picture, "View
  Complete Details"). No new copy in their place; the hero is one column
  now (at 1280 its right half is empty, where the card stood).
- **The fourth `navigate('/buy')`** the lead counted (`:247`) was the
  **interior picture**: a clickable image (alt "Premier 1A Interior
  Details") that opened /buy, then /consulting in this branch's first
  cut. It came off with the aircraft.

**Everything left on PennShare, top to bottom (for Joseph to approve):**

1. Badge: "FRACTIONAL OWNERSHIP"
2. Heading: "PennShare" / "Smart Ownership Solutions"
3. "Experience private aviation through intelligent fractional ownership.
   Share the costs, not the convenience. Aircraft flown and maintained by
   licensed Part 135 operators."
4. Buttons: "Get Started Today" (to /contact), "Talk to us about PennShare" (to /consulting)
5. "Why Choose PennShare?" / "Intelligent fractional ownership that
   delivers all the benefits of private aviation with optimized economics."
6. Four cards: "Cost-Effective" (Share the acquisition and operating costs
   while enjoying the benefits of private aviation.); "Flown by Part 135
   Operators" (A licensed Part 135 operator flies and maintains the
   aircraft. Penn Jets structures the share and stays your point of
   contact.); "Scheduled Access" (Defined annual hours and booking priority
   under the share agreement.); "Flexible Exit" (Clear buy-sell agreements
   and structured exit strategies protect your investment.)
7. "Inquire About PennShare" / "Take the first step toward intelligent
   aircraft ownership."
8. The form: Full Name *, Email Address *, Phone Number, Interest Level
   (Select option; 1/4 Share Interest; 1/2 Share Interest; Full Ownership;
   General Information), Additional Comments, the consent line "I consent
   to being contacted by Penn Jets regarding fractional ownership
   opportunities. *", "Send Inquiry" (sends `service: fractional`,
   unchanged).

Captures: `wo476b-390-pennshare.png`, `wo476b-1280-pennshare.png` (whole
page; the sticky Call bar shows mid-page in a full-page capture).

### 3. What still names the Premier 1A after part B (WO-4.74)

- `content/recentInquiries.js:11`: the Premier 1A card on Recent
  Inquiries (`/aircraft`), linking to /charter; built page `aircraft.html`.
- `Home.jsx:32`: the home page's meta keywords ("…, Premier 1A"); built
  page `index.html`.
- `AircraftListing.jsx:14`: a code comment.
- Images: `/images/aircraft/premier-1a.webp` (the Recent Inquiries card)
  is used; **no longer used by any page**: `/images/PENNSHARE/PREMIER-1A.jpg`,
  `/images/PREMIER-1A-FEATURED.jpg`, `/images/premier-1a-cabin.jpg`,
  `/images/premier-1a-exterior.jpg`, `/images/premier-1a-seating.jpg`.
  Listed for Joseph, not deleted.

### Checks after the change

`npx eslint .` exit 0; `npx vitest run` 37 files, **459 passed** (new
`PennShare.test.jsx`: no Premier 1A, one button to Consulting; the home
tile and Consulting tests updated); build exit 0, 42 of 42 routes.

## The first cut (2026-12-18, before 2:07 AM), still standing except as above

Built from the order as it stood at 1:12 AM (Joseph's Consulting sentence on
it); re-read on `main` before starting.

## What changed, row by row

| Where | Was | Now |
|---|---|---|
| `Header.jsx` | Buy, Sell | removed: seven rows in the phone menu (six plus Contact on desktop): Home, Charter, PennShare, Consulting, About, Market Notes, Contact |
| `Footer.jsx` | "Buy an Aircraft", "Sell Your Aircraft" | removed; the Aircraft column keeps See recent inquiries, Market Analysis, Valuation Services |
| `App.jsx` routes | `/buy` and `/sell` pages | each a client-side redirect to `/consulting` **keeping the query string and hash** (`?model=` and `?note=` reach Consulting) |
| prerendered pages | `buy` and `sell` pages | `dist/buy.html` and `dist/sell.html`: redirect stubs on the `/services` template (refresh 0, canonical `/consulting`, **noindex**, query string carried by script); not in the sitemap |
| `App.jsx` `/aircraft/:id` | to `/buy` | to `/consulting` |
| `siteMeta.js` | the two pages' titles | removed; the built `sitemap.xml` has 42 URLs, neither |
| `content/home.js` | the Buy and Sell tiles | **the tiles and their sentences stay** (Penny's fact sheet lines 8 and 9 quote them); each links to `/consulting` |
| `FeaturedListing.jsx`, `recentInquiries.js` | `/buy?model=...` | `/consulting?model=...` |
| `About.jsx` | one button to `/buy` | `/consulting` |
| `PennShare.jsx` | four buttons to `/buy` | `/consulting` |
| `quoteTarget.js` | the sticky bar's entries for `/buy` and `/sell` | removed |
| `Consulting.jsx` | | Joseph's sentence (below), and `?model=` fills the request box |

**Deleted:** `src/components/pages/Buy/Buy.jsx` and `src/components/pages/Sell/Sell.jsx`. Only `App.jsx` imported them; they had no tests of their own.

## Joseph's sentence on Consulting

"Buying or selling an aircraft? Penn Jets works with you from the first
search or valuation through closing." One constant, directly under the
heading "Aviation Consulting", a size up from the paragraph beneath it, so
a visitor sent from /buy or /sell reads it first. Its top sits at 192 px of
an 800 px window at 390 and at 212 px of 900 at 1280: no scrolling.
Captures: `wo476b-390-consulting-from-buy.png`, `wo476b-1280-consulting-from-buy.png`.

## `?model=`: Consulting now carries it

The Buy form put `?model=` in its "Aircraft or category of interest" field.
Consulting had no such field, so a model would have been lost: a finding.
**Fixed in this part:** Consulting starts its request box with
`Aircraft of interest: <model>`, the words /charter already uses for the
same parameter, which the visitor sees and can change; it is sent in
`message` as before. No new copy.

One fault found and fixed on the way: Consulting is a prerendered page,
and React's hydration keeps the server's empty textarea, so a starting
value taken from the URL never showed (the built copy proved it; the unit
test could not). The box is now filled right after the page mounts.

## What each form sent, and what Consulting sends in its place

| | Buy (removed) | Sell (removed) | Consulting (in their place) |
|---|---|---|---|
| `service` | `buy` | `sell` | `consulting` |
| `message` first line | `Aircraft purchase inquiry` | `Aircraft for sale` | `Consulting enquiry` |
| `message` then | Ownership, Aircraft or category of interest, Typical passengers, Typical trip length, Timeline (labelled lines) | Make, Model, Year, Total time, Location (labelled lines) | what the visitor types (with `Aircraft of interest: <model>` first when a link named one) |
| `blogPostSlug` | no | from `?note=` | from `?note=` (kept through the /sell redirect) |
| conversion | none | none | none |

No lead is lost: a buyer or seller says so in Consulting's box. The lead
arrives as `service: consulting` instead of `buy` / `sell`; the structured
fields (ownership, passengers, make, year…) are no longer asked.

## Every old address and where it lands (read from the built `dist`)

| Old address | Served | Lands on |
|---|---|---|
| `/buy` | `buy.html` (stub) | `/consulting` |
| `/sell` | `sell.html` (stub) | `/consulting` |
| `/buy?model=Hawker%20800XP` | `buy.html` | `/consulting?model=Hawker%20800XP`, box filled "Aircraft of interest: Hawker 800XP" |
| `/sell?note=some-note` | `sell.html` | `/consulting?note=some-note` |
| `/buy/` | `buy.html` | `/consulting` |
| `/aircraft/123` | `404.html` → the app | `/consulting` |
| home Buy tile, Sell tile | | `/consulting` |
| a Recent Inquiries card (Falcon 900) | | `/consulting?model=Falcon%20900` |

No built HTML page links to `/buy` or `/sell`. Full log: `WO-4.76-B-evidence.txt`.

## Labels for Joseph (now on links to Consulting)

- PennShare: "View Available Shares", "View Aircraft Details", "View
  Complete Details", and the Premier 1A interior picture (a clickable
  image). They read as an aircraft listing, and they now open Consulting.
- About: "Tell Us What You're Looking For".
- Home tiles: titled "Buy" and "Sell", with their sentences, linking to
  Consulting (kept, as ordered).

None says "buy"; whether the PennShare three still read right is Joseph's.

## What still names the Premier 1A (for WO-4.74)

The Sell page's model placeholder ("Premier 1A") went with the page. Still
naming it: `PennShare.jsx` (the "2006 Beechcraft Premier 1A" heading,
line 97 and 218, its pictures' alt text at 205 and 251), `Home.jsx:32`
(the meta keywords), `recentInquiries.js:11` (the Premier 1A card, which
links to /charter), and a comment in `AircraftListing.jsx:14`. Built pages
that carry it: `index.html`, `aircraft.html`, `pennshare.html`.

## Checks

- `npx eslint .` exit 0; `npx vitest run` 36 files, **457 passed** (new:
  `Consulting.test.jsx`, the sentence, `?model=` in the box and in the
  payload, the redirect keeping the query string; the stub's tests; the
  header, footer, tile, listing and site-meta tests updated to Consulting).
- `npm run build` exit 0, **42 of 42 routes** (was 44: Buy and Sell).
- Captures: `wo476b-390-home-header.png`, `wo476b-1280-home-header.png`,
  `wo476b-390-menu.png` (the phone menu, seven rows), `wo476b-1280-footer.png`,
  and the two Consulting captures above. This branch is from `main`, so
  its header logo is today's size (part A is its own PR).
