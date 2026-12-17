---
wo: WO-4.72
terminal: T4
branch: site/wo-4.72-penny (from site main 21f9e44; site main 36009e8 merged in 3da75d6)
commit: ea10b5e
tested_against: "5f15777: npx eslint . exit 0; npx vitest run 37 files, 460 passed; build with VITE_PENNY=on exit 0, 44 of 44 routes. Clean-profile cookie measurement in Playwright Chromium and Playwright WebKit 26.6 (iPhone 13), the build served at https://www.pennjets.com by routing, PennForce production for /api/public/penny/* only (earlier evidence below: 2c4c4cf)"
model: claude-opus-5-5
date: 2026-12-17
status: item 3 passes after WO-3.84 live: the jar and storage are empty in Chromium and WebKit, every way she loads; the phone-test copy served for Joseph (below); merged only on Joseph's word after his test
---

# WO-4.72 report: Penny's loading line and the privacy policy's section

## 2026-12-17, after "WO-3.84 live": the jar is empty in Chromium and WebKit, every way she loads (read first)

**Model:** claude-opus-5-5. **Branch:** `ea10b5e`, site main `3791165` merged (WO-4.73; no conflict).

Same method as below: the built branch (Penny on, the default PennForce
script address) served at `https://www.pennjets.com` by routing, so
PennForce is same-site as live; a fresh profile directory each run; open
her, three real turns (chat 200 each), close. Full log:
`WO-4.72-cookies-after-3.84.txt`.

| Engine | After `widget.js` loads | After 3 turns and close | Plain `<script src>` (control) |
|---|---|---|---|
| Chromium 1280 | 0 cookies | 0 cookies | 0 cookies |
| WebKit 26.6, iPhone 13 | 0 cookies | 0 cookies | 0 cookies |

Every way she loads, fresh profile each: `<script crossorigin="anonymous">`
(the site's loader), plain `<script src>`, `fetch` with credentials
`omit` and `same-origin`: **0 cookies in both engines.** Every PennForce
response (`widget.js`, three `chat` posts) carried **no Set-Cookie**; no
request carried a Cookie header. Storage on every step: no localStorage on
any origin, no sessionStorage, `document.cookie` empty, no IndexedDB.

**The copy for Joseph's test, on this laptop:** **http://localhost:4173/**
(built from `ea10b5e`, Penny on, loaded through the test-only proxy that
sends PennForce the site's Origin; `/charter` is the merged WO-4.70/4.73
page). Served from 2026-12-17 after this report; not rebuilt or restarted
until the lead writes that Joseph's test is over. A request sent from it, by
`/charter` or by Penny's form, is a real lead.

**Item 3 passes: the cookie policy does not change.** The `crossOrigin`
line stays. Captures: `wo472-after384-chromium-1280-three-turns.png`,
`wo472-after384-webkit-390-three-turns.png`.

Checks on `ea10b5e`: `npx eslint .` exit 0; `npx vitest run` 37 files,
462 passed; build with `VITE_PENNY=on` exit 0, 44 of 44 routes, no Penny
markup in any prerendered HTML.

## 2026-12-17: up to date with main, the cookie fix, the clean-profile measurement (read first)

**Model:** claude-opus-5-5. **Branch head before this report:** `5f15777`.

### What changed

| Commit | What |
|---|---|
| `3da75d6` | Merge of site `main` `36009e8` (/charter). One conflict: the `LAST_UPDATED` comment in `privacyPolicy.js`; main's WO-4.67 lines kept, both sides read 16 December 2026. A merge, not a rebase: this branch is pushed, and a rebase needs a force push, which this terminal does not do. |
| `50fe830` | The loading line sets `crossOrigin = "anonymous"` before `src` (the lead, 5:50 PM). One new test. |
| `5f15777` | `CLAUDE.md`: the logo rule in the CRM's wording (5:35 PM): in the site header; Penny's window does not carry it. |

`/charter` source and data: 0 lines of difference from `36009e8`, and
`36009e8`'s tree is identical to `e56cf9f`, the build the lead audited.

### Item 3, measured: empty in Chromium; NOT empty in Playwright's WebKit

Method: the built branch (`VITE_PENNY=on`, the default script address
`https://www.pennforce.pennjets.com/...`) served **at
`https://www.pennjets.com`** by Playwright routing, so PennForce is
same-site with the page exactly as live (not the same-origin proxy).
Only `/api/public/penny/*` reached PennForce; the beacon, webhooks,
blog API and every other host were aborted. A brand-new profile
directory each run; open her, three turns (real chat, 200 each), close;
then the jar for every domain and the storage. A control run in a second
clean profile adds a plain `<script src>` without `crossorigin`. Full
logs: `WO-4.72-cookies.txt`.

| Engine | After `widget.js` loads | After 3 turns and close | Control: plain `<script src>` |
|---|---|---|---|
| Chromium 1280 | **0 cookies** | **0 cookies** | 2 (`__Host-authjs.csrf-token`, `__Secure-authjs.callback-url`) |
| WebKit 26.6 (Playwright, Windows), iPhone 13 | **2 cookies** | **2 cookies** | 2 |

Storage, both engines, every step: no localStorage on any origin, no
sessionStorage, `document.cookie` empty, no IndexedDB on
`www.pennjets.com`. Penny's script reads none of them.

A probe (end of `WO-4.72-cookies.txt`) loads `widget.js` four ways in
fresh profiles. Chromium stores the two cookies only from a plain
`<script src>`. Playwright's Windows WebKit stores them **every** way,
including `fetch(url, {credentials: "omit"})`, which the Fetch standard
says must store none. So the WebKit result most likely comes from that
port's own network layer, not from real Safari. **But real iPhone Safari
is not measured**, and no site-side loading method changes the WebKit
result.

**Per the order ("Empty, or she does not go on"), this is a stop and
report.** The site-side fix is in and works in Chromium. The fix that
holds in every browser is the CRM-side one: the middleware leaves
`/api/public/*` without auth cookies (the lead's, after launch). Until
the lead decides, merging this PR turns Penny on (`VITE_PENNY: 'on'` in
`deploy.yml`). Setting it to anything else keeps the policy section and
the loader in the build with Penny off; that is one value, if the lead
wants it.

### The rest of the evidence (the same live-like build; `WO-4.72-pages.txt`)

At 1280 (Chromium), 390 (Chromium, mobile) and 390 (WebKit, iPhone 13):

- Home, `/buy`, a Market Note (`/blog/why-we-publish-market-notes`):
  one script tag, the button visible, no horizontal scroll. It clears
  the sticky Call bar: the pill's bottom is 29 px above the bar's top at
  every width (1280: 709 vs 738; 390 WebKit: 573 vs 602; 390 Chromium:
  753 vs 782). The banner is at the top of the page, far from the pill.
  The Call bar's link is still `tel:+12012412749`; its code is
  untouched.
- `/charter` opened directly: 0 script tags, 0 requests for Penny.
- `/charter` reached in-page from home (no reload): the tag stays from
  home, and the button is hidden (the script's own rule).
- Captures: `wo472-1280-home.png`, `wo472-390-home.png`,
  `wo472-390-webkit-home.png`, `wo472-1280-charter-direct.png`,
  `wo472-390-webkit-charter-in-page.png`, and Penny after three turns,
  `wo472-chromium-1280-penny-three-turns.png` and
  `wo472-webkit-iphone-390-penny-three-turns.png`.
- First load of the home page, against the build of `e56cf9f`
  (= main): `index.html` 25,565 B both; CSS 45,412 B both; the entry JS
  385,658 → 387,847 B (+2,189 B raw, +900 B gzip: the loader and the
  privacy section's text). Not unchanged. `widget.js` (19.5 kB) is not
  part of the first load: it is added after `load`, when the browser is
  idle.
- Prerendered HTML: no Penny markup in any of the 50 HTML files.

### Checks

`npx eslint .` exit 0. `npx vitest run`: 37 files, **460 passed**. Build
with Penny on: exit 0, 44 of 44 routes (one earlier attempt timed out on
two routes while the machine was short of memory; re-run clean).

### The phone-test copy

Rebuilt from this branch (it now contains /charter, so no test merge),
`VITE_PENNY=on`, `VITE_PENNY_SRC=/api/public/penny/widget.js`, served on
**http://10.101.7.241:4173/** (this computer's address changed) with
the test-only proxy config. The config now also drops PennForce's
`Set-Cookie` on the proxied answers (checked: `widget.js` 200, no
Set-Cookie). This copy proves nothing about cookies: it is same-origin
by design. A request from it, by `/charter` or Penny's form, is a real
lead: only Joseph sends one.

## Update, 5:26 PM ET: the route is up, and still sets the cookies

`GET https://www.pennforce.pennjets.com/api/public/penny/widget.js` now
answers **200** (`text/javascript`, `max-age=300`), and it **still sends
`Set-Cookie: __Host-authjs.csrf-token` and `__Secure-authjs.callback-url`**
(I checked with curl, values not printed). The item 3 finding below
stands for the live route. This is for the lead and T3: the CRM's auth
middleware, or whatever sets them, should leave `/api/public/penny/*`
alone. The order doesn't yet say "CRM live", so I haven't run the
button, clearance or storage checks. The :4173 copy now loads her
through the proxy.

## Stop and report: item 3, cookies (read first)

Through the phone copy's proxy, PennForce's **current** answer to
`GET /api/public/penny/widget.js` is a 404 page that sets two cookies:
`__Host-authjs.csrf-token` and `__Secure-authjs.callback-url`. Both are
the CRM's sign-in (auth.js) cookies. They appear on the copy only
because the proxy makes PennForce same-origin.

- **Penny's code stores nothing.** With the script stubbed, there are
  no cookies and no localStorage. The only sessionStorage key is
  `pj_view_session`, the site's own existing view-beacon key.
- On the live site the script is cross-origin. A 404 from PennForce
  would then try to set those cookies on `pennforce.pennjets.com` in the
  visitor's browser.
- **Do not turn Penny on until `widget.js` answers 200 without
  `Set-Cookie`.** Whether the live route sets them is for the lead and
  T3 (WO-3.81). The cookie policy is unchanged, as ordered. I re-measure
  with a clean profile (open her, three turns, close) when the lead
  writes "CRM live".

## Commit

`site/wo-4.72-penny`, pushed. It's its own branch from site `main`, and
nothing of it is in the `/charter` PR.
Compare: https://github.com/jspennella314/PennJets-Development-2.0/compare/main...site/wo-4.72-penny

**1. The loading line** (`src/services/penny.js`, called once from
`src/main.jsx`):
- After `load`, when the browser is idle (4 s at most; 1.5 s without
  `requestIdleCallback`), it adds one `async` script. The address is
  `VITE_PENNY_SRC`, or by default
  `https://www.pennforce.pennjets.com/api/public/penny/widget.js`, and it
  carries `data-webhook` = `VITE_CONTACT_WEBHOOK_ID`.
- It adds nothing in these cases:
  - `VITE_PENNY` isn't `on`.
  - There's no webhook value.
  - During the prerender (`window.__pjPrerendering`). No prerendered
    HTML file contains `data-penny` or the script address.
  - The page opens on `/charter`, `/charter/` or `/charter.html`.
- When a visitor moves in-page *to* `/charter`, the script is already
  there; it hides itself (WO-3.81). When a visitor opens `/charter` and
  moves in-page *away*, Penny is not added for that visit. The order
  says not to add her when the page opens on `/charter`. Say if she
  should be added on leaving.
- If the script fails to load, its tag is removed, the page is
  unchanged, and the site logs nothing. The browser itself still
  prints its own "Failed to load resource" line, which page code
  cannot suppress.
- **The switch:** `.github/workflows/deploy.yml` sets `VITE_PENNY: 'on'`
  in the build env. Removing Penny means changing that one value.
  **Merging this PR turns her on.** By the order, it merges only after
  `/charter` is read live and the lead says so.

**2. The privacy policy** (`src/content/privacyPolicy.js`):
- Joseph's approved section, word for word: "When you chat with Penny,
  our AI assistant".
- **Placement:** it sits after "When you fill in one of our forms on
  Facebook or Instagram", not directly after "When you send us a form".
  A test from WO-4.61 holds the Facebook and Instagram section directly
  after the site forms. "After" in the order is met either way. Say if
  it should sit directly after "When you send us a form".
- **Anthropic in "Who else sees it",** after Make: "Anthropic, whose AI
  model writes Penny's replies from what you type to her. Its terms:
  Anthropic's commercial terms." The link goes to
  https://www.anthropic.com/legal/commercial-terms. It says nothing on
  retention, and a test holds that.
  - **This row's wording is mine. The order gave no words for it, and
    Joseph should read it.**
  - To carry the link, a list item may now be `{ text, link }`. The page
    renders the link with `target="_blank" rel="noopener noreferrer"`,
    and the draft script writes it as a markdown link.
- **"Last updated"** reads 16 December 2026. The draft is regenerated.
- The cookie policy is unchanged.

**Merge note:** `privacyPolicy.js` conflicts with `/charter` on the
comment above `LAST_UPDATED`. Both branches set the same date; only the
comment differs. Resolve it by keeping `/charter`'s lines (I did this
in the local test merge). If `/charter` merges first, I can rebase this
branch on the new `main` so the PR merges clean.

## Evidence (the phone copy, 390 and 1280, identical)

The script went through the real proxy (PennForce 404) and then a stub.
The full output is in `WO-4.72-evidence.txt`.

| Check | Real proxy (CRM not live) | Stub (200) |
|---|---|---|
| Home, `/buy`, `/blog`, a Market Note: Penny script requested | yes, 404 | yes, 200 |
| Script tag after load | removed (failed) | 1, `data-webhook` equal to the build value |
| Button | none (the page is unchanged) | the stub's button |
| `/charter` opened directly | 0 tags, 0 requests | 0 tags, 0 requests |
| Penny-related console errors from page code | none | none |
| Cookies / localStorage | the two auth.js cookies from PennForce's 404 (above) / none | none / none |

No captures this time. The stub's button sits at the end of the page,
so a screenshot shows nothing of Penny. The captures come with her real
button, when the CRM is live.

**Not yet possible, waiting for "CRM live":**
- Penny's own button.
- Its clearance of the sticky Call bar and the homepage banner at 390.
- The three-turn storage check.
- The lead's preview address for WO-3.81.

The Call bar's `tel:` link and its conversion are untouched; the
loader adds nothing near them.

**First-load bytes:** Penny's script is never in the first load. The
main bundle grows by the loader and the new policy text: the merged
copy is 387.37 kB (gzip 118.56), against 385.16 kB (gzip 117.65) for
`/charter` alone. That's +2.2 kB raw, +0.9 kB gzip. So it isn't
byte-for-byte unchanged, and I'm saying so.

`/charter` is the audited build plus this branch's loader. On a page
that opens on `/charter`, the loader does nothing.

## The phone test copy

**http://172.20.5.154:4173/** is a test-only merge of `/charter` and
Penny, built with Penny on, proxying `/api/public/penny/*` and
`/api/webhooks/incoming/*` to PennForce with `Origin:
https://www.pennjets.com`.
- Until the CRM is live, Penny doesn't appear: the 404 means no
  button.
- **A request sent from it, by `/charter` or Penny's form, is a real
  lead on production. Only Joseph sends one.**
- This Wi-Fi is Public in Windows and NordVPN is on, so the phone may
  not reach it. I changed neither.
- The `/charter`-only copy stays on :4174 until the lead says stop.

## Checks

- Lint: exit 0.
- Tests: 34 files, 387 passed on this branch. 37 files, 456 passed on
  the local merge.
- Build: exit 0, 44 of 44 routes, on the local merge with Penny on.

## Scope

This repository only. There are no webhook IDs in this report or the
evidence: the check compares the value and prints true or false.
