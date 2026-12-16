---
wo: WO-4.72
terminal: T4
branch: site/wo-4.72-penny (from site main 21f9e44)
commit: 2c4c4cf
tested_against: "2c4c4cf: npx vitest run 34 files, 387 passed; npm run lint exit 0. A test-only local merge of site/wo-4.70-charter (8533451) and this branch (never pushed), built with VITE_PENNY=on and VITE_PENNY_SRC=/api/public/penny/widget.js: 37 files, 456 passed; build exit 0, 44 of 44 routes. Served by vite preview :4173 with a test-only proxy config (not committed). Playwright Chromium at 390x844 (mobile) and 1280x900; every request off localhost aborted; Penny's script once through the real proxy (PennForce: 404, CRM not live) and once stubbed"
model: claude-opus-5-5
date: 2026-12-16
status: built and pushed; Penny is NOT live on PennForce (widget.js 404 at 4:34 PM), so her button, the 390 clearance and the three-turn storage check wait for "CRM live"; one stop-and-report finding (item 3, cookies from PennForce's 404)
---

# WO-4.72 report: Penny's loading line and the privacy policy's section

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
