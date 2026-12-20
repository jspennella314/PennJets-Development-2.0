---
wo: WO-4.80
terminal: T4
branch: site/wo-4.80-menu-groups (from site main 8a386c9)
model: claude-opus-5-5
date: 2026-12-19
status: built and pushed; for the lead's audit, then Joseph's look (captures and http://localhost:4177/) before any merge; the Picks' figures and the four pictures' rights are his to see
---

# WO-4.80 report: the menu in groups, Consulting's sections, the Aircraft page, the home cards

All wording is Joseph's, from the order's section of 2026-12-18, used exactly.
The one exception is the home cards' button labels (item 5 below), which reuse
wording already on the site, for him to confirm.

## 1. The menu

The menu has five top-level items: **Home, Charter, Programs ▾, Consulting ▾, About ▾**. The number and the
"Contact Us" button stay where they were.

| Group | Rows |
|---|---|
| Programs | PennShare, Membership, Empty Legs |
| Consulting | **Consulting** (the page, first row: Joseph said yes), Buy (`/consulting#buy`), Sell (`#sell`), Management (`#management`), Aircraft (`/aircraft`) |
| About | About, Market Notes, Contact |

**How the groups behave**
- A group's name only opens it. One group is open at a time.
- A group opens on click or on the keyboard, never on hover alone.
- It closes on an outside click or tap, on choosing a row (navigation), on Tab out, and on Escape.
- `aria-expanded` and `aria-controls` are on each group button.
- Every row is 44 px, on desktop and in the drawer.
- On phones the groups open in place inside the drawer. The drawer scrolls inside the screen when several are open, and closes when a row is chosen.
- A row that points at a section of the page already open (the same path and hash) scrolls to it. Without that, the click would change no address and so do nothing.

**Keyboard walk** (read from the built page at 1280 with Playwright):

```
focus "Consulting" button               -> button, aria-expanded=false
Enter                                   -> opens (aria-expanded=true), focus stays on the button
Tab                                     -> first row "Consulting"
ArrowDown, ArrowDown                    -> Buy, Sell
End / Home                              -> Aircraft / Consulting
ArrowUp (from the first row)            -> wraps to Aircraft
Escape                                  -> closes, focus back on the "Consulting" button
ArrowDown (on the closed button)        -> opens, focus on the first row
Escape, Space                           -> closes; Space opens again
Escape, Tab                             -> closes; next button "About"
ArrowDown, Enter                        -> About's first row, navigates to /about (the group closes)
ArrowUp on a closed button              -> opens on the last row (unit test)
```

Captures:
- `wo480-{1024,1280}-{programs,consulting,about}-open.png`;
- the drawer, closed and with each group open: `wo480-390-drawer.png` and `wo480-390-drawer-{programs,consulting,about}.png`.

## 2. Consulting's sections

Under the heading and Joseph's "Buying or selling…" line there are three sections. Each is a heading and its line, with an id:
- **Buy** (`#buy`, `BUY_LINE`), word for word;
- **Sell** (`#sell`, `SELL_LINE`), word for word. Both are Penny's facts 8 and 9;
- **Management** (`#management`), in Joseph's approved words.

They sit in one row of three from 768 px and stack on phones. The form and "What we advise on" follow.

The fixed header is cleared by the page's existing `scroll-padding-top`. These were read on the built page:

| Jump | 390 | 1024 / 1280 |
|---|---|---|
| Fresh load `/consulting#buy`, `#sell`, `#management` | heading at 101 px, header ends at 64 | heading at 117, header ends at 80 |
| From `/about` through the menu → Management | | 117 / 80 |
| Same page, scrolled to the bottom, Management again | | 117 / 80 |
| Same page → Buy | | 117 / 80 |
| From the drawer → Sell | 101 / 64, drawer closed | |

**For Joseph:** from 768 px the three sections share one row. A jump to Buy, Sell or
Management therefore lands on the same row, with all three headings in view. On phones each jump
lands on its own section. Captures: `wo480-{390,1024,1280}-consulting-{buy,sell,management}.png`.

## 3. /buy and /sell

- **The built stubs:**
  - `dist/buy.html` goes to `https://www.pennjets.com/consulting#buy`;
  - `dist/sell.html` goes to `https://www.pennjets.com/consulting#sell`.

  The script carries the visitor's query string. The visitor's own hash wins when they have one, otherwise `#buy` or `#sell` is used. Both stubs are noindex and have the canonical `/consulting`. A test covers this.
- **In the app:** `/buy?model=Citation XLS` becomes `/consulting?model=Citation%20XLS#buy`. The box reads "Aircraft of interest: Citation XLS", and the Buy heading is clear of the header.

## 4. The aircraft page (`/aircraft`)

- **Layout:**
  - h1 "Aircraft";
  - then **Recent Inquiries** (h2), with its lead line unchanged in its own section, and the four cards as before;
  - then **Penn Jets Picks** (h2), with Joseph's lead line and three cards.

  The inquiry group's "availability and pricing are confirmed at inquiry" stays inside its own section, so it does not sit over the Picks (a test checks this).
- **The Picks cards:** each is built like an inquiry card, without a picture. It has the model, the class, the passengers, the range, Joseph's line, and "Tell us what you're looking for", which opens `/consulting?model=…`. There is one column below 1024 px and a row of three from 1024.
- **Title and description:** "Aircraft | Penn Jets", and "Aircraft Penn Jets has recently been asked about, and aircraft types we recommend. Not listings: tell us what you are looking for." The page stays in the sitemap.
- Captures: `wo480-390-aircraft.png`, `wo480-1280-aircraft.png`.

### The figures, manufacturer's only (read 2026-12-19)

Textron publishes a **maximum** passenger count and a range, but no "typical" figure.
So the Picks cards say **"Up to N passengers"** and **"Range up to N nm"**,
not the inquiry cards' "Typically N seats". That label is mine: confirm or reword.

| Pick | Shown | Manufacturer figure | Source |
|---|---|---|---|
| Citation XLS | Midsize jet; up to 12; range up to 2,100 nm | Textron has **no XLS page now**: cessna.txtav.com/en/citation/xls serves the **Citation Ascend** (its successor). Ascend: "Maximum Passengers 12"; "4 Passenger Range 1,940 nm". XLS Gen2 certification release: "a maximum range of 2,100 nautical miles" | https://cessna.txtav.com/en/citation/xls ; https://media.txtav.com/214089-cessna-citation-xls-gen2-achieves-faa-certification-begins-deliveries/ (May 2022) |
| Citation Sovereign | Midsize jet; up to 12; range up to 3,000 nm | **Out of production; no product page.** Sovereign+ FAA certification release: "a range of 3,000 nautical miles"; a 2014 release: "up to 12 passengers", "3,188 nautical miles", "take-off distance of 3,530 feet" | https://media.txtav.com/194663-cessna-receives-faa-certification-begins-deliveries-of-new-citation-sovereign/ (Dec 2013); https://media.txtav.com/194599-cessna-citation-sovereign-on-track-for-first-brazilian-deliveries-in-september/ (Aug 2014) |
| Citation Latitude | Midsize jet; up to 9; range up to 2,700 nm | "Maximum Occupants 9"; "a range to take you 2,700 nm"; "Height 72 in"; "a wide, flat-floor with a 6-foot stand-up cabin"; takeoff field length 3,580 ft | https://cessna.txtav.com/en/citation/latitude |

**Two cautions for Joseph:**
- The XLS figures come from its successors, the Gen2 and the Ascend, because Textron no longer publishes the XLS itself.
- "Maximum Occupants 9" for the Latitude may count crew. The page does not say.

**Joseph's lines against the figures (wording unchanged):**
- XLS, "A dependable midsize jet for regional trips with a small group. A good first step up from a light jet.": **partly shown.**
  - Textron calls the family "the best-selling midsize business jet family of the 21st century".
  - The range (1,940 to 2,100 nm) fits regional trips.
  - No manufacturer page says "dependable" or "step up".
- Sovereign, "More cabin and more range than most midsize jets": **partly.**
  - The cabin half matches Textron's "the longest and most comfortable cabin in its class".
  - Textron makes no range comparison with other midsize jets. Its 3,000 nm is above Textron's own Latitude (2,700) and XLS Gen2 (2,100).
- Sovereign, "handles shorter runways well for its size": **partly.** Textron says "ability to operate from smaller airfields, with a take-off distance of 3,530 feet" (2014, no conditions stated), with no comparison.
- Latitude, "A flat floor and a stand-up cabin…": **supported** ("a wide, flat-floor with a 6-foot stand-up cabin", 72 in).

### The four existing cards' figures (nothing changed; for the lead to take to Joseph)

| Card | The card says | Manufacturer / TC holder | Source |
|---|---|---|---|
| Falcon 900 | 12 seats, ~4,000 nm | Dassault covers only the **900LX** now: "Room for up to 14 passengers"; "Range: 4,750 nm … (6 pax, 2 crew, NBAA IFR Reserves)"; it puts the 900EX about 250 nm shorter. Nothing published for the original 900 or 900B | https://www.dassaultfalcon.com/app/uploads/2023/01/Falcon-900LX-Backgrounder.pdf (June 2020) |
| Hawker 800XP | 8 seats, ~2,500 nm | Textron publishes **no figure**. The 800XPR releases say only "true transcontinental range" | https://media.txtav.com/195081-hawker-beechcraft-services-announces-faa-certification-of-the-hawker-800xpr/ |
| Hawker 400XP | 7 seats, ~1,500 nm | Textron release: "room for up to nine passengers". It gives no range for the standard 400XP; the 400XPR upgrade claims "in excess of 1800 nautical miles" | https://media.txtav.com/195368-first-hawker-400xp-operating-on-charter-certificate-in-united-kingdom/ (2010); https://media.txtav.com/195321-hawker-beechcraft-services-announces-400xpr-upgrade-package/ (2010) |
| Citation II | 7 seats, ~1,700 nm | **Nothing found** on Textron's sites. The web archive refuses automated reading | |

### The pictures

- The three Picks have no picture. I took no photograph from anyone.
- The four inquiry pictures (`public/images/aircraft/falcon-900.webp`, `hawker-800xp.webp`, `hawker-400xp.webp`, `citation-ii.webp`, 7 to 8 kB each) arrived in one commit:
  - `409cfc2`, 2026-09-20: "Add the five off-market white-tail images as sized WebP. Joseph's PNG originals (0.9 to 1.5 MB each) converted to 800 px wide WebP at quality 82, flattened on white … Originals kept outside the repo."
  - So the repo records them as **Joseph's originals**. Where he got them, and the rights, are not recorded: that is his to answer.

## 5. The home cards

Under **"Charter, share or own, with someone who shows you the numbers."** there are five cards, in his order. Each has a title, one line and one button:

| Card | Line (Joseph's) | Button (reused site wording, for Joseph to confirm) | Goes to |
|---|---|---|---|
| Charter | Best for one trip at a time. | Request a quote (the /charter button) | /charter |
| PennShare | Best for flying often without owning the whole aircraft. | Talk to us about PennShare (the PennShare page's button) | /pennshare |
| Membership | Coming soon | Join the list (the waitlist page's button) | /membership |
| Empty Legs | Coming soon | Join the list | /empty-legs |
| Consulting | Best for buying, selling or managing an aircraft with someone on your side. | Tell us what you're looking for (the aircraft cards' button) | /consulting |

**Layout: no empty space in any row** (read from the built page):
- 390: one column.
- 768: two columns, with Consulting across the last row.
- 1024 and 1280: three cards, then two wider ones (a six-column grid).

No button wraps at any of these widths. Captures: `wo480-{390,768,1024,1280}-home-cards.png`.

**Other changes on the home page:**
- The Part 135 sentence (Penny's fact 4) stays, under the cards.
- Charter's old tile sentence came off with the lone tile: "Tell us the trip, and we'll compare vetted operators and show you the quotes." Penny's fact sheet does not quote it.
- The section keeps the id `paths` that the old `/services` stub lands on.

## 6. The banner as a link

The countdown text links to `/consulting#buy`, and a tap lands on the Buy section, clear of the header. The link ends 44 px before the right edge:
- at 390 the link covers x 0 to 346 and the close button x 346 to 390;
- at 1280 the link covers 0 to 1236 and the close button 1236 to 1280.

So the close button is neither inside the link nor under it. A tap on it closes the banner and stays on `/`. Part C's fix holds: the home link's tap area is y 44 to 92, below the banner (0 to 36), at 390. Captures: `wo480-390-banner.png`, `wo480-1280-banner.png`.

## 7. Footer: added nothing, removed nothing

These links are now redundant or slightly off:
- **"Aircraft" column → "See recent inquiries"** (`/aircraft`): the page is now "Aircraft", with Penn Jets Picks as well. The label still names only one of its two groups.
- **"Valuation Services"** goes to `/consulting`. Valuation is inside Consulting's ownership analysis, and Consulting is also listed in "What We Do".
- The footer's line still says "We help clients buy, sell, and charter…". It is unchanged, and the lead has already flagged it to Joseph.
- Home and Contact are now both in the header too. The footer's "Contact" row is unchanged.

## Lines still a placeholder

**None in the code.** Two things wait on Joseph:
- the Picks' figures and their "up to" labels;
- the home cards' four button labels.

He also owes the rights to the four pictures.

## Checks

On `6c4febb`:
- `npx eslint src` exit 0;
- `npx vitest run`: 38 files, 497 passed;
- `npm run build` exit 0, 44 of 44 routes.

One first build attempt stopped because port 4318 (the prerender's server) was held by **another build's prerender**, not mine; I left it alone. It released after 30 s, and the rebuild passed.

No sideways scroll at 320, 375, 390, 430, 768, 1024 or 1280 on `/`, `/consulting`, `/aircraft` or `/charter`. The measurements are in `WO-4.80-evidence.txt`, and the captures are in the scratchpad folder `m-captures`.

**Running:** only **http://localhost:4177/**, serving this branch (also http://192.168.1.94:4177/ on the laptop's network). I stopped WO-4.78's preview, since WO-4.78 is merged. **A form sent from it is a real lead.**
