---
wo: WO-4.76 part A
terminal: T4
branch: site/wo-4.76a-logo (from site main 3791165)
model: claude-opus-5-5
date: 2026-12-18
status: STOP AND REPORT: built, but the 192 px file is stretched at device pixel ratio 3 at the new sizes; Joseph supplies a larger export, then this merges with one changed file path or none
---

# WO-4.76 part A report: the header logo

## Read first: the file is too small for the new size on ratio-3 screens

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
