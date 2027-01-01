// Loading the airport file for /charter. WO-4.69 item 2.
//
// The picker file (397 KB, about 110 KB compressed) is not in the page's
// first load. Vite emits it as its own static file on the site's origin
// (the ?url import), and it is fetched once: when From or To first takes
// focus (the page calls loadAirports) or when the browser is idle after
// load (loadAirportsWhenIdle), whichever comes first. If it never arrives
// the fields still take typing and the typed text is sent: callers treat
// a null index as "no suggestions", never as an error.
//
// Joseph's place-name list is a few hundred bytes and ships in the bundle.
//
// canada-airports.json is served publicly, so its "source" is neutral. Its
// origin: the CRM repository's docs/orders/t4/WO-4.83-canada-airports.csv
// (rows marked no, CYML and CYRQ, left out); the display names are T4's,
// the full names searchable (WO-4.83, WO-4.80 item 4).
//
// The twelve Canadian airports (WO-4.83) are a second small file, fetched
// with the US file at the same moment. If one of the two fails, the index is
// built from the other: Canada alone, or the US alone, as before.

import pickerUrl from '../data/airports/lower48-airports-picker.json?url';
import canadaUrl from '../data/airports/canada-airports.json?url';
import places from '../data/airports/places.json';
import { prepareAirports, prepareCanada, combineAirports } from './airportSearch.js';

export { places };

let pending = null;
let index = null;

// The ready index, or null while it has not arrived.
export const airportIndex = () => index;

const fetchFile = (fetchImpl, url, prepare) =>
  Promise.resolve()
    .then(() => fetchImpl(url))
    .then((res) => {
      if (!res.ok) throw new Error(`airport file: HTTP ${res.status}`);
      return res.json();
    })
    .then(prepare)
    .catch(() => null);

export function loadAirports({ fetchImpl = globalThis.fetch, url = pickerUrl, caUrl = canadaUrl } = {}) {
  if (index) return Promise.resolve(index);
  if (pending) return pending;
  pending = Promise.all([fetchFile(fetchImpl, url, prepareAirports), fetchFile(fetchImpl, caUrl, prepareCanada)])
    .then(([us, ca]) => {
      index = combineAirports(us, ca);
      if (!index) pending = null; // neither arrived: a later focus may try again
      return index;
    });
  return pending;
}

// After the page has loaded and the browser is idle. Returns a cancel function.
export function loadAirportsWhenIdle(win = globalThis.window, load = loadAirports) {
  if (!win) return () => {};
  let idleId = null;
  let timer = null;
  const go = () => {
    if (win.requestIdleCallback) idleId = win.requestIdleCallback(() => load(), { timeout: 4000 });
    else timer = win.setTimeout(() => load(), 1500);
  };
  const onLoad = () => go();
  if (win.document?.readyState === 'complete') go();
  else win.addEventListener('load', onLoad, { once: true });
  return () => {
    win.removeEventListener?.('load', onLoad);
    if (idleId !== null) win.cancelIdleCallback?.(idleId);
    if (timer !== null) win.clearTimeout(timer);
  };
}

// For tests only: forget the loaded file.
export function resetAirportsForTest() {
  pending = null;
  index = null;
}
