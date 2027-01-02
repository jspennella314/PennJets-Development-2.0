// The Empty Legs feed (WO-4.87): Aviapages' published empty legs, read by the
// build and shipped with the site as /data/empty-legs.json.
//
// scripts/empty-legs.mjs asks Aviapages with a token that exists only in the
// build; the page reads the finished file and never calls Aviapages. What is
// not needed by a visitor is dropped here, before the file is written: the
// operator, the tail number, the operator's price and comment. `id` is the
// Aviapages id, so Joseph can look the flight up from a request.
//
// Plain ESM, no import.meta: it loads in Node (the build, the tests) and in
// the browser.

export const FEED_PATH = '/data/empty-legs.json';

// The departure airports asked for, by area. Each area has its own address,
// /empty-legs?area=<id>, so an ad or a redirected domain can land on it.
// The time zone is the one its flights' dates are shown in.
export const AREAS = [
  { id: 'new-jersey', label: 'New Jersey and New York', timeZone: 'America/New_York', airports: ['KTEB', 'KMMU', 'KCDW', 'KEWR', 'KHPN', 'KFRG', 'KISP'] },
  { id: 'florida', label: 'South Florida', timeZone: 'America/New_York', airports: ['KOPF', 'KMIA', 'KTMB', 'KFLL', 'KFXE', 'KBCT', 'KPBI'] },
  { id: 'texas', label: 'Dallas', timeZone: 'America/Chicago', airports: ['KDAL', 'KADS', 'KFTW', 'KAFW'] },
  { id: 'california', label: 'Los Angeles', timeZone: 'America/Los_Angeles', airports: ['KVNY', 'KBUR', 'KLAX', 'KSNA'] },
];
export const AIRPORTS = AREAS.flatMap((a) => a.airports);
export const areaOf = (icao) => AREAS.find((a) => a.airports.includes(icao)) || null;
export const areaFrom = (search) => {
  const id = new URLSearchParams(search).get('area');
  return AREAS.some((a) => a.id === id) ? id : '';
};

const HOUR = 60 * 60 * 1000;
// A file younger than this is used again, so a run of builds in one day does
// not spend the monthly request limit. Older than MAX_AGE, it is not shown.
export const REUSE_MS = 10 * HOUR;
export const MAX_AGE_MS = 48 * HOUR;

// Aviapages sends "2030-01-25T21:45" in fields ending _utc, with no zone.
export function utcMs(value) {
  if (typeof value !== 'string' || !value) return NaN;
  return Date.parse(/(Z|[+-]\d\d:?\d\d)$/i.test(value) ? value : `${value}Z`);
}

const text = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);
function airport(a) {
  const icao = text(a?.icao);
  if (!icao) return null;
  return { icao, code: text(a.iata) || text(a.lid) || icao, name: text(a.name), city: text(a.city?.name) };
}

/** One Aviapages record as the site shows it, or null when it cannot be shown. */
export function cleanLeg(raw) {
  const from = airport(raw?.dep_airport);
  const to = airport(raw?.arr_airport);
  const start = utcMs(raw?.from_date_utc);
  const end = utcMs(raw?.to_date_utc);
  if (raw?.id == null || !from || !to || from.icao === to.icao || !areaOf(from.icao) || Number.isNaN(start)) return null;
  const seats = Number(raw.aircraft?.passengers_max);
  return {
    id: raw.id,
    from,
    to,
    start: new Date(start).toISOString(),
    end: new Date(Number.isNaN(end) || end < start ? start : end).toISOString(),
    aircraft: text(raw.aircraft_type_details?.name) || text(raw.aircraft_type),
    size: text(raw.aircraft_type_details?.aircraft_class?.name),
    seats: Number.isInteger(seats) && seats > 0 ? seats : null,
  };
}

/** The flights in a feed that can be shown now: a recent file, not yet gone. */
export function currentLegs(feed, now = Date.now()) {
  const fetched = Date.parse(feed?.fetchedAt || '');
  if (!Array.isArray(feed?.legs) || Number.isNaN(fetched) || now - fetched > MAX_AGE_MS) return [];
  return feed.legs
    .filter((l) => l?.from?.icao && l?.to?.icao && Date.parse(l.end) > now)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}

/** "Jan 5" or "Jan 5 to Jan 6", in the departure area's own time. */
export function legDates(leg) {
  const timeZone = areaOf(leg.from.icao)?.timeZone || 'America/New_York';
  const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone });
  const a = fmt.format(new Date(leg.start));
  const b = fmt.format(new Date(leg.end));
  return a === b ? a : `${a} to ${b}`;
}

export async function loadFeed(fetchImpl = globalThis.fetch) {
  try {
    const res = await fetchImpl(FEED_PATH);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
