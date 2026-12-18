---
wo: WO-4.76 part B
terminal: T4
branch: site/wo-4.76b-buy-sell (site main 4e41a89, with part A, merged in)
model: claude-opus-5-5
date: 2026-12-18
status: Joseph's 2:32 AM changes built and pushed; ready for the lead's audit; PennShare approved by Joseph; served at http://localhost:4177/
---

# WO-4.76 part B report: the Buy and Sell pages come off

## 2026-12-18: Joseph's answers of 2:32 AM (read first)

Commit `31f7bfa`, then site `main` `4e41a89` (part A, PR #37) merged in
as `6c0973d`, with no conflict. PennShare stays as approved, with no change.

### 1. The home heading

The heading over the tiles now reads **"Charter with someone who shows you the
numbers."** It is one constant, `HOME_HEADING` in `content/home.js`, and is
read from the built `dist/index.html`. Captures: `wo476b-home-heading-390.png` and
`wo476b-home-heading-1280.png`.

The old line is also used in two places that are not the visible heading. Per the order,
**I left both alone, for Joseph:**

| Where | Reads |
|---|---|
| `src/seo/siteMeta.js:14` `DEFAULT_DESCRIPTION`: the home page's meta description, its `og:description` and `twitter:description` (the social card's text), and the fallback description of a Market Note with no excerpt | "Independent aircraft brokerage and consulting from Teterboro and the New York metro area. Buy, sell, or charter with someone who shows you the numbers." |
| `index.html:6`: the shell's description before the page's own replaces it | the same sentence |

Not the same line, but close to it, for Joseph to know: the page title "Penn
Jets | Private Jet Brokerage & Aviation Consulting" does not carry it. The
social card picture (`og-card.png`) is the logo alone, with no text. The footer's
line (`Footer.jsx:91`) reads "Private aviation sales and consulting. We help
clients buy, sell, and charter…". The home page's structured-data description
reads "Private aviation brokerage and consulting firm specializing in
aircraft sales, acquisitions, and charter brokerage".

### 2. The Premier 1A off Recent Inquiries and the keywords; the image files

- `content/recentInquiries.js`: the `premier-1a` entry is removed. It was the
  only card with `inquiry: 'charter'`, so the other four go to
  `/consulting?model=…`. The helper keeps the charter branch, and the comment says
  no card uses it now.
- `Home.jsx:32` keywords: "private aviation, aircraft brokerage, aviation
  consulting, charter broker". ", Premier 1A" is removed.
- **Deleted: the five files listed, plus a sixth.** The five are
  `public/images/PENNSHARE/PREMIER-1A.jpg`, `public/images/PREMIER-1A-FEATURED.jpg`,
  `public/images/premier-1a-cabin.jpg`, `public/images/premier-1a-exterior.jpg` and
  `public/images/premier-1a-seating.jpg`. The sixth is `public/images/aircraft/premier-1a.webp`, the
  Recent Inquiries cutout, which nothing used once the card was gone. It is the
  only file I deleted beyond the five, so that nothing served names the Premier 1A. Say if
  it should come back. Nothing in the site's source, scripts or CRM `main`
  referred to any of the six. The only mention in the CRM is an example URL in a code comment,
  `lib/email/trackedLink.ts:8`, `https://pennjets.com/aircraft/premier-1a`, and
  that address redirects to /consulting.

**What the Recent Inquiries card shows now** (`/aircraft`): the lead line,
then four cards in this order. Each is a link to `/consulting?model=…` with the button "Tell
us what you're looking for".

| Card | Category | Seats | Range |
|---|---|---|---|
| Falcon 900 | Large cabin | 12 | ~4,000 nm |
| Hawker 800XP | Midsize | 8 | ~2,500 nm |
| Hawker 400XP | Light jet | 7 | ~1,500 nm |
| Citation II | Light jet | 7 | ~1,700 nm |

- **Layout:** at 390 it is one column of four. From 640 px it is **two by two**, at 1024 (476 px
  cards) and at 1280 (540 px cards). The grid was three columns from 1024 px, which
  left Citation II alone on a second row. I tried four across from 1280 px; it
  wrapped each button's text onto two lines (258 px cards), so it is two by two.
  Captures: `wo476b-recent-inquiries-390.png`, `…-1024.png`, `…-1280.png`.
- **Where it is reachable from:** only the footer's "See recent inquiries"
  (`Footer.jsx:35`). The header has no Aircraft link (Round 7), the home page does not
  link it, and `/aircraft` stays in the sitemap. Before part B, the Buy page
  was another way there; that is gone.

**What still names the Premier 1A on the site: nothing.** `grep -ri premier
dist` on the built branch finds no file (pages, scripts, sitemap, data,
images). In the source, it is named only by tests, which never ship:
`Charter.test.jsx:553-556` (uses "Premier 1A" as sample `?model=` text),
and `Home.test.jsx:80` and `PennShare.test.jsx:39-43` (both assert it is *absent*).
The old reports under `docs/reports` mention it as history. **WO-4.74 can
close on this.**

### 3. Header: Home and Contact out of the links

- Desktop links: **Charter, PennShare, Consulting, About, Market Notes**, then
  the number and the **"Contact Us" button**. The logo is the only link home (a test checks
  this). It fits one row at 1024 and 1280, with the header still 80 px and no sideways
  scroll. Captures: `wo476b-header-1024.png`, `wo476b-header-1280.png`.
- **Phone drawer:** the same five rows (44 px each), then a full-width **"Contact Us" button**
  (56 px) as the last row, in place of the "Contact" row. This is my reading
  of "the Contact Us button stays": on phones the button was not in the drawer,
  and dropping the row with nothing in its place would have left no way to Contact
  in the menu. Say if the drawer should have no Contact entry at all.
  Capture: `wo476b-phone-menu-390.png`.
- **The order I propose for seven, with part C:** **Charter, Membership, Empty
  Legs, PennShare, Consulting, About, Market Notes**. That puts the flying first, together, and is the
  order part C is built with. Part C shows it at 1024, 1280 and the phone menu
  once it is rebased on this.
- **Footer, as it stands (unchanged):** Services column: Charter Services,
  Consulting, See recent inquiries, Market Analysis (`/blog`), Valuation
  Services (`/consulting`). Company column: About Us, Who You'll Work With,
  Market Notes, **Contact**. There is **no Home link** in the footer; there
  was none before this part either. Legal: Privacy Policy, Terms of Service,
  Cookie Policy, Compliance.

### Checks on `6c0973d` (merged with site main 4e41a89)

`npx eslint src` exit 0; `npx vitest run`: 37 files, 476 passed; `npm run
build` exit 0, 42 of 42 routes (Buy and Sell no longer prerendered as pages;
`dist/buy.html` and `dist/sell.html` still send to
`https://www.pennjets.com/consulting`). The built header uses part A's 384 px
logo. Measurements: `WO-4.76-B-evidence.txt` (the end). Captures: the scratchpad
folder `b2-captures`.

**Served at http://localhost:4177/** (also http://192.168.1.94:4177/ on the
laptop's current network): the same port as before, now this build. **A form sent from
it is a real lead.**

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
