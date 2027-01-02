# WO-4.87 report: live flights on /empty-legs

Branch `site/wo-4.87-empty-legs-feed`, 2027-01-01. Number taken as the next free one. Not merged.

## What it does
- The build asks Aviapages for empty legs leaving 22 airports in four areas (New Jersey/New York, South Florida, Dallas, Los Angeles) and writes `/data/empty-legs.json`. Runs at 06:00 and 18:00 UTC and on each deploy; a file under 10 hours old is used again. At most three requests a run.
- After the existing contact form, `/empty-legs` lists the flights with an area filter. "Request this flight" sends a second lead: same payload keys, the flight in `message`.
- `?area=new-jersey|florida|texas|california` opens on one area; utm values are kept.
- No price, operator, tail number or comment is in the public file.

## Switch
Repository secret `AVIAPAGES_TOKEN`. Unset, or with no flights, or if Aviapages fails for 48 hours: the page is as WO-4.86 left it. `SHOW_FRAMES` and the SkyAccess frames are unchanged.

## For Joseph before merging
- The draft words in `src/content/emptyLegs.js`: `LEGS_DISCLOSURE_LINE` and `LEGS`.
- Aviapages' written permission to show its flights publicly.
- Privacy policy: the Empty Legs sentence does not yet say a request also holds the flight chosen. Not changed here.

## Checked
- `npm run lint` exit 0; `npx vitest run` 47 files, 594 tests passed.
- `npm run build` exit 0 without a token, 44 of 44 routes (Market Notes from the cache: no CRM access here).
- Built again with sample flights, served locally at 390 and 1280: form, list, filter and request, sends stubbed, no sideways scroll, nothing in browser storage. A test token set during `vite build` appears in no built file.

## Not checked
- The real API: no token was available. The record shape is from Aviapages' documentation.
- How PennForce treats two leads from one person.
- The deployed page.
