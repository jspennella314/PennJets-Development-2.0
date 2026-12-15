---
wo: WO-4.65
terminal: T4
model: claude-opus-5-5
tested_against: "site/wo-4.65-policy-opt-out 4adc709 (the order) + 7d649c0 (cache) on origin/main e8b4b53 (PR #26's merge); touched tests: npx vitest run on privacyNewsletter, privacyLeadAds and policyHosts (3 files, 12 passed); eslint exit 0; npm run build exit 0 (vite build + postbuild + prerender, 44 of 44 routes); no full suite (T3 is the other builder); captures by Playwright: after = the built dist served by vite preview on :4174 with every non-local request aborted, before = the live https://www.pennjets.com/privacy-policy read 2026-12-15 with Google's tag blocked"
status: wording APPROVED by Joseph 2026-12-15 with one change (below); branch ready for his PR; WO-3.70 live since 2026-12-11, so nothing holds the merge
---

# WO-4.65 report: the privacy policy describes the newsletter opt-out as it works after WO-3.70

## Approval (2026-12-15)

Joseph approved the wording with one change and one decision:

1. **The rights line** now reads "…the unsubscribe link in any message **lets you remove yourself from all of our mailing lists in one step**, without writing to anyone." It replaces "removes you from all of our mailing lists immediately, without writing to anyone".
2. **Kept:** "ask us to delete it and we will remove the record entirely."
3. **Kept:** "never sent a campaign again". **The section title is left as it is.**

WO-3.70 has been live since 11 December, so the merge waits on nothing.

The approved text, as committed, is the proposed text below with change 1 applied. The rights line as it now ships:

> If you subscribed to the newsletter, the unsubscribe link in any message lets you remove yourself from all of our mailing lists in one step, without writing to anyone. Your address stays on record, marked as unsubscribed; ask us to delete it and we will remove the record entirely.

The approval commit is the one after `04689c8`. It holds the copy change, the pinning test, the regenerated draft, and the approval note in both files' comments. The cache refresh is in its own commit: the CRM now has 30 notes. The rebuild was the one build for that commit:

```
touched tests: Test Files 3 passed (3), Tests 12 passed (12), exit 0
eslint exit 0
npm run build exit 0
[postbuild] article bodies: 29 from cache, 1 fetched (each fetch writes one ContentAnalytics row; reuse writes none)
[prerender] 45 of 45 routes rendered in 69.2s, 281,682 characters of body text added
[prerender] 45 Google Ads tag request(s) blocked; none reached Google.
```

`dist/privacy-policy.html` contains the approved rights line once, and the old phrase and "Weekly Newsletter" zero times. `wo-4.65-rights-after-390.png` and `-1280.png` were re-taken from this build: the DOM text matched, with 0 overflow and 0 page errors. The other captures are unaffected.

## As first proposed: the sentences, before and after

**Every sentence below is a proposal.** It carries only the four facts in the order, with no claim of T4's own. Joseph approves or rewrites the text, and the PR merges only after that and once WO-3.70 is live.

### "When you subscribe to the newsletter" (`#newsletter`)

| | Before (live today) | Proposed |
|---|---|---|
| ¶1 | Your email address is stored as a contact and added to our **Weekly Newsletter** list. | Your email address is stored as a contact and added to our **Monthly Market Notes** list. |
| ¶2 | Newsletter emails include an unsubscribe link, and they carry a tracking pixel that records whether the message was opened and whether a link in it was clicked. This is the one place we measure something against an individual rather than a session. Unsubscribing stops both the messages and the measurement. | *Unchanged.* |
| ¶3 | *(none)* | The unsubscribe link removes you from all of our mailing lists, not only this one. We keep your address marked as unsubscribed, so that it is never sent a campaign again. If you subscribe again yourself, the mark is cleared. |

### "Asking for a copy, or asking us to delete it" (`#rights`)

| | Before (live today) | Proposed |
|---|---|---|
| ¶1 | Write to joe@pennjets.com and tell us what you want. … or delete it. … | *Unchanged.* |
| ¶2 | If you subscribed to the newsletter, the unsubscribe link in any message removes you immediately without writing to anyone. | If you subscribed to the newsletter, the unsubscribe link in any message removes you from all of our mailing lists immediately, without writing to anyone. Your address stays on record, marked as unsubscribed; ask us to delete it and we will remove the record entirely. |

### The page header

| Before | Proposed |
|---|---|
| Penn Jets LLC. Last updated 29 November 2026. | Penn Jets LLC. Last updated 15 December 2026. |

The date is the commit's date, as WO-4.61 did it. If the merge falls on another day, Joseph names the date he wants and it is a one-line change.

### Two points for Joseph to decide

1. **"Never sent a campaign again".** These are the order's words ("never mailed a campaign again"). They promise that no *campaign* goes out, and say nothing about a one-to-one reply to a lead's enquiry. If Joseph wants "never emailed again" instead, the CRM must also behave that way, so that one goes to the lead.
2. **The section title still says "newsletter"**, as do ¶2 and the rights line. The order only renames the list. Retitling the section ("When you subscribe to Monthly Market Notes") would be new copy, so I left it for Joseph.

## Where it is

| Commit | What |
|---|---|
| `4adc709` | **The order**: `src/content/privacyPolicy.js`, the regenerated draft `docs/drafts/t4/privacy-policy.md`, one new test file |
| `7d649c0` | The cache refresh the build made (29 fetches: the bodies were older than 7 days), in its own commit |
| This commit | The report and ten captures |

Branch `site/wo-4.65-policy-opt-out`, cut from `main` at `e8b4b53`.

## The diff (`src/content/privacyPolicy.js`)

```diff
@@ the date block
+// WO-4.65, 2026-12-15: the newsletter's opt-out as it works after WO-3.70 (the
+// list's name, one link removes you from every list, the kept unsubscribed
+// mark). PROPOSED: Joseph approves these sentences before the PR merges.
-export const LAST_UPDATED = '29 November 2026';
+export const LAST_UPDATED = '15 December 2026';
@@ id: 'newsletter'
-      'Your email address is stored as a contact and added to our Weekly Newsletter list.',
+      'Your email address is stored as a contact and added to our Monthly Market Notes list.',
       'Newsletter emails include an unsubscribe link, … Unsubscribing stops both the messages and the measurement.',
+      'The unsubscribe link removes you from all of our mailing lists, not only this one. We keep your address marked as unsubscribed, so that it is never sent a campaign again. If you subscribe again yourself, the mark is cleared.',
@@ id: 'rights'
-      'If you subscribed to the newsletter, the unsubscribe link in any message removes you immediately without writing to anyone.',
+      'If you subscribed to the newsletter, the unsubscribe link in any message removes you from all of our mailing lists immediately, without writing to anyone. Your address stays on record, marked as unsubscribed; ask us to delete it and we will remove the record entirely.',
```

`PrivacyPolicy.jsx` is not touched: it renders from the content module, and its diff is empty. The order names that file, but the sentences live in `src/content/privacyPolicy.js` (WO-4.10). No other section changed. The cookie policy is out of scope and was not touched. Its line "unsubscribing ends it" is still true. After the commit, `node scripts/legal-drafts.mjs` was run again and `git status --porcelain -- docs/drafts` returned 0 lines, so the committed draft is what the copy file generates. `cookie-policy.md` is unchanged.

## Tests

`src/content/privacyNewsletter.test.js` is new and has 5 tests. They check:
- the list name, with "Weekly Newsletter" appearing nowhere in the policy;
- ¶2's measurement sentence, word for word unchanged;
- the new ¶3, word for word;
- the rights section, where the delete route remains and the new line matches word for word;
- the date.

```
npx vitest run src/content/privacyNewsletter.test.js src/content/privacyLeadAds.test.js src/content/policyHosts.test.js
 Test Files  3 passed (3)
      Tests  12 passed (12)
```

No full suite was run, because T3 is the other builder (the README, 2026-12-11 night).

## Lint and build

```
npx eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0
lint exit=0

npm run build
✓ built in 7.62s
[postbuild] wrote data/market-notes.json: 29 note(s), 35,600 bytes
[postbuild] article bodies: 0 from cache, 29 fetched (each fetch writes one ContentAnalytics row; reuse writes none)
[postbuild] wrote 44 HTML files (29 Market Notes) and sitemap.xml with 43 URLs
[prerender] 44 of 44 routes rendered in 88.8s, 272,833 characters of body text added
[prerender] 29 view beacon(s) intercepted; none reached the CRM.
[prerender] 44 Google Ads tag request(s) blocked; none reached Google.
build exit=0
```

The 44 `Failed to load resource: net::ERR_FAILED` lines that prerender prints under "console errors during render" are those 44 blocked Google Ads requests, one per route. They are not build errors.

The prerendered `dist/privacy-policy.html` contains `Last updated <!-- -->15 December 2026`, `Monthly Market Notes list` and both "marked as unsubscribed" sentences. It does not contain "Weekly Newsletter".

## Captures

**The "after" captures are of the built branch served locally, not a deployed preview.** This site has no preview environment: GitHub Pages deploys only from `main`, so a pushed branch deploys nothing. Joseph chose the built dist as the evidence for this session. The "before" captures are of the live site. A capture of the live page after the merge would close the loop.

| | 390 | 1280 |
|---|---|---|
| Header, after | `wo-4.65-header-after-390.png` | `wo-4.65-header-after-1280.png` |
| `#newsletter`, before (live) | `wo-4.65-newsletter-before-live-390.png` | `wo-4.65-newsletter-before-live-1280.png` |
| `#newsletter`, after | `wo-4.65-newsletter-after-390.png` | `wo-4.65-newsletter-after-1280.png` |
| `#rights`, before (live) | `wo-4.65-rights-before-live-390.png` | `wo-4.65-rights-before-live-1280.png` |
| `#rights`, after | `wo-4.65-rights-after-390.png` | `wo-4.65-rights-after-1280.png` |

At both widths the DOM text matched the tables above. `scrollWidth - innerWidth` was 0, with no page errors.

## Untouched

The lead payload, webhook IDs, the view beacon, analytics, `/charter` and the PennForce repo are all untouched. I read the PennForce repo read-only, limited to `docs/orders/t4/` (README, WO-4.63, WO-4.64 and WO-4.65), with Joseph's permission for this session. I made no writes there and ran no git commands there. The 22 untracked files under `public/images/Gallery/` are neither committed nor deleted (that is WO-4.63's business).

## Next

WO-4.63, then WO-4.64, per the README (2026-12-11, night).
