---
wo: WO-4.76 part A
terminal: T4
branch: site/wo-4.76a-logo (site main 3a7247f merged in)
model: claude-opus-5-5
date: 2026-12-18
status: ready for the lead's audit: Joseph's 1024 px file in, sharp at ratio 2 and 3, checks green
---

# WO-4.76 part A report: the header logo

## 2026-12-18, the 1024 px file is in (this section answers the stop below)

**The file.** `C:\Users\jspen\Downloads\pennjets-logo-1024.png`, sha256
`a0fb24bfb90fdab905cbf8861dc3eac484e06ca322d049cc1570a9dda53616fd`,
108,165 bytes: the same as the order before copying. It is now
`public/images/pennjets-logo-1024.png`, unchanged; the built
`dist/images/pennjets-logo-1024.png` is byte-identical (`cmp`), since the
build does not rewrite images.

**What the header draws: a 384 px resize of it,** `public/images/pennjets-logo-384.png`
(26,046 bytes, sha256 `42e3b21b…`). This is the same artwork, made by halving 1024 to 512
and then scaling to 384 with high-quality smoothing in Chromium. Nothing was cropped or
recolored. Scaled to 192, its ink sits in x 16.5 to 175.5 and y 64.5 to 133.5.
That is the box the lead measured on both files, so the header's negative margins and
row heights stay right. Why 384: the largest drawn size is 96 css px on
desktop, and 96 x ratio 3 = 288 device px, under 384, so no screen up to
ratio 4 stretches it. The `img` has `width`/`height` 384, a `srcset`
of the 384 and the 1024 files, and `sizes` 96 px on desktop and 80 px on phones. Chromium chose
the 384 file at ratios 1, 2 and 3 on phone and desktop, so the 1024 file is
never fetched on today's screens. The two files are side by side, on white and on dark,
in `wo476a-files-1024-vs-384.png`.

**First load:** the logo goes from 5.2 kB (the 192 file) to 26.0 kB, **+20.8 kB**,
once, then cached. It does not fetch the 108 kB file. Measured on home,
/charter and a Market Note at 390, 1024 and 1280: one logo request, 26,046
bytes.

| Where | Box (css px) | Ratio 2 | Ratio 3 | File drawn |
|---|---|---|---|---|
| Desktop (1.5x) | 96 | 192 device px | 288 device px | 384 px: **sharp** |
| Phone | 80 | 160 device px | 240 device px | 384 px: **sharp** |

Close-ups: `wo476a-1024file-1280-dpr2-logo.png`, `wo476a-1024file-1280-dpr3-logo.png`,
`wo476a-1024file-390-dpr2-logo.png`, `wo476a-1024file-390-dpr3-logo.png`.
Compared with the 192 file at ratio 3 (`wo476a-after-390-dpr3-logo.png`),
the stroke edges are clean where they were soft.

**The slightly see-through ink the lead saw:** I can't see it. The header is
solid white on every page (it has no transparent state over the dark hero
since WO-4.49), so the logo never sits on the hero. To look anyway, I drew it on the
hero's dark navy at ratio 3, in white the way a dark header would
(`wo476a-1024file-1280-dpr3-logo-on-dark.png`, `…-390-dpr3-logo-on-dark.png`),
and drew the raw black files on navy and on white at 1:1. The strokes read
solid and even, with no grain and no background showing through. On white, the
92 to 98 percent ink comes out as near-black. I made no correction, and the file is used as
supplied.

**Header rows unchanged:** 64 px on phones and 80 px on desktop, with the ink inside the row on
every page measured (home, /charter, a Market Note at 390, 1024 and 1280);
no horizontal scroll. Captures: `wo476a-1024file-{390,1024,1280}-{home,charter,note}.png`.
The class list from the first build (`h-20 -my-3 lg:h-24 lg:-my-4`) is
unchanged.

**Other users of the 192 file, left as they are:** the JSON-LD `logo` in
`Home.jsx:42` and `BlogArticle.jsx:243`, and the blog author avatar fallback in
`blogApi.js:386`. The favicon is a separate file and untouched.

**CLAUDE.md:** the logo line now names the 1024 file (Joseph's export) and
the 384 resize the header draws, and says the 192 file is the older small
one still used by the structured data and the avatar.

**Checks on this head:** `npx eslint src` exit 0; `npx vitest run`: 35 files,
468 passed; `npm run build` exit 0, 44 of 44 routes. The measurements are in
`WO-4.76-A-evidence.txt` (the second half). The captures are in the scratchpad folder
`logo-captures2`. The built branch is served at http://localhost:4178/ (a
form sent from it is a real lead).

## Earlier (superseded by the section above): the 192 px file was too small

`public/images/pennjets-logo-192.png` is 192 x 192 px. The new drawn size
times the screen's pixel ratio passes 192 px on ratio-3 screens:

| Where | Box (css px) | Ratio 1 | Ratio 2 | Ratio 3 |
|---|---|---|---|---|
| Desktop, before | 64 | 64 | 128 | 192: sharp |
| **Desktop, after (1.5x)** | 96 | 96 | **192: sharp** | **288: stretched 1.5x** |
| Phone, before | 48 | 48 | 96 | 144 |
| **Phone, after** | 80 | 80 | 160: sharp | **240: stretched 1.25x** |

Every recent iPhone is ratio 3, so on phones any logo larger than today's
64 px box would be stretched; desktops at ratio 3 are rare. The close-up
at ratio 3 (`wo476a-after-390-dpr3-logo.png`, `wo476a-after-1280-dpr3-logo.png`)
is slightly soft at the edges of the strokes; at ratio 2
(`wo476a-after-1280-dpr2-logo.png`) it is sharp.

**Per the order, I stop here: Joseph supplies a larger export.** For
sharpness at ratio 3 the file needs to be at least **288 x 288 px** (the
desktop size, 96 x 3); **576 x 576** (3 x the current file) covers any later
growth. Same drawing, same square framing with the drawing in the middle,
transparent background, so the sizes below stay right. If it keeps the name
`pennjets-logo-192.png` nothing else changes; with a new name, only the
`src` (and `width`/`height`) in `Header.jsx` change. The file was not
redrawn, cropped or recolored; the `brightness(0)` filter is unchanged.

## What is built (`Header.jsx`, one class list)

`h-12 lg:h-16` became `h-20 -my-3 lg:h-24 lg:-my-4`:

- **Desktop: 1.5 times** (64 -> 96 px box; the drawing 53 x 23 -> 80 x 35 px).
- **Phones: 48 -> 80 px box** (the drawing 40 x 17 -> 67 x 29 px), as large
  as sits cleanly in the 64 px row beside the menu button: 241 px of room
  to the button at 390.
- The drawing fills only the middle third of the file's height (rows
  64-132 of 192), so negative margins keep **both header rows their height
  (64 px phones, 80 px desktop)**, measured on every page, with no ink
  outside the row. No wrap, no overlap, no horizontal scroll at 390, 1024
  or 1280; the links sit as before (68 px from the logo's drawing at
  1024, 122 px at 1280).
- One detail: on the home page at 390 the logo's transparent box reaches
  8 px into the banner's bottom edge (no ink there); a tap on that strip
  goes to the logo's home link, not the banner. The banner's close button
  is on the right and unaffected.

## Evidence (`WO-4.76-A-evidence.txt`)

- Header captures before and after: `wo476a-before-390-home.png`,
  `wo476a-after-390-home.png`, `wo476a-before-1024-home.png`,
  `wo476a-after-1024-home.png`, `wo476a-before-1280-home.png`,
  `wo476a-after-1280-home.png`; the same header on `/charter` and a
  Market Note: `wo476a-after-390-charter.png`, `wo476a-after-390-note.png`,
  `wo476a-after-1280-charter.png`, `wo476a-after-1280-note.png`.
- Close-ups: `wo476a-before-1280-dpr2-logo.png`,
  `wo476a-after-1280-dpr2-logo.png`, `wo476a-after-1280-dpr3-logo.png`,
  `wo476a-before-390-dpr3-logo.png`, `wo476a-after-390-dpr3-logo.png`.
- `npx eslint .` exit 0; `npx vitest run` 35 files, 451 passed; build exit
  0, 44 of 44 routes.
