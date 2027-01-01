// The Membership "Coming soon" page and its waitlist
// (WO-4.76 part C). Every page line is Joseph's (the order, 2026-12-18
// 1:12 AM), used exactly. The field labels and the hours and aircraft-size
// options are T4's proposal, one constant each, approved by Joseph.
// No price, no benefits, no legs, no dates.

import { endForMessage } from '../components/pages/Charter/charterTrip';

// The links switch lives in its own file so Node can read it (WO-4.82).
export { SHOW_WAITLIST_LINKS, WAITLIST_PATHS, withWaitlistLinks } from './waitlistLinks.js';

export const MEMBERSHIP = {
  service: 'membership-waitlist',
  label: 'Membership · Coming soon',
  headline: 'Penn Jets Membership',
  line: 'A membership for people who charter often. We are building it now. Join the list and we will tell you when it opens.',
  button: 'Join the list',
  thanks: "Thanks. You are on the list. We'll be in touch.",
};

// The Empty Legs waitlist left with its page (Joseph, WO-4.86, 2027-01-01):
// /empty-legs is the partner booking page now (content/emptyLegs.js).

// The labels, T4's proposal, approved by Joseph as proposed (2026-12-18).
export const FIELD_LABELS = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone (optional)',
  homeAirport: 'Home airport',
  hours: 'Hours you fly in a year',
  size: 'Aircraft size you usually need',
  routesOptional: 'Routes you fly (optional)',
  routes: 'Routes you fly',
};
export const SELECT_PROMPT = 'Select';

// The options, approved by Joseph (WO-4.76, 2:32 AM); Turboprop added first,
// smallest first (Joseph, 2026-12-18). What is chosen goes in the message as
// shown. "Large jet" may be offered here: a question about what they fly.
export const HOURS_OPTIONS = ['Under 25', '25 to 50', '50 to 100', 'Over 100'];
export const SIZE_OPTIONS = ['Turboprop', 'Light jet', 'Midsize jet', 'Large jet'];

// The routes box: PennForce sets no length limit on `message`; this is our
// own guard (the order, 1:09 AM).
export const ROUTES_MAX = 1000;

// Existing site wording, reused: the consent line Consulting and /charter
// show, and the Contact page's error line.
export const CONSENT_LINE = 'By submitting, you agree to be contacted by Penn Jets about this request.';
export const ERROR_LINE = "Sorry, that didn't go through. Please try again, email joe@pennjets.com, or call (201) 241-2749.";

const clip = (s) => String(s || '').trim().slice(0, ROUTES_MAX);

// The message lines (the order's format). The home airport is the /charter
// field's value: "CODE (City, ST)" for a picked airport, the text as typed
// otherwise. Routes on Membership only when the box is not empty.
export function membershipMessage({ homeAirport, hours, size, routes }) {
  const lines = [
    'Membership waitlist request',
    `Home airport: ${endForMessage(homeAirport)}`,
    `Hours a year: ${hours}`,
    `Aircraft size: ${size}`,
  ];
  if (clip(routes)) lines.push(`Routes: ${clip(routes)}`);
  return lines.join('\n');
}
