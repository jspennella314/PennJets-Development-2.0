---
wo: WO-4.76 part C
terminal: T4
branch: site/wo-4.76c-waitlists (from site/wo-4.75-airport-search 6f6f560, which is site main 3791165 plus WO-4.75)
model: claude-opus-5-5
date: 2026-12-18
status: built and pushed; ready for the lead's audit; LAST_UPDATED waits for the merge date; labels and options are proposals for Joseph
---

# WO-4.76 part C report: Membership and Empty Legs, "Coming soon" with a waitlist

Built from the order as it stands after the 2:07 AM section ("Part C: go"),
re-read on `main` before starting.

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
