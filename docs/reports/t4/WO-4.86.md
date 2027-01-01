---
wo: WO-4.86
terminal: T4
branch: site/wo-4.86-empty-legs (from origin/site/wo-4.80-menu-groups a6f7b5e; WO-4.80 is not merged yet)
model: claude-opus-5-5
tested_against: "the built branch at 1bc0b26, served hidden with vite preview on 127.0.0.1:4179 (4177 is the lead's preview), headless Chromium via Playwright at 390 and 1280, every request off the site aborted, the PennForce webhook stubbed (nothing sent); the two partner frames measured 2027-01-01 by opening each widget address directly as a visitor from an empty profile (the framed page could not be seen: see the blocker)"
date: 2027-01-01
status: built and pushed; not merged. Waits for the partner to allow pennjets.com to frame both widgets, Joseph's button words and his approval of the policy sentences, WO-4.80's merge and WO-3.118
---

# WO-4.86 report: the Empty Legs page, List and Map, behind a contact gate

## Blocker: the partner does not allow pennjets.com to frame either widget

Both widget addresses answer with a `Content-Security-Policy: frame-ancestors …` list, and
neither list includes pennjets.com. I checked each key once with `curl`; the list key's header
is in the evidence file. Until the partner adds `https://www.pennjets.com` and
`https://pennjets.com` for both keys, every browser will refuse to draw the frames. That is true
on the live site and on any preview.

**So the framed page could not be seen.** My first measurement loaded each frame inside a page
at www.pennjets.com's address and got a blank box: one request to `widget.skyaccess.com` and one
to Sentry. The measurements below come from opening each widget address directly as a visitor.
The lead has this and is taking it to Joseph.

## What was built

**Page order and the contact gate:**
- **Before the gate:** the heading "Empty Legs", the subline, Joseph's final disclosure line
  (exact, held whole by a test), then the contact form. There is no dropdown and no frame, and
  the page makes no request to the partner.
- **The form:** Name, Email, Phone, all required, with Joseph's consent line.
  - WO-4.84's phone check and email suggestion are reused from `src/services/contactChecks.js`,
    not copied.
  - It has the bot trap the other forms have.
  - It sends `blogApi.submitLead({ name, email, phone, service: 'empty-legs', message })`, where
    the message is the fixed line "Empty legs: asked to see the list." (or "…the map."). There is
    no new key; `pageUrl` is added by `submitLead`, as for every form.
  - A failed send shows the site's existing error line, keeps the form, and loads no frame.
- **After PennForce answers success:** heading, subline, disclosure line, then a real `<select>`
  (List and Map, named by the heading, 44 px tall), one frame, and a plain link to `/charter`.
  - `?view=map` is the Map's own address, so links and Back work.
  - Switching views does not ask again, and only the chosen view's frame is ever in the page.
- **Nothing is remembered:** the unlock lives in component state only (no cookie, no local or
  session storage), so a reload asks again. Nothing typed is sent to the partner or put in the
  frame's address.
- **Prerender:** the built `empty-legs.html` holds the heading, subline, disclosure line and the
  form. It has no frame and no partner address. A frame can only mount after the gate, in a
  browser that is not prerendering.

**The frames:** Joseph's two embed codes, with his titles "Empty legs list" and "Empty legs map",
and the measured heights:
- **List:** 4,640 px under 640, 2,620 px from 640, 1,840 px from 1024.
- **Map:** 650 px.

**Where things live:**
- The two addresses and keys are in `src/content/emptyLegs.js` only; a test scans `src`. No
  other page loads anything from the partner.
- **Menu:** `/empty-legs` is out of `WAITLIST_PATHS`, so Empty Legs is in Programs (PennShare,
  Empty Legs), indexable and in the sitemap. Membership stays behind the switch.
- **Title and description:** Joseph's.
- **Home card:** fourth, after Consulting: "Empty Legs", his line, and the button "Browse empty
  legs".
- **The Empty Legs waitlist** (its words, its message builder, its component and its tests) is
  removed. Membership's page and form are untouched.

**Joseph's partner-name rule:** "SkyAccess" is in the site's own words only in the disclosure
line. It is not in the menu, the home page, the title, the description, the heading or the
frames' titles, and tests hold each of these. In the built site, the only HTML file with the name
is `empty-legs.html`, and there only inside the disclosure line; its `<head>` has none.

### Words for Joseph

- **Placeholder:** the gate's submit button reads **"Show empty legs"**, the lead's suggestion,
  marked `GATE_SUBMIT_PLACEHOLDER` in `src/content/emptyLegs.js`. It must not merge until
  Joseph writes his words.
- **Flagged:** the `/charter` link reads "Request a Charter Quote". That is the site's existing
  charter button (home hero and sticky bar), since the order gives the link but no words for it.
  The lead approved it.
- **Flagged:** the map frame itself shows "Powered by SkyAccess" at its foot. That is inside the
  partner's frame, not the site's words; it is Joseph's to raise.
- The select has no visible label of its own: it is named by the page heading, so no new words
  were added.

## The measurement (both frames, empty profile, opened directly; WO-4.86-evidence.txt)

| | List | Map |
|---|---|---|
| Cookies | none | none |
| Local storage (the partner's own origin) | `nextauth.message` | `mapbox.eventData`, `mapbox.eventData.uuid`, `mapbox.eventData.uuidTimestamp` |
| Session storage, IndexedDB, service workers | none | none |
| Hosts called | widget.skyaccess.com, api.skyaccess.com, skyaccess-bucket.s3.us-east-2.amazonaws.com | the same, plus api.mapbox.com (the map) and events.mapbox.com (Mapbox's usage events) |

- **Also seen:** the framed attempt called o4512512354222080.ingest.us.sentry.io (Sentry, error
  reports).
- **Not seen:** no PostHog host appeared, though the partner's policy names PostHog.
- **Inside a frame on pennjets.com,** once allowed, browsers keep a framed site's storage apart
  from the site's own, so the keys above would sit in the partner's partitioned storage. The
  site's own storage after the gate was empty in every run.

**Heights:**
- **The list** draws as one long page with no inner scroller. Its content measured 4,555 px at
  390, 2,549 px at 640, 2,473 px at 768, and 1,779 px at 1024 and 1280, for twelve cards ("Showing
  12 of 112 flights"). At the embed code's 650 px that is a scroll inside a scroll, so the box
  takes the measured height, rounded up.
  - If the visitor loads more cards inside the frame, the extra cards scroll within the frame.
- **The map** fills its box and scrolls its own list inside. At 650 px the page inside the frame
  does not scroll, so 650 px stays.

## Policy sentences, drafted from the measurement (for the lead to show Joseph; not yet in the files)

They name the partner only where a sentence has to change.

**Privacy policy (`privacyPolicy.js`):**
- **Short version, after the "one advertising tag" line:** "The Empty Legs page asks for your
  name, email and phone before it shows the flights, and sends them to us like our other forms.
  After that it shows a booking service run by SkyAccess, Inc., in a frame on that page only."
- **Cookies and browser storage, a new sentence:** "On the Empty Legs page only, after you send
  the short form, a booking frame from SkyAccess, Inc. keeps values in its own browser storage: one
  on the list view, and three on the map view that its map provider, Mapbox, uses to count map
  loads. It sets no cookies. We remember nothing about the form in your browser: reload the page
  and it asks again."
- **Who else sees it, a new item:** "SkyAccess, Inc., on the Empty Legs page only. We do not pass
  what you type in our form to SkyAccess. Its booking frame loads only after you send the form, and
  comes from SkyAccess and the companies it uses: Amazon Web Services for pictures, Sentry for
  error reports, and Mapbox on the map view. What you do inside the frame is governed by SkyAccess's
  own privacy policy. From SkyAccess, Penn Jets receives what that policy says a referring broker
  sees: your first name and last initial, the flights you viewed, how long you spent, and whether you
  requested, paid for or flew a trip."
- **What the site collects, a new sentence:** "The Empty Legs page's form asks for your name, email
  and phone, so that we can follow up on empty leg flights; it becomes a lead in our CRM like the
  other forms."
- **Unchanged and still true:** "Google's tag sets one cookie. We set none of our own." (the frames
  set no cookies); "The one advertising company involved in this site is Google"; "no third-party
  analytics" (in the site's own pages).

**Cookie policy (`cookiePolicy.js`):**
- **The headline "This site sets one cookie, for Google Ads."** stays true: the frames set none.
- **"Requests your browser makes to other companies":** "Three." becomes "Three on every page,
  and on the Empty Legs page, after its short form, a booking frame." Then add: "That frame comes
  from SkyAccess, Inc. (widget.skyaccess.com and api.skyaccess.com), its picture storage at Amazon
  Web Services (skyaccess-bucket.s3.us-east-2.amazonaws.com) and its error reporting at Sentry
  (ingest.us.sentry.io). The map view also contacts Mapbox: api.mapbox.com for the map, and
  events.mapbox.com for Mapbox's count of map loads."
- **"…no embedded third-party content on this site to contact."** becomes "…and, apart from the
  booking frame on the Empty Legs page, no embedded third-party content."
- **The inventory:** add the frame's local-storage keys (`nextauth.message` on the list;
  `mapbox.eventData`, `mapbox.eventData.uuid`, `mapbox.eventData.uuidTimestamp` on the map),
  marked "set by the booking frame's own site, on the Empty Legs page only".

Once Joseph approves, these go into the two files and `node scripts/legal-drafts.mjs`
regenerates the drafts.

## Evidence

**On the built copy, at 390 and 1280, and at 390 with `?view=map`:**
- **Before the form:** 0 frames, no select, 0 requests to the partner.
- **The send** (stubbed): `{"name":"Test Evidence","email":"evidence@example.com","phone":"2015550100","service":"empty-legs","message":"Empty legs: asked to see the list.","pageUrl":"<site>/empty-legs"}`.
  On `?view=map` the message is "…the map."
- **After success:** one frame, "Empty legs list" (4,640 px tall at 390, 1,840 px at 1280) or
  "Empty legs map" (650 px). The site's own storage stayed empty, with no cookie.
- **Switching:** Map sets `?view=map` and swaps the frame, without asking again or sending again.
- **Reload:** the form again, with no frame.
- **Captures** (in `C:\Users\jspen\AppData\Local\Temp\claude\s\049440712901\scratchpad\legs-captures\`):
  `wo486-390-1-gate.png`, `wo486-1280-1-gate.png`, `wo486-390-map-1-gate.png`, and the
  `-2-after` captures, where the frame box is empty because the partner refuses the frame (see
  the blocker).
- **Direct-address captures of the widgets** are in
  `C:\Users\jspen\AppData\Local\Temp\claude\s\049440712901\scratchpad\legs-measure\`.

**Built files:**
- `empty-legs.html`: 0 iframes, 0 partner addresses, no partner name in `<head>`, the form
  present, no robots meta.
- `sitemap.xml`: includes `/empty-legs`.
- No other HTML file holds the name.
- The widget address is only in the app bundle.

## First-pass fix (the lead, 2027-01-01)

At 1280 the gate's submit button wrapped onto two lines beside the consent line. It now keeps its
words on one line at every width (`shrink-0 whitespace-nowrap`, `6d90d95`), and a test holds the
classes.

On the built copy, measured at 320, 375, 390, 430, 640, 768, 1024 and 1280: the text is on one
line, the button is 48 px tall at every width, and there is no sideways scroll. The widths are
in the evidence file. Captures: `wo486-390-gate-button.png`, `wo486-1280-gate-button.png`.

The policy sentences stay out of the files until Joseph approves them. Once the partner allows
pennjets.com, the cookies, storage and hosts will be measured again from the framed page on the
built copy, and this report updated.

## Checks

- `npm run lint`: exit 0.
- `npx vitest run`: 43 files, 570 tests passed.
- `npm run build`: 47 HTML files (33 Market Notes), sitemap 46, prerender 47 of 47.
- `scripts/*.cache.json` restored.

Nothing was submitted to production, and nothing inside either frame was clicked, booked or
signed up for.

## Running

Nothing of mine. My 4179 preview is stopped. The lead's preview on 4177 (from menu-wt) is theirs,
and I left it alone.
