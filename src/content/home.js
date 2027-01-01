// The home page's tiles (Joseph's spec, 2026-10-21). Buy and Sell came off
// (Joseph, WO-4.76 B, 2026-12-18); their two sentences moved, word for word,
// to the Consulting page (Consulting.jsx), where Penny's fact sheet still
// finds them.
// Buy and Sell are T4's drafts, Charter is Joseph's rewording (row 9), all
// approved 2026-10-21; the Charter note is Joseph's approved
// sentence, verbatim, moved from the hero. WO-4.52.

import { SHOW_WAITLIST_LINKS, withWaitlistLinks } from './waitlistLinks.js';

// The heading over the cards (Joseph, WO-4.80, 2026-12-18). It replaced
// "Charter with someone who shows you the numbers." (WO-4.76 B), which had
// replaced "Buy, sell, or charter with someone who shows you the numbers."
export const HOME_HEADING = 'Charter, share or own, with someone who shows you the numbers.';

// The cards in Joseph's order (WO-4.80; Empty Legs fourth, WO-4.86): a title,
// one line, one button. The lines are Joseph's; the "Coming soon" card goes to
// its waitlist page. The buttons are Joseph's (2026-12-27): "Request a quote",
// "Explore PennShare", "Start a conversation"; the waitlist cards keep "Join
// the list". The PennShare page's own button and the aircraft cards' button
// keep their words.
// Charter's old tile sentence ("Tell us the trip, and we'll compare vetted
// operators and show you the quotes.") came off with the lone tile.
const ALL_CARDS = [
  { to: '/charter', title: 'Charter', line: 'Best for one trip at a time.', button: 'Request a quote' },
  { to: '/pennshare', title: 'PennShare', line: 'Best for flying often without owning the whole aircraft.', button: 'Explore PennShare' },
  { to: '/membership', title: 'Membership', line: 'Coming soon', button: 'Join the list' },
  { to: '/consulting', title: 'Consulting', line: 'Best for buying, selling or managing an aircraft with someone on your side.', button: 'Start a conversation' },
  // Fourth, after Consulting (Joseph, WO-4.86, 2027-01-01): his title, line
  // and button. No partner name on the home page.
  { to: '/empty-legs', title: 'Empty Legs', line: 'Live one-way flights at a fraction of the charter price.', button: 'Browse empty legs' },
];
// The waitlist switch (WO-4.82; WO-4.80's last section, Joseph agreed
// 2026-12-20): off, the Membership "Coming soon" card leaves and four remain
// (Charter, PennShare, Consulting, Empty Legs); on, five.
export function cardsFor(show = SHOW_WAITLIST_LINKS) {
  return withWaitlistLinks(ALL_CARDS, show, (c) => c.to);
}
export const CARDS = cardsFor();

// Each card's width class, so no row has empty space at any width: two
// columns from 640 px, six tracks from 1024 px. Five cards: three of two
// tracks, then two of three, the last full width on two columns. Three cards:
// one row of three, the last full width on two columns.
export function cardSpans(n) {
  if (n === 5) return ['lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3', 'sm:col-span-2 lg:col-span-3'];
  return Array.from({ length: n }, (_, i) => (n % 2 === 1 && i === n - 1 ? 'sm:col-span-2 ' : '') + (n % 3 === 0 ? 'lg:col-span-2' : 'lg:col-span-3'));
}

export const CHARTER_NOTE = 'Charter flights are arranged through vetted, FAA-certificated Part 135 operators across the United States.';
