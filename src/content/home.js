// The home page's tiles (Joseph's spec, 2026-10-21). Buy and Sell came off
// (Joseph, WO-4.76 B, 2026-12-18); their two sentences moved, word for word,
// to the Consulting page (Consulting.jsx), where Penny's fact sheet still
// finds them.
// Buy and Sell are T4's drafts, Charter is Joseph's rewording (row 9), all
// approved 2026-10-21; the Charter note is Joseph's approved
// sentence, verbatim, moved from the hero. WO-4.52.

// The heading over the cards (Joseph, WO-4.80, 2026-12-18). It replaced
// "Charter with someone who shows you the numbers." (WO-4.76 B), which had
// replaced "Buy, sell, or charter with someone who shows you the numbers."
export const HOME_HEADING = 'Charter, share or own, with someone who shows you the numbers.';

// Five cards in Joseph's order (WO-4.80): a title, one line, one button. The
// lines are Joseph's, approved as drafted; "Coming soon" cards go to their
// waitlist pages. The button labels reuse wording already approved on the
// site (the /charter button, the PennShare button, the waitlist pages'
// button, the aircraft cards' button): for Joseph to confirm, WO-4.80 report.
// Charter's old tile sentence ("Tell us the trip, and we'll compare vetted
// operators and show you the quotes.") came off with the lone tile.
export const CARDS = [
  { to: '/charter', title: 'Charter', line: 'Best for one trip at a time.', button: 'Request a quote' },
  { to: '/pennshare', title: 'PennShare', line: 'Best for flying often without owning the whole aircraft.', button: 'Talk to us about PennShare' },
  { to: '/membership', title: 'Membership', line: 'Coming soon', button: 'Join the list' },
  { to: '/empty-legs', title: 'Empty Legs', line: 'Coming soon', button: 'Join the list' },
  { to: '/consulting', title: 'Consulting', line: 'Best for buying, selling or managing an aircraft with someone on your side.', button: "Tell us what you're looking for" },
];
export const CHARTER_NOTE = 'Charter flights are arranged through vetted, FAA-certificated Part 135 operators across the United States.';
