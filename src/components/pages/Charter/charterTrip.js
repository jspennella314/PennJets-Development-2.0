// What the /charter booking bar sends. WO-4.70.
//
// Pure functions, so the payload is tested without a page. The contract is
// docs/integration/PENNJETS-SITE.md §3 in the CRM repository (2026-12-15):
// every field sent before stays; `message` keeps its labelled lines in their
// order, with `Aircraft:` (and, when the notice showed one, `Suggested
// airport:`) before `Notes:`; `trip` is the new, separate copy of the same
// values. The lead's launch section of WO-4.70 (2026-12-16) fixes the
// `From:` / `To:` format: `CODE (City, ST)` for a chosen airport, the text
// as typed otherwise. The full name goes in trip.from.text, not in message.

import { meetsTier, nearestFitting } from '../../../services/airportSearch.js';

export const TIER_LABEL = { turboprop: 'Turboprop', light: 'Light jet', midsize: 'Midsize jet' };

// Passengers: 1 to 8 (Joseph, 5:30 PM). The counter stops there, and the
// payload clamps too, whatever state the page is in.
export const MIN_PASSENGERS = 1;
export const MAX_PASSENGERS = 8;
export const clampPassengers = (n) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.min(MAX_PASSENGERS, Math.max(MIN_PASSENGERS, v)) : MIN_PASSENGERS;
};

// TEB, HPN and MMU, for the quick picks: they work before the airport file
// has arrived. The values are the picker file's (a test holds them to it).
export const QUICK_PICKS = [
  { code: 'TEB', name: 'Teterboro Airport', city: 'Teterboro', state: 'NJ', runwayFt: 6997, meetsTurboprop: true, meetsLight: true, meetsMidsize: true },
  { code: 'HPN', name: 'Westchester County Airport', city: 'White Plains', state: 'NY', runwayFt: 6549, meetsTurboprop: true, meetsLight: true, meetsMidsize: true },
  { code: 'MMU', name: 'Morristown Municipal Airport', city: 'Morristown', state: 'NJ', runwayFt: 5998, meetsTurboprop: true, meetsLight: true, meetsMidsize: true },
];

// An empty end of the trip: nothing typed, nothing chosen.
export const emptyEnd = (text = '') => ({ text, airport: null });

// What the field shows once an airport is chosen: its FAA code and name.
export const fieldText = (a) => `${a.code} · ${a.name}`;

// A Canadian airport carries its country (WO-4.83): "Montréal, QC, Canada".
// That is the request's Canada mark; a US airport is as before.
const cityState = (a) => [a.city, a.state, a.country].filter(Boolean).join(', ');

// `From:` / `To:` in message.
export const endForMessage = (end) => (end.airport ? `${end.airport.code} (${cityState(end.airport)})` : end.text.trim());

// trip.from / trip.to.
export const endForTrip = (end) =>
  end.airport
    ? { code: end.airport.code, text: [end.airport.name, end.airport.city, end.airport.state, end.airport.country].filter(Boolean).join(', ') }
    : { code: null, text: end.text.trim() };

// An airport that fits near a chosen airport that is short for the
// tier: Midsize below the midsize rule, Light below the light rule (Joseph,
// 2026-12-16). Null when the airport fits or nothing nearer fits.
export function shortRunwayFor(index, end, tier, places) {
  const a = end.airport;
  if (!a || !index || meetsTier(a, tier)) return null;
  const nearest = nearestFitting(index, a, tier, places);
  return nearest ? { airport: a, nearest, tier } : null;
}

const ft = (n) => Number(n).toLocaleString('en-US');

// The endings, one constant each (Joseph, WO-4.78, approved 2026-12-18): a
// wording change is one line.
export const ENDING_CHOOSE_LIGHT = 'We will confirm with the operator, or choose Light jet.';
export const ENDING_CHOOSE_TURBOPROP = 'We will confirm with the operator, or choose Turboprop.';

// Both sentences say "A nearby airport that fits", not "Nearest" (Joseph,
// WO-4.81, 2026-12-19): the airport named is the place list's suggestion when
// it has one, which is not always the nearest that fits.
//
// Joseph's words for Midsize, approved 2026-12-16; do not reword. The ending
// names the tier that fits: Light jet when the airport fits a light jet
// (3,500 to 4,999 ft), Turboprop when it is short for a light jet too.
const MIDSIZE_SENTENCE = ({ airport, nearest }) =>
  `${airport.name} (${ft(airport.runwayFt)} ft runway) is short for a midsize jet. A nearby airport that fits: ${nearest.name} (${nearest.code}), ${nearest.distanceNm} nm. ${airport.meetsLight ? ENDING_CHOOSE_LIGHT : ENDING_CHOOSE_TURBOPROP}`;

// Joseph's words for Light, approved 2026-12-16 (WO-4.70, 4:20 PM); the
// ending gains "or choose Turboprop" (WO-4.78). Do not reword.
export const LIGHT_SHORT_RUNWAY_SENTENCE = ({ airport, nearest }) =>
  `${airport.name} (${ft(airport.runwayFt)} ft runway) is short for a light jet. A nearby airport that fits: ${nearest.name} (${nearest.code}), ${nearest.distanceNm} nm. ${ENDING_CHOOSE_TURBOPROP}`;

const SENTENCE = { midsize: MIDSIZE_SENTENCE, light: LIGHT_SHORT_RUNWAY_SENTENCE };

// The notice the page shows (and the payload records): only for a tier that
// has approved words. Turboprop has none: every airport in the file fits it,
// so a Turboprop request never carries a suggested airport (WO-4.78).
export function shortRunway(index, end, tier, places) {
  if (!SENTENCE[tier]) return null;
  return shortRunwayFor(index, end, tier, places);
}

export const shortRunwayText = (notice) => SENTENCE[notice.tier || 'midsize'](notice);

// The customs line the page shows while a Canadian airport is chosen in
// either field (Joseph, WO-4.83, approved as drafted, used exactly).
export const CANADA_CUSTOMS_LINE = "Flights to and from Canada clear customs. Have each passenger's passport ready; we'll confirm the details with the operator.";
export const isCanadian = (end) => end?.airport?.country === 'Canada';

// For PennForce only, never shown: one line for each chosen airport whose
// customs service is limited (WO-4.83 item 8).
const customsLines = (from, to) => [from, to]
  .filter((e) => isCanadian(e) && e.airport.customs === 'limited')
  .map((e) => `Check customs with the operator: ${e.airport.code} has limited customs service.`)
  .filter((l, i, all) => all.indexOf(l) === i);

export function buildMessage({ from, to, depart, ret, type, passengers, tier, notes, fromNotice, toNotice }) {
  const suggested = [fromNotice, toNotice]
    .filter(Boolean)
    .map((n) => `Suggested airport: ${n.nearest.code} (${cityState(n.nearest)})`);
  return [
    'Charter quote request',
    `From: ${endForMessage(from)}`,
    `To: ${endForMessage(to)}`,
    `Departure: ${depart}`,
    `Return: ${type === 'round_trip' && ret ? ret : 'one-way'}`,
    `Passengers: ${clampPassengers(passengers)}`,
    `Aircraft: ${TIER_LABEL[tier]}`,
    ...suggested,
    ...customsLines(from, to),
    notes && notes.trim() ? `Notes: ${notes.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildTrip({ from, to, depart, ret, type, passengers, tier, fromNotice, toNotice }) {
  return {
    v: 1,
    type,
    tier,
    passengers: clampPassengers(passengers),
    depart,
    return: type === 'round_trip' && ret ? ret : null,
    from: endForTrip(from),
    to: endForTrip(to),
    fromSuggested: fromNotice ? fromNotice.nearest.code : null,
    toSuggested: toNotice ? toNotice.nearest.code : null,
  };
}
