// Which banner message a date shows, and which stored keys hide it. WO-4.66.
//
// Two dismissals, not one. On 1 January the banner greets ("Happy New
// Year!"); every other day it counts down (31 December's "Last day to close"
// line included). Closing the greeting hides only the greeting, so the new
// year's countdown is back on 2 January. Closing the countdown hides it for
// the rest of its year. Before WO-4.66 one key, pj.banner.<year>.dismissed,
// did both, and closing the greeting hid the whole year's countdown; that
// key is still honoured, as a countdown dismissal.
//
// index.html's pre-paint script applies the same rule before the app starts,
// written out by hand because it runs before any module loads.
// bannerKeys.test.js runs that script against this module for every case,
// so the two cannot drift apart.
//
// Plain ESM, no JSX.

export const NEW_YEAR = 'newyear';
export const COUNTDOWN = 'countdown';

/** The message the banner shows on a local date. */
export function messageFor(date) {
  return date.getMonth() === 0 && date.getDate() === 1 ? NEW_YEAR : COUNTDOWN;
}

/** The key a dismissal writes. */
export function dismissKey(year, message) {
  return `pj.banner.${year}.${message}`;
}

/** Every key that hides this message in this year, the old one included. */
export function hidingKeys(year, message) {
  return message === NEW_YEAR
    ? [dismissKey(year, NEW_YEAR)]
    : [dismissKey(year, COUNTDOWN), `pj.banner.${year}.dismissed`];
}

/** Whether the reader closed this message this year. Storage that throws reads as not closed. */
export function isDismissed(storage, year, message) {
  try {
    return hidingKeys(year, message).some((k) => storage.getItem(k) === '1');
  } catch (e) {
    return false;
  }
}
