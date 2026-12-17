---
wo: WO-4.73
terminal: T4
branch: site/wo-4.73-charter-iphone (from site main 36009e8)
commit: 8a8b5fd
tested_against: "8a8b5fd: npx eslint . exit 0; npx vitest run src/components/pages/Charter 2 files, 41 passed; npm run build exit 0, 44 of 44 routes (two earlier attempts timed out on two Market Notes each while the machine was short of memory; nothing in this change touches them). Playwright WebKit 26.6 on Windows with the iPhone 13 profile at 320, 375, 390, 430; Chromium and WebKit at 640, 768, 1024, 1280 against main's build"
model: claude-opus-5-5
date: 2026-12-17
status: built and pushed; the iPhone itself is the one check this machine cannot make (below); a copy for it is served on the network
---

# WO-4.73 report: /charter on a phone

## Read first: what this machine can and cannot show

Playwright's WebKit on Windows **has no native date control**: it
treats `input[type=date]` as a text field (`input.type` reads `text`).
So neither the iOS intrinsic width that pushed Return off the card nor
the "Dec 16, 2026" in an empty field can be reproduced here, before or
after. The WebKit captures show the layout (widths, rows, gaps, the
aircraft options) honestly; they do not show iOS's date control. **The
real check is Joseph's iPhone** on the copy below.

Phone copy of this branch: **http://10.101.7.241:4175/charter** (this
computer's address changed since yesterday). A request sent from it is a
real lead: only Joseph sends one.

## What changed (`8a8b5fd`)

| Item | Change |
|---|---|
| Date fields overflow | The label and input may shrink (`min-w-0`); the input's WebKit appearance is reset (`.pj-date` in `index.css`: `appearance: none`, `display: block`, `min-width: 0`, text left). **And** the two fields stack under 400 px, side by side from 400 (the order's third option), because the width fix cannot be proved on iOS from here. Text stays 16 px (no zoom on focus); height 46 px, as the other fields. |
| Empty date reads as chosen | **Empty, and it reads empty.** While a date field has no value and is not focused, its text is transparent (`data-empty`), so whatever iOS draws in an empty field (today's date) cannot be read as chosen. Focus shows the picker as usual; a chosen date shows normally. Why not start with a real value: a date the visitor did not pick would be sent in the lead. No new copy. |
| Light carries the selected border | WebKit at load: **Midsize is checked** at every width (`midsize*` in the log). Not a defect in the code; Joseph most likely tapped Light. |
| Aircraft options squeezed | Under 640 px: Light and Midsize side by side, Large on its own slimmer row beneath (**option b**, built). Every label on one line, each description on two at most (320: Large's label was 4 lines, now 1). From 640 px up: identical to main (below). |

**Option (a)**, the three stacked full-width, is in the captures as a
preview made in the page (classes swapped, not built):
`wo473-option-a-390-load.png`. It pushes the dates and the button about
160 px further down the first screen. **Joseph's to choose**; switching is
two class names.

## Evidence (`WO-4.73-evidence.txt`)

WebKit, iPhone 13 profile; at load, round trip with dates, one way:

| Width | Before (main): dates | After: dates | After: aircraft options | h-scroll |
|---|---|---|---|---|
| 320 | side by side, 122 px each | stacked, 256 px | Light, Midsize 124 px each, 78 tall; Large 256 x 38 | none |
| 375 | side by side, 150 px | stacked, 311 px | 152 px each; Large 311 x 38 | none |
| 390 | side by side, 157 px | stacked, 326 px | 159 px each; Large 326 x 38 | none |
| 430 | side by side, 177 px | side by side, 177 px, 12 px gap | 179 px each, 62 tall; Large 366 x 38 | none |

Every date field is inside the card at every width and state; one way
shows a single full-width field. From 640, 768, 1024 and 1280 the
aircraft options, the date fields and the button have **identical
boxes** on main and on the branch, in Chromium and in WebKit.

Captures: `wo473-before-320-load.png`, `wo473-before-390-load.png`,
`wo473-after-320-load.png`, `wo473-after-390-load.png`,
`wo473-after-430-load.png`, `wo473-after-390-round-trip.png`,
`wo473-after-390-one-way.png`, `wo473-option-a-390-load.png`.

## Checks

- `npx eslint .` exit 0.
- `npx vitest run src/components/pages/Charter`: 2 files, 41 passed
  (two new: the date fields' empty mark, shrink and stacking classes;
  the aircraft options' layout, Midsize checked at load).
- `npm run build`: exit 0, 44 of 44 routes. JS 385.78 kB (gzip 117.93),
  CSS 45.96 kB.
- No change to the payload, `charterTrip.js`, the conversion, the
  webhook, Penny.

## Scope

Only `Charter.jsx` (two class lists, two `data-empty` attributes, the
aircraft options' class list), `index.css` (the `.pj-date` rules) and
the Charter test.
