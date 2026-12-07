---
wo: WO-4.62
terminal: T4
model: claude-fable-5-2
tested_against: "site/wo-4.62-ai-illustration-label 3105a84 (the order) + 7fe5a42 (cache) on origin/main 60d79c1 (PR #25's merge); Node 22.19.0; npx vitest run on the touched directories, src/components/pages/Blog and src/components/pages/Home (11 files, 108 passed, exit 0), not the full suite (T1 is the other builder); npm run lint exit 0; npm run build exit 0, once, alone (43 of 43 routes; 28 bodies fetched because the cache was over seven days old); the label read and captured from a second build of a scratch copy of the tree (git archive of 7fe5a42 in the session scratchpad) whose two caches gave the newest note the order's attribution object, with postbuild pointed at an unreachable address so that build made no CRM call; Playwright against that scratch dist on 127.0.0.1, the CRM and Google aborted, the image store let through for pictures"
status: built and pushed on site/wo-4.62-ai-illustration-label; one PR for Joseph to merge; no deployed preview exists for a branch, so the captures are of a scratch build served locally (see "Not done")
---

# WO-4.62 report: an AI illustration's label is named in `imageCredit.jsx`, and every credit shape is pinned

## Where it is

| Commit | What |
|---|---|
| `3105a84` | **The order**: `imageCredit.jsx` and its new test file |
| `7fe5a42` | The cache refresh the build made, in its own commit (real CRM data only) |
| This commit | The report and four captures |

Branch `site/wo-4.62-ai-illustration-label`, cut from `main` at `60d79c1`. WO-4.61, WO-4.59 and WO-4.60 are merged (PRs #23, #24, #25), so this branch stands alone.

## 1. The value is named

`src/components/pages/Blog/imageCredit.jsx`, the whole code change:

```diff
+export const AI_GENERATED = 'AI_GENERATED';
+
 export function imageCreditContent(attribution) {
   if (!attribution) return null;
-  const { credit, sourceUrl, licenseLabel, licenseUrl, modified, line } = attribution;
+  const { credit, sourceUrl, license, licenseLabel, licenseUrl, modified, line } = attribution;
+  if (license === AI_GENERATED) return line || null;
   if (!credit) return line || null;
```

- An attribution whose `license` is `AI_GENERATED` returns its `line` as text before `credit` is looked at, so it cannot reach the "Photo:" branch.
- The test is on `license` (stored, permanent), not on `licenseLabel`.
- The comment at the top no longer says an empty credit "is not a shape the CRM produces". It now says it is one (public domain by source alone, WO-1.34; an AI illustration) and describes the named branch.
- `BlogArticle.jsx` and `LatestNote.jsx` are untouched. No style changed.

## 2. Tests

`src/components/pages/Blog/imageCredit.test.jsx`, new, **20 tests**. The file had none of its own before; the lead read right. Output is pinned as static markup, so a change to any word, link or full stop fails.

| Group | Tests | What is held |
|---|---|---|
| An AI illustration | 7 | The order's object renders exactly `Illustration (AI-generated).`, no `<a`, no `Photo:`; the changed-credit line renders whole; a stray `credit` still renders `line`; a stray credit with a source URL and a licence URL still renders `line`; the decision follows `license`, not `licenseLabel`; no `line` renders nothing rather than "Photo:" |
| Every other credit, unchanged | 8 | `null` and `undefined`; Creative Commons modified, not modified, and with no source URL; licensed stock; public domain with a credit; public domain by source alone; an empty credit with no line |
| The home card (`LatestNoteCard`) | 5 | The same line in `p.image-credit`, outside the card's link, with the same classes a photo credit gets; a CC credit on the card equals the article's; no attribution, no element; no image, no label |

**Four of the 20 fail on main's `imageCredit.jsx`** (run with the file stashed, then restored): the constant, the two stray-credit tests (main prints `Photo: Some Model.`), and the no-line test. The other 16 pass on main, which is the proof that no existing output changed.

Where the fixtures come from:

- The Creative Commons and public-domain-with-credit objects are copied from `scripts/crm-articles.cache.json`.
- **The licensed-stock object is made up to the shape the file's comment describes** (a credit, no licence URL). No note in the cache has one, and its `license` and `licenseLabel` values are stand-ins the code does not read. If the CRM's stock shape differs, say so and I will replace it.
- The public-domain-by-source object is also composed (empty credit, a `line`); no cached note has that shape today.

```
 Test Files  11 passed (11)
      Tests  108 passed (108)
```

`npm run lint`: exit 0, no output. `npm run build`: exit 0.

```
[postbuild] article bodies: 0 from cache, 28 fetched (each fetch writes one ContentAnalytics row; reuse writes none)
[postbuild] wrote 43 HTML files (28 Market Notes) and sitemap.xml with 42 URLs
[prerender] 43 of 43 routes rendered in 70.2s, 263,278 characters of body text added
[prerender] 28 view beacon(s) intercepted; none reached the CRM.
[prerender] 28 article fetch(es) answered from cache; none reached the CRM, so none wrote a ContentAnalytics row.
[prerender] 41 page(s) carry their data for hydration (521,466 bytes in all); left on createRoot: /charter, /gallery.
```

The 28 fetches are what a build makes when every cached body is past seven days (the cache was last refreshed on 29 November). The lead's integration note records the same 28 for the audit build earlier today.

## 3. Visible: the label in the credit position

No real note carries the licence yet (0 occurrences of `AI_GENERATED` in either refreshed cache), so the order's scratch method was used.

**How the scratch build was made.** `git archive` of `7fe5a42` into the session scratchpad; the newest note there (`bombardier-challenger-350-for-sale-2026-market-study`) had its `imageAttribution` replaced by the order's object in both scratch caches; `vite build`, then `postbuild` with `VITE_CRM_API_URL` set to an unreachable local address, then `prerender`.

```
[postbuild] CRM UNREACHABLE (fetch failed).
[postbuild] Falling back to 28 cached post(s) from scripts/crm-posts.cache.json.
[postbuild] article bodies: 0 from cache, 0 fetched
[prerender] 43 of 43 routes rendered in 58.0s
```

That build made no CRM call. The repository's caches were not touched: `git status` was clean before and after, and the committed caches hold no `AI_GENERATED`.

**The picture in the captures is a real photograph** (Cory W. Watts, CC BY-SA 2.0), relabelled only inside the scratch build to show where the label sits. It is not an AI illustration and is not labelled as one anywhere on the site.

**The prerendered HTML:**

```
dist/blog/bombardier-challenger-350-for-sale-2026-market-study.html
<p class="image-credit mt-2 text-xs text-gray-500">Illustration (AI-generated).</p>

dist/index.html
<p class="image-credit px-3 pb-2 text-[11px] text-gray-500 md:px-4 md:pb-3 md:text-xs">Illustration (AI-generated).</p>
```

**In the browser, after hydration**, beside a Creative Commons credit on another note in the same build:

| | Text | Links | Size | Colour | On |
|---|---|---|---|---|---|
| Article, 390 | `Illustration (AI-generated).` | 0 | 12 px | `rgb(107, 114, 128)` | white |
| Article, 1280 | `Illustration (AI-generated).` | 0 | 12 px | `rgb(107, 114, 128)` | white |
| A photo credit, 390 and 1280 | `Photo: Thomas Nugent, CC BY-SA 2.0.` | 2 | 12 px | `rgb(107, 114, 128)` | white |
| Home card, 390 | `Illustration (AI-generated).` | 0 | 11 px | `rgb(107, 114, 128)` | white |
| Home card, 1280 | `Illustration (AI-generated).` | 0 | 12 px | `rgb(107, 114, 128)` | white |

- Same element, size and colour as a credit, at both widths. No horizontal overflow (0 px) on either page.
- **Readable at 390.** The grey on white is about 4.8 to 1. The home card's line is 11 px at 390, as every credit there has been since WO-4.37; nothing was restyled.
- The home card's title was `Bombardier Challenger 350 for Sale: 2026 Market Study`, so the card and the article show the same note and the same line.

Captures, in this folder:

| | 390 | 1280 |
|---|---|---|
| Article | `wo-4.62-article-390.png` | `wo-4.62-article-1280.png` |
| Home card | `wo-4.62-home-card-390.png` | `wo-4.62-home-card-1280.png` |

## 4. Nothing else reads the licence

`git grep -i "license\|licence\|attribution\|credit"` over `src` and `scripts` (caches, tests and policy copy excluded). Everything that touches a note's image, and what it does with this object:

| Code | Reads | With the AI object |
|---|---|---|
| `imageCredit.jsx` | `license`, `credit`, `line`, the URLs | Prints `line` (this order) |
| `BlogArticle.jsx:190`, `:334` | The result of `imageCreditContent` | The label under the image |
| `Home/LatestNote.jsx:32` | The same, only when the card has a picture | The label under the card |
| `services/blogApi.js:395` | Copies `imageAttribution` through, `?? null` | Passed on whole; no field is read |
| `postbuild.mjs:136` (`INDEX_FIELDS`) | Copies `imageAttribution` into `data/market-notes.json` | Carried whole; no field is read |
| `postbuild.mjs:228` (`fingerprint`) | The four raw fields, `imageCredit`, `imageSourceUrl`, `imageLicense`, `imageModified`, only to notice an edit | A change of licence refetches that note's body at the next build. A null or empty value is fine |
| Index cards (`BlogList.jsx`), related cards (`BlogArticle.jsx:501`) | `noteThumbnail(post)`: the picture only | No credit is printed there today, for any licence, so no label either |
| Social preview (`siteMeta.js:150`, `postbuild.mjs`) | `featuredImageSocial` or `featuredImage` | `og:image` is the picture's URL; no credit, no licence |
| Article `ld+json` (`postbuild.mjs:302`) | `headline`, `description`, `image`, `datePublished`, `author`, `publisher` | `image` is a URL string. No `creditText`, `license` or `copyrightNotice` is written for any note |
| Hydration data (`<script id="__pj">`) | The recorded note and list, whole | Holds the object; the page renders from it through `imageCreditContent` |

Checked in the scratch dist: outside the data script, "Illustration (AI-generated)" appears once in the article's HTML and once in the home page's, and nowhere in `blog.html`; "Photo:" appears in none of the three; one `ld+json` block on the article, none carrying a credit.

Nothing assumes a credit or a licence URL exists.

## For the lead

1. **The index and related cards show an AI illustration with no label**, as they show a photograph with no credit. The order asks for the label "where the credit sits", and no credit sits there, so nothing was added. Say if Joseph's brief means every place the picture appears.
2. **The Article `ld+json` says nothing about how the image was made.** Not in the order, and not added.
3. **The label needs a picture the site will show.** The home card prints a credit only when the image passes the allow-list (`safeImage`). An AI illustration uploaded through the CRM is on the blob store and passes.
4. **The stock fixture is a stand-in** (section 2).

## Not done

- **No capture of a deployed preview.** The site deploys to GitHub Pages from `main` only; a branch deploys nothing. The live reading is the lead's, on the first real note with this licence ("After the merge" in the order).
- **No full suite**: the order says the touched tests while T1 builds.
- **No PR opened by me** (`gh` is not installed): `https://github.com/jspennella314/PennJets-Development-2.0/pull/new/site/wo-4.62-ai-illustration-label`.

## Only this repository touched

- In the CRM repo I read `docs/orders/t4/WO-4.62.md` and, in `docs/integration/PENNJETS-SITE.md`, the image-credit section. Nothing was written or run there.
- The scratch copy, its build and the capture script are in the session scratchpad, not in this repository.
- There are now 22 untracked files in `public/images/Gallery/` (20 at the WO-4.61 report). They were there when the session started, they are in no commit, and I did not open, move or delete them.
- Two node processes that were not mine were running before the build; I did not look into them or stop them.
