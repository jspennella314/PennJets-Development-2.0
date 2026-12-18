---
wo: WO-4.76 part B
terminal: T4
branch: site/wo-4.76b-buy-sell (from site main 3791165)
model: claude-opus-5-5
date: 2026-12-18
status: built and pushed; ready for the lead's audit
---

# WO-4.76 part B report: the Buy and Sell pages come off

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
