---
wo: WO-4.64
terminal: T4
model: claude-opus-5-5
tested_against: "site/wo-4.64-notes-scroll b65e242, cut from site/wo-4.63-s7-s9-banner 9bc9a28 (both touch BlogList.jsx), on main e8b4b53. Tests: the Blog folder + ScrollToTop (8 files, 104 passed) and the beacon, lead-payload and newsletter tests in them; eslint exit 0; npm run build exit 0 three times (see 'Builds'), the last on the committed code: 44 of 44 routes, dist/blog.html 10 cards. Browser checks by Playwright 1.63 on dist/ served by a GitHub-Pages-like server on :4176, every non-local request aborted (the CRM, its image store, Google); no full suite (T3 is the other builder)"
status: built and pushed on site/wo-4.64-notes-scroll; one PR for Joseph, merged AFTER WO-4.63's; one question for Joseph (the end of the list)
---

# WO-4.64 report: the Market Notes list reveals more notes as the reader scrolls (no "Load more")

## Where it is, and the merge order

| Commit | What |
|---|---|
| `b65e242` | **The order**: `BlogList.jsx`, the new `listMemory.js`, `ScrollToTop.jsx`, one line in `prerender.mjs`, and the tests |
| This commit | The report and 8 captures |

**Merge WO-4.63's PR first.** This branch was cut from `site/wo-4.63-s7-s9-banner`, because both change `BlogList.jsx` (WO-4.63 gave the chips 44 px and replaced the newsletter's raw error). Once WO-4.63 is in, this PR shows only its own commit. WO-4.65 touches neither file.

**Cache.** The builds refreshed the note cache, and it was restored rather than committed, as on WO-4.63.

## Needs Joseph

- **The end of the list.** At the true end there is no spinner, no button and no sentence: the last card, then the newsletter section, then the footer. Does he want an end-of-list line? If so, the words are his. I added none.

## What was built, point by point

| # | The order | Built |
|---|---|---|
| 1 | Auto-reveal; no button; a sentinel about one screen away; with no IntersectionObserver, show all | The button is gone. An observer on a sentinel after the last card uses `rootMargin: 0px 0px 100% 0px` (one screen below the viewport) and adds the next 10 from the notes already held. The observer is re-armed after each reveal, so if the sentinel is still within a screen, the next 10 follow. With no `IntersectionObserver`, every note is shown. |
| 2 | Focus reveals; a polite live region; one list in reading order | Focus moving into the **last card shown** reveals the next 10. A `role="status"` `aria-live="polite"` region says **"Showing 20 of 30 Market Notes"** after each reveal; the sentence is the order's own. The cards are one `<ul role="list">` of `<li>`, in reading order. |
| 3 | Back keeps the count and the scroll; a fresh visit starts at the top with 10 | The count and scroll are kept in **that history entry's own `history.state`** (`pjNotes`, in `listMemory.js`), beside React Router's own fields. Back renders the same number of cards first, then puts the scroll back **at once** (`behavior: 'instant'`, so the site's smooth-scroll CSS does not make the list fly past). A link to Market Notes is a new entry and starts at the top with 10. `ScrollToTop` stands aside only for Back or Forward onto an entry that carries this memory; every other route change still goes to the top. |
| 4 | The footer stays reachable | Reveals stop at the true end, where the sentinel leaves the page. Scroll counts are in the next section. |
| 5 | At the end, no spinner and no button | Confirmed. The end-of-list sentence is under "Needs Joseph". |
| 6 | A failed load: unchanged | Reveals come from memory, so they cannot fail. The page's one fetch keeps WO-4.48's floor. Tested with the CRM down: the build's 12 notes, 10 then the rest. |
| 7 | Search engines: the prerendered index keeps its first 10 | `dist/blog.html` has **10** `data-note-card`. The prerender's browser sets `window.__pjPrerendering` before the app runs (`prerender.mjs`, `addInitScript`), and the list reveals nothing while it is set. The sitemap is unchanged (44 URLs, every note). |
| 8 | A chip resets to 10 and keeps its own count | A chip pushes its own history entry, starting at 10. Back from a chip to All restores All's count. |

**Hydration.** The sentinel is rendered from the note **count**, which the prerendered HTML and the hydration render agree on (30). So the static page and the first render match, and a reveal waits until the whole list is held. My first build exposed this: the static HTML carried the sentinel and the first render did not. That mismatch is fixed, and a hydration test now pins it. On the built site the console shows **no hydration error**. The only console errors are the CRM reads that my harness aborts on purpose.

**Untouched:** the article pages, the view beacon, the lead and newsletter payloads, `/charter`, and analytics (no scroll-depth tracking). No new copy.

## In the browser (the built site)

### Scrolling to the footer, one screen at a time

| Width | Reveals happen at | The footer is on screen after | Cards per scroll |
|---|---|---|---|
| **390** (844 tall) | scroll 4 (to 20), scroll 10 (to 30) | **17 scrolls** | 10,10,10,20,20,20,20,20,20,30,30,30,30,30,30,30,30 |
| 1280 (900 tall) | scroll 1 (to 20), scroll 3 (to 30) | **6 scrolls** | 20,20,30,30,30,30 |

With 30 notes it takes two reveals, as the order expected (it counted 29). At the end the sentinel is gone, and the newsletter and the footer follow the last card.

### Back from a note

The 15th card ("Charter Demand Is Up 27%. Flying Isn't") was clicked, the note opened, and Back was pressed:

| Width | Before the click | After Back |
|---|---|---|
| 390 | 20 cards, scrollY 6716, card top 245 | **20 cards, scrollY 6716, card top 245** |
| 1280 | 30 cards, scrollY 2006, card top 260 | **30 cards, scrollY 2006, card top 260** |

**A fresh visit** (the menu's Market Notes link, after that): 10 cards, scrollY 0, at both widths.

### The keyboard walk (1280)

Tab from the first card visited **all 30 cards, each once, in order**, revealing as it went. It then reached the newsletter form ("Enter your email", "Subscribe") and then the footer. The live region said "Showing 20 of 30 Market Notes", then "Showing 30 of 30 Market Notes".

### Captures (in this folder, 390 and 1280)

| | |
|---|---|
| The first screen | `wo-4.64-1-first-screen-{390,1280}.png` |
| Mid-list after one reveal | `wo-4.64-2-mid-list-after-one-reveal-{390,1280}.png` |
| The end, with the footer | `wo-4.64-3-end-with-footer-{390,1280}.png` |
| Back from a note, at the same card | `wo-4.64-4-back-from-a-note-{390,1280}.png` |

The picture boxes are grey in the captures because the harness blocks the CRM's image store. The boxes hold their size either way, which is what the exact restore depends on.

## Tests

`BlogList.test.jsx` covers:
- a reveal on the sentinel: 10 → 20 → 26, and the sentinel and observer gone at the end;
- the one-screen margin;
- no reveal past the end;
- a reveal on focus of the last card only;
- the live region's text;
- the cards as one list in order;
- no IntersectionObserver → all cards;
- the prerender → 10 only;
- the CRM down → 10 then the rest;
- a chip after a reveal → 10, as its own entry;
- Back from a chip → All's count;
- **Back from a note** → the same count, and the scroll put back at once;
- a fresh visit → 10 with no scroll restored.

`BlogList.hydrate.test.jsx` covers:
- the sentinel in the first render, as in the static HTML, with no reveal while only the shipped 10 are held;
- nearing the end once the list lands → 20;
- a remembered count on a hydrated page (a reload, or a return from another site) → hydrates at 10 with nothing to recover, then restores 20 and the scroll.

`ScrollToTop.test.jsx` (new) covers:
- a link → top;
- Back to a list entry with memory → no scroll;
- Back to another page → top.

```
npx vitest run src/components/pages/Blog/ src/components/common/ScrollToTop/
 Test Files  8 passed (8)
      Tests  104 passed (104)
```

These include the beacon tests (`BlogArticle.test.jsx`, `BlogArticle.hydrate.test.jsx`, `BlogArticle.related.test.jsx`), which are unchanged and pass. The lead-payload test in `Charter.test.jsx` also passed, unchanged, in the same session. No full suite was run, because T3 is the other builder.

## Lint and builds

```
npx eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0
lint exit=0

npm run build      (the third build, on the committed code)
✓ built in 8.44s
[postbuild] article bodies: 30 from cache, 0 fetched (each fetch writes one ContentAnalytics row; reuse writes none)
[postbuild] wrote 44 HTML files (30 Market Notes) and sitemap.xml with 44 URLs
[prerender] 44 of 44 routes rendered in 68.5s, 280,262 characters of body text added
[prerender] 44 Google Ads tag request(s) blocked; none reached Google.
[prerender] 43 page(s) carry their data for hydration (547,727 bytes in all); left on createRoot: /charter.
build exit=0
dist/blog.html: 10 note cards
```

The 44 `ERR_FAILED` lines in the build log are the 44 blocked Google Ads requests.

**Builds.** The order asks for one build, and I ran three, each exit 0. Each was needed because the code changed after the one before:
1. The first build's index showed the sentinel/hydration mismatch.
2. The second build's browser run showed the restore animating under the smooth-scroll CSS.
3. The third build is the evidence above.

Only the first build fetched from the CRM: 30 article fetches, one ContentAnalytics row each. The other two read the cache.

## Not in this order

A quote or contact card every few notes, and an article rolling into the next, are Joseph's decisions and separate briefs.
