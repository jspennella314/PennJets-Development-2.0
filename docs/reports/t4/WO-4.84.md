---
wo: WO-4.84
terminal: T4
branch: site/wo-4.84-phone-email (cut from site/wo-4.77-enter-outside48 at 7423726, the lead's word of 2026-12-22, so it stacks on WO-4.77, WO-4.83 and WO-4.85 without conflict; not from main)
model: claude-opus-5-5
tested_against: "the built branch at da1d955, served with vite preview on http://localhost:4177/ (stopped afterwards), headless Chromium via Playwright at 390 and 1280; every request off localhost aborted, the webhook POST stubbed (nothing sent); the 'before' body from the WO-4.77 build at f4cc026; 2026-12-22"
date: 2026-12-22
status: built and pushed; for the lead's gate
---

# WO-4.84 report: the charter form asks for a country code, and catches email typos

## The helper: `src/services/contactChecks.js`

Pure functions, no service, no dependency, with their own tests in `contactChecks.test.js`.
Only /charter uses them.

- **`checkPhone(text)`** accepts:
  - a US number: 10 digits, or 11 starting with 1, in any punctuation, with or without an
    extension ("ext 12", "ext. 12", "x12", "#12");
  - an international number that starts with `+`, `00` or `011` and has 8 to 15 digits after the
    prefix.

  Anything else returns Joseph's line, used exactly: **"Please add your country code, for example
  +351 for Portugal."**

  **Judged by the digits** (the lead's change, 2026-12-22). My first version checked an allowed-
  character list, which refused reachable numbers. Now:
  1. the text is normalized (NFKC), so a full-width plus or digit becomes the plain one;
  2. a trailing extension comes off, with or without a comma or semicolon before it;
  3. a `+` before the first digit is the prefix;
  4. everything else that is not a digit is ignored: brackets, Unicode hyphens, en dashes, the
     invisible direction marks iPhone Contacts can add, a word like "cell";
  5. the length rules decide.

  912345678 and numbers with too few or too many digits are still refused.
  - The order's limit stands: a foreign number of exactly ten digits with no prefix passes as a
    US number. A test holds it.
- **`suggestEmail(address)`** returns the corrected whole address for a misspelling on a short,
  explicit list in the repository, or null. The list covers gmail, hotmail, yahoo, outlook,
  icloud and aol, with letter typos and `.con`/`.co`/`.cm` endings.
  - The name before the `@` is kept as typed.
  - A real domain close to a big one is not on the list and gets nothing: ymail.com, mail.com,
    gmx.com, gmx.net, hotmail.co.uk, yahoo.co.jp, or a company's own domain.
  - `emailSuggestionLine` builds Joseph's line: **"Did you mean name@gmail.com?"**, with the
    corrected address in place.

## On /charter, step 2

- **Phone:** "Send my request" with a refused phone sends nothing and fires no conversion.
  - The line shows under the field as `role="alert"`, and the field gets `aria-invalid` and
    `aria-describedby`.
  - Focus goes to the field.
  - Typing a valid number clears the line.
  - A number that passes is sent **as typed**.
  - The phone check runs after WO-4.85's size check.
- **Email:** once the field is left, a misspelling shows the suggestion under it, as a button in
  an `aria-live="polite"` line.
  - One tap takes it.
  - It never blocks and never changes the address by itself: a request sent with "gymail.com"
    goes as typed.
- **The payload does not change:** same fields, same format.

## The tables (made-up digits and names; never a visitor's own)

Phones, as held by `contactChecks.test.js`:

| Accepted | Refused |
|---|---|
| 2015550100 · 201-555-0100 · (201) 555-0100 · 201.555.0100 · 1 201 555 0100 · +1 201 555 0100 · 201-555-0100 ext. 12 · (201) 555-0100 x12 · +351 912 345 678 · 00351 912 345 678 · 011 351 912 345 678 · +44 20 7946 0000 · +33 1 23 45 67 89 · +86 138 0013 8000 · **added 2026-12-22:** (+351) 912 345 678 · (201) 555-0100 wrapped in U+202A/U+202C · 201‑555‑0100 with U+2011 hyphens · 201–555–0100 with en dashes · 201-555-0100, ext 12 · 201-555-0100 cell · ＋351 912 345 678 (full-width plus) · ２０１ 555 0100 (full-width digits) | **912345678** (the real case: nine digits, no +351) · 555-0100 · 201555010 · 22015550100 · +351 1234 · +1234567890123456 · 00 1234567 · call me · 201-555-01OO (seven digits) · (empty) · **added 2026-12-22:** 912 345 678 cell · 912345678 wrapped in U+202A/U+202C · (+351) 912 · 201-555-0100-0100-0100 |

Known limit: 6123456789 (ten digits, no prefix) passes as a US number.

Emails:

| Suggestion shown | No suggestion |
|---|---|
| **ana@gymail.com → ana@gmail.com** (the real case) · ana@gmial.com → ana@gmail.com · ana@gmail.con → ana@gmail.com · Ana.Silva@GMAIL.CO → Ana.Silva@gmail.com · ana@hotmial.com → ana@hotmail.com · ana@yaho.com → ana@yahoo.com · ana@outlok.com → ana@outlook.com · ana@icloud.con → ana@icloud.com | ana@gmail.com · ana@ymail.com · ana@mail.com · ana@gmx.com · ana@gmx.net · ana@pennjets.com · ana@hotmail.co.uk · ana@yahoo.co.jp · ana@company.co · ana · ana@ · @gmail.com · (empty) |

## Evidence (WO-4.84-evidence.txt; captures in `C:\Users\jspen\AppData\Local\Temp\claude\s\049440712901\scratchpad\contact-captures\`)

- **US number, body before and after:** TEB to Palm Beach, Midsize, phone "(201) 555-0100", send
  blocked. Captured on the WO-4.77 build (f4cc026) and on this one, the two bodies are
  **byte-identical** (`cmp`).
- **Refused phone, at 390 and 1280:** "912345678" with "Send my request" shows the line, puts
  focus on the phone field, sends no request and fires no conversion.
- **What a screen reader gets:** the accessibility tree after the refusal reads
  `textbox "Phone *" [invalid]` followed by `alert: Please add your country code, for example
  +351 for Portugal.` The alert role makes a screen reader announce it as it appears.
- **Fixed phone:** typing "+351 912 345 678" clears the line, and the request goes with that
  phone as typed and one conversion.
- **Email:** "ana@gymail.com", field left: "Did you mean ana@gmail.com?" shows and the field
  still holds "ana@gymail.com". The tap makes it "ana@gmail.com".
- **Captures:** `wo484-390-refused-and-suggestion.png`, `wo484-1280-refused-and-suggestion.png`,
  `wo484-390-fixed.png`, `wo484-1280-fixed.png`.
- **Page tests** (`Charter.test.jsx`, "WO-4.84"):
  - the refusal (line, alert, invalid, focus, no request, no conversion), then fixing it and
    sending as typed;
  - a US number sent as typed;
  - the gymail suggestion, shown only once the field is left and never blocking;
  - the tap taking it;
  - ymail getting nothing.

## Checks

- `npm run lint`: exit 0.
- `npx vitest run`: 42 files, 545 tests passed.
- `npm run build`: 44 HTML files, sitemap 42, prerender 44 of 44.
- `scripts/*.cache.json` restored.

T4 submitted nothing live.

## Running

Nothing. The 4177 preview and the test browser are closed.
