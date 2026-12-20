---
wo: WO-4.82
terminal: T4
branch: site/wo-4.82-waitlist-switch (from site main c072f65)
model: claude-opus-5-5
tested_against: "the built branch at ec2bc2a, and at the noindex commit (switch off, and once with the switch set on, then back), served with vite preview on http://localhost:4177/ (dist from npm run build), Chromium via Playwright, 2026-12-20; every request off localhost aborted, the webhook POST stubbed (nothing sent)"
date: 2026-12-20
status: built and pushed, noindex added on the same switch (2026-12-20); waits for the lead's audit and Joseph's word
---

# WO-4.82 report: Membership and Empty Legs out of sight, the pages still there

## The switch, and the one-line change

`src/content/waitlistLinks.js`:

```js
export const SHOW_WAITLIST_LINKS = false;
```

**To bring the links back: change that line to `true`. Nothing else.** The header row, the
phone drawer, the sitemap and the two pages' `noindex` all follow it.

The switch has its own file rather than sitting in `waitlists.js`, as the order suggested,
because `scripts/postbuild.mjs` reads it through `src/seo/siteMeta.js` in Node, and Node cannot
load `waitlists.js`: it imports `charterTrip`, which imports the airport data. `waitlists.js`
re-exports the switch, so code can import it from either file. The file also holds
`WAITLIST_PATHS` (`/membership`, `/empty-legs`) and `withWaitlistLinks(items, show)`. That
function is the one filter every link list goes through; it ignores any query or hash when it
compares an address.

## What changed

- **Header** (`Header.jsx`): the `navigation` list is passed through `withWaitlistLinks`. With
  the switch off, the desktop row and the drawer show five links (Charter, PennShare,
  Consulting, About, Market Notes), and the Contact Us button stays.
- **noindex and the sitemap** (amended 2026-12-20, Joseph's yes): in `siteMeta.js` the route
  list is now `routesFor(show)`. With the switch off it gives both pages `noindex: true`; with it
  on it returns the list as written. `ROUTES = routesFor()`.
  - The existing code does the rest: `PageMeta` and postbuild write
    `<meta name="robots" content="noindex">`, and `STATIC_ROUTES` (the sitemap, now
    `sitemapRoutes()`) leaves out noindex routes.
  - `postbuild.mjs` is unchanged from `main`. The first version's `SITEMAP_ROUTES` is gone.
- **Each page keeps its file.** Postbuild writes a file for every key of `ROUTES`, noindex or
  not, and both routes keep their entries. So leaving the sitemap never takes a file away: the
  files and the sitemap are decided separately, as the order asks.
- **Unchanged:** `App.jsx` (both routes), the two pages' wording, the forms, the payloads, the
  privacy policy and its date, and Turboprop in the Membership sizes. The diff touches none of
  them.

## The search for links

- **`src`** (every `.js`/`.jsx` outside the two pages): the only links were the two in
  `Header.jsx` (the lead's finding, confirmed). The other mentions are the routes in `App.jsx`,
  the titles in `siteMeta.js`, the page content in `waitlists.js`, comments in `AirportField`,
  and the Membership sentence in the privacy policy, which is not a link.
- **Built `dist`, every HTML file**: an `href` to either page appears only in the two pages' own
  files, as their canonical `<link>`. No other HTML file mentions either address.
- **Every page, rendered**: all 42 sitemap URLs were loaded in the browser after hydration, and
  each page's anchors were checked. No page has a link to either address.
- **JS bundle**: the list with both entries is still in the bundle (so the switch can turn it
  back on), and the filter drops them at run time. The routes and titles are there too.

## Evidence (WO-4.82-evidence.txt; captures in the scratchpad)

- **Header 1024 and 1280:** Charter, PennShare, Consulting, About, Market Notes, then the number
  and Contact Us.
- **Drawer 390:** Charter, PennShare, Consulting, About, Market Notes, Contact Us.
- **Sitemap:** 42 URLs, without `/membership` or `/empty-legs`. Before this change the build
  listed 44.
- **Robots tag:** both pages carry noindex in the file and after the app loads (see below).
- **`/empty-legs` typed in, fresh load** (first build, before noindex): HTTP 200, its title and
  heading. The
  sign-up was sent with the request blocked. Body:
  `{"name":"Test Person","email":"test@example.com","service":"empty-legs-waitlist","message":"Empty legs waitlist request\nRoutes: TEB to PBI","pageUrl":"http://localhost:4177/empty-legs"}`.
  The thanks line was shown.
- **`/membership` typed in, fresh load** (first build): HTTP 200, its title and heading. The
  sign-up was sent with the request blocked. Body:
  `{"name":"Test Person","email":"test@example.com","service":"membership-waitlist","message":"Membership waitlist request\nHome airport: TEB (Teterboro, NJ)\nHours a year: Under 25\nAircraft size: Turboprop\nRoutes: TEB to PBI","pageUrl":"http://localhost:4177/membership"}`.
  The thanks line was shown.
- **Captures** (in `C:\Users\jspen\AppData\Local\Temp\claude\s\049440712901\scratchpad\s-captures\`):
  `wo482-header-1024.png`, `wo482-header-1280.png`, `wo482-drawer-390.png`,
  `wo482-empty-legs-filled-390.png`, `wo482-membership-filled-390.png`.

## Tests

- `src/content/waitlistLinks.test.js` checks:
  - the switch ships off and names the two pages;
  - with the switch off, the two links are dropped, including addresses with a query or hash;
  - with the switch on, the list is unchanged;
  - with the switch off, neither page is in the sitemap, but both are still routes with a title
    (so their files are written) and have no noindex;
  - with the switch on, both pages are back in the sitemap.
- `Header.test.jsx`: the drawer and the desktop row hold the five links.
- `Header.waitlistOn.test.jsx`: with the switch mocked on, the row and the drawer hold the seven
  links in WO-4.76 C's order.

## noindex on the switch (added 2026-12-20, the order's last section)

- **Switch off, the built files:** `membership.html` and `empty-legs.html` each carry exactly one
  `<meta data-rh="true" name="robots" content="noindex">`.
- **Switch off, other pages:** the only other files with noindex are the ones that already had
  it: `buy.html`, `sell.html`, `gallery.html`, `services.html` (the redirect stubs) and
  `spa.html`.
- **Switch off, after the app loads:** both pages keep the tag, `/` and `/charter` have none, and
  moving in the app from `/charter` to `/empty-legs` sets it.
- **Switch on** (one build with the line set to `true`, then set back and rebuilt off): both
  pages have no robots tag, the sitemap has 44 URLs including both, the home page's HTML links
  both again, and the other noindex files are the same five.
- **Tests:**
  - with the switch off, both pages have `noindex` and stay routes with a title;
  - no other page gains `noindex`;
  - with the switch on, `noindex` is gone and both are in the sitemap.

## Checks

- Lint: 0 problems.
- vitest: 40 files, 498 tests passed (after the noindex commit).
- `npm run build`: 44 HTML files, sitemap 42 URLs, prerender 44 of 44 (switch off). With the
  switch on: 44 files, sitemap 44, prerender 44 of 44. The `ERR_FAILED` lines are
  the blocked Google tag, as always.
- `scripts/*.cache.json` restored.

## For WO-4.80

WO-4.80 brings `site/wo-4.80-menu-groups` onto `main` after this merges. Its Programs group and
home cards will read `SHOW_WAITLIST_LINKS`, imported from `src/content/waitlistLinks.js`.

## Running

Only http://localhost:4177/, serving this branch's build. A form sent from it is a real lead. The
WO-4.80 preview was stopped to start this one.
