---
wo: WO-4.76 part C
terminal: T4
branch: site/wo-4.76c-waitlists (site main c01ffb9, with parts A and B, merged in as 07592d6)
model: claude-opus-5-5
date: 2026-12-18
status: brought up onto parts A and B, Turboprop in, the banner tap fixed; pushed for the lead's audit; field labels still Joseph's to answer; LAST_UPDATED waits for the merge date
---

# WO-4.76 part C report: Membership and Empty Legs, "Coming soon" with a waitlist

Built from the order as it stands after the 2:07 AM section ("Part C: go"),
re-read on `main` before starting.

## 2026-12-18: onto parts A and B; Turboprop; the banner tap (read first)

**The merge.** Site `main` `c01ffb9` (part A, PR #37; part B, PR #38) is
merged into this branch as `07592d6`. There were four conflicts, all expected:
- `App.jsx`: the two waitlist routes sit beside B's `/buy` and `/sell` redirects to
  Consulting. The Buy and Sell page imports are gone.
- `Header.jsx` and its test: the seven links.
- `siteMeta.js`: B's removal of the Buy and Sell titles, plus C's two waitlist titles.

The sitemap has `/membership` and `/empty-legs` and no `/buy` or `/sell`. `dist/buy.html` and
`dist/sell.html` are still B's redirect pages to Consulting.

**The header, seven links:** Charter, Membership, Empty Legs, PennShare,
Consulting, About, Market Notes, then the number and the "Contact Us" button.
This is the order proposed in part B's report. It is one row at 1024 and 1280 (all seven links share one
top), the header is 80 px, and there is no sideways scroll.
- At 1024 it is tight: 37 px from the logo's ink to "Charter", and 29 px from "Market
  Notes" to the number.
- At 1280 those gaps are 92 px and 84 px.
- The phone menu has the seven rows (44 px each), then the full-width "Contact Us" button.

Captures: `wo476c-header-1024.png`,
`wo476c-header-1280.png`, `wo476c-phone-menu-390.png`. As the README says, WO-4.80
regroups this header afterwards.

**Turboprop.** `SIZE_OPTIONS` is now Turboprop, Light jet, Midsize jet, Large jet,
smallest first. The built Membership page's select reads "Select, Turboprop, Light
jet, Midsize jet, Large jet" at 390 and 1280 (`wo476c-membership-390.png`,
`…-1280.png`). The message line, `Aircraft size: <the option chosen>`, and the
privacy sentence are unchanged. The hours options are unchanged and approved.

**The field labels are not yet approved on the order.** Joseph's 2:32 AM
answer says "The field labels are with Joseph in one list; do not merge
before he answers", and no answer is written on WO-4.76 yet. They stay as
proposed, one constant (`FIELD_LABELS`) in `content/waitlists.js`, so his
words drop in as one change:

| Key | Proposed label |
|---|---|
| name | Name |
| email | Email |
| phone | Phone (optional) |
| homeAirport | Home airport |
| hours | Hours you fly in a year |
| size | Aircraft size you usually need |
| routesOptional | Routes you fly (optional), on Membership |
| routes | Routes you fly, on Empty Legs |

**The banner tap (Joseph's follow-up, moved to part C).** The logo picture's
transparent box reached 8 px into the banner, so a tap on the banner's bottom
edge went home. The picture is now `pointer-events-none`. The tap area is
the home link's own box, which sits inside the header row. No ink moved, the class list is
otherwise unchanged, and the rows are still 64 and 80 px. Read on the built copy:

| | 390 (home) | 1280 (home) |
|---|---|---|
| Banner | y 0 to 36 | y 0 to 40 |
| Header row | y 36 to 100 | y 40 to 120 |
| Logo picture box | y 28 to 108 | y 32 to 128 |
| Home link tap area | **y 44 to 92** | **y 48 to 112** |
| What a tap 1 px above the header row hits | the banner ("Days left to close a 2026 acquisition: 13") | the banner |
| A real tap on the banner's bottom edge over the logo | stays on `/`, goes nowhere | stays on `/` |
| A tap on the logo from `/membership` | goes to `/` | goes to `/` |

Captures: `wo476c-banner-edge-390.png`, `wo476c-banner-edge-1280.png`. The
header test now checks the picture takes no taps.

**`LAST_UPDATED`** in the privacy policy is still '16 December 2026'. The
order sets it to the PR's merge date, which isn't known yet. It is one line to change
at merge, or the lead can name the date and I'll set it before the merge.

**Checks on `07592d6`:** `npx eslint src` exit 0; `npx vitest run`: 38
files, 484 passed; `npm run build` exit 0, 44 of 44 routes. Measurements are in
`WO-4.76-C-evidence.txt`. Captures are in the scratchpad
folder `c2-captures`.

**Running:** only **http://localhost:4177/**, serving this build (also at
http://192.168.1.94:4177/ on the laptop's network). **A form sent from it is
a real lead**, and that includes the two waitlist forms. I stopped part A's preview on 4178 and part
B's old preview on 4177.

## Read first: two things the order assumed

1. **This branch stands on WO-4.75.** The order wants the Membership home
   airport to be "the /charter airport field and its search, reused as it
   stands after WO-4.75". WO-4.75 is not merged, so the branch starts from
   its head (`6f6f560`). Its PR carries WO-4.75's commits until WO-4.75
   merges; after that the diff is part C alone. The first commit
   (`8d5036a`) moves the field, its words and its data hook out of
   `Charter.jsx` into shared modules **unchanged** (`components/common/AirportField/`,
   `hooks/useAirportIndex.js`); /charter's 47 tests pass as they were.
2. **The Contact form has no honeypot and no consent line** (`Contact.jsx`
   at `3791165`: no hidden field, no "agree" text; it posts with its own
   `fetch`). What was reused instead, all existing site code or wording:
   - the bot trap of the newsletter forms: a hidden `website` field; when
     it is filled **nothing is sent** (no new key goes in the payload);
   - the consent line Consulting and /charter show: "By submitting, you
     agree to be contacted by Penn Jets about this request.";
   - the Contact page's error line: "Sorry, that didn't go through. Please
     try again, email joe@pennjets.com, or call (201) 241-2749.";
   - the lead goes through `blogApi.submitLead`, the same call /charter,
     Consulting and PennShare use; its payload has the Contact form's keys.

## What is built

- **`/membership`** and **`/empty-legs`** (`components/pages/Waitlist/Waitlist.jsx`),
  each in the header (after Charter), the sitemap, and prerendered.
- **Joseph's words only** (`content/waitlists.js`, one constant each):
  - Membership: "Membership · Coming soon" / "Penn Jets Membership" / "A
    membership for people who charter often. We are building it now. Join
    the list and we will tell you when it opens." / "Join the list" /
    after sending "Thanks. You are on the list. We'll be in touch."
  - Empty Legs: "Empty legs · Coming soon" / "One-way flights on aircraft
    that would otherwise fly empty." / "Tell us the routes you fly, and we
    will let you know when empty legs open on Penn Jets." / "Join the list"
    / "Thanks. You are on the list. We'll be in touch."
  - Nothing else on either page: no price, benefits, legs or dates (a test
    checks no $, price, benefit or discount).
- **Titles and descriptions**, from his wording: "Penn Jets Membership ·
  Coming soon | Penn Jets" with the Membership line; "Empty Legs · Coming
  soon | Penn Jets" with the Empty Legs headline and line.
- **The forms:**
  - Membership: Name, Email, Phone (optional), Home airport (the /charter
    field: search, list, typed text kept when nothing is picked), Hours a
    year (a choice), Aircraft size (a choice), Routes (optional).
  - Empty Legs: Name, Email, Phone (optional), Routes (required).
  - Routes capped at **1,000 characters** in the browser (`maxLength`) and
    again when the message is built: our own guard; PennForce sets no limit.
- **No conversion** for a sign-up (a test checks none is sent).

## Proposed for Joseph (one constant each in `content/waitlists.js`)

| What | Proposed |
|---|---|
| Field labels | "Name", "Email", "Phone (optional)", "Home airport", "Hours you fly in a year", "Aircraft size you usually need", "Routes you fly (optional)" (Membership), "Routes you fly" (Empty Legs) |
| Hours a year | Under 25 / 25 to 50 / 50 to 100 / Over 100 |
| Aircraft size | Light jet / Midsize jet / Large jet |
| Select prompt | "Select" |

## The payload (printed from `Waitlist.test.jsx`, not a real request)

```
Membership payload: {
 "name": "Test Member",
 "email": "member@example.com",
 "phone": "5555550100",
 "service": "membership-waitlist",
 "message": "Membership waitlist request\nHome airport: TEB (Teterboro, NJ)\nHours a year: 25 to 50\nAircraft size: Midsize jet\nRoutes: TEB to PBI, TEB to ASE"
}
Empty legs payload: {
 "name": "Test Flyer",
 "email": "flyer@example.com",
 "service": "empty-legs-waitlist",
 "message": "Empty legs waitlist request\nRoutes: HPN to MIA, Dec to Mar"
}
```

(`pageUrl` is left out of the print; the UTM keys are absent when the URL
has none, as for every form.) A home airport typed and not picked is sent
as typed (`Home airport: Zzyzx Ranch`); an empty routes box on Membership
sends no `Routes:` line.

**For the lead: the exact first lines PennForce will show** as a plain
message until a CRM order gives them a layout: `Membership waitlist request`
and `Empty legs waitlist request`; `service` is `membership-waitlist` and
`empty-legs-waitlist`.

## Privacy policy

Joseph's sentence, exactly, as the fourth paragraph of the forms section,
right after the /charter sentence: "A waitlist sign-up holds what you
entered: your name, your email, your phone number if you gave one, and the
routes you fly. A Membership sign-up also holds your home airport, the
hours you fly in a year and the aircraft size you chose." The legal draft
is regenerated (`docs/drafts/t4/privacy-policy.md`). **`LAST_UPDATED` is
not changed:** it becomes the merge date of this PR, which is not known
yet; set it in the PR when the date is.

## The header with all three parts

A **test-only local merge** of parts A, B and C (never pushed; conflicts
only in the lines where B removes Buy and Sell and C adds the two pages)
shows the header as it will be:

- Nine links: Home, Charter, Membership, Empty Legs, PennShare,
  Consulting, About, Market Notes, Contact (the button on desktop).
- **1024**: one row, no horizontal scroll, with part A's larger logo;
  tight: about 20 px between "Market Notes" and the phone number.
- **1280**: one row, comfortable.
- **Phone menu**: the nine rows.
- Captures: `wo476c-abc-1024-home-header.png`,
  `wo476c-abc-1280-home-header.png`, `wo476c-abc-390-home-header.png`,
  `wo476c-abc-390-menu.png`.

On this branch alone the header also still has Buy and Sell (part B
removes them), so the tests here expect eleven rows; merging B after C is
a two-line resolution in `Header.jsx`, `App.jsx`, `siteMeta.js` and the
header test.

## Checks

- `npx eslint .` exit 0.
- `npx vitest run`: 36 files, **476 passed** (new: `Waitlist.test.jsx`, 8
  tests; the privacy and header tests updated). One run had four Blog list
  tests time out while the machine was short of memory; they pass alone
  and in the next full run.
- `npm run build` exit 0, **46 of 46 routes** (the two new pages in the
  sitemap).
- Captures: `wo476c-390-membership.png`, `wo476c-1280-membership.png`,
  `wo476c-390-empty-legs.png`, `wo476c-1280-empty-legs.png` (whole page;
  the sticky Call bar shows mid-page in a full-page capture). No
  horizontal scroll at either width.
