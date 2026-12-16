// The airport search for /charter. WO-4.69.
//
// Pure functions: no network, no CRM, no storage. The data is Joseph's
// picker file (src/data/airports/lower48-airports-picker.json) and his
// place-name list (src/data/airports/places.json); airportData.js loads them.
//
// Order of results (WO-4.69 item 3):
//   1. Joseph's place names, when what was typed starts a place's name or
//      one of its `also` entries: its airports, in his order, labelled.
//   2. An exact code: FAA, then airline (IATA), then ICAO (with or without
//      the K), then a former code (labelled "formerly XXX").
//   3. Name, city, and any part of a code.
// Within each group, airports that meet the chosen tier's runway rule come
// first. The rules are read from the file's `rules`, never typed here.

export const TIERS = ['light', 'midsize'];
export const DEFAULT_LIMIT = 6;
const EARTH_RADIUS_NM = 3440.065;

// Case, accents and punctuation do not count: "St. Louis" finds "St Louis".
export function normalize(s) {
  let t = String(s ?? '');
  // Accents only where there are any: most names are plain ASCII, and the
  // decomposition is the slow part on a phone.
  if (/[^ -~]/.test(t)) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
const codeOf = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

// The file as it ships, made ready to search once.
export function prepareAirports(doc) {
  const rules = doc?.rules;
  if (!rules || !Number.isFinite(rules.light_jet_min_paved_ft) || !Number.isFinite(rules.midsize_jet_min_paved_ft)) {
    throw new Error('airport file has no runway rules');
  }
  const list = (doc.airports || []).map((a) => ({
    code: a.c,
    iata: a.t || '',
    icao: a.i || '',
    former: a.a || [],
    name: a.n,
    city: a.m || '',
    state: a.s,
    lat: a.la,
    lon: a.lo,
    runwayFt: a.r,
    meetsLight: a.r >= rules.light_jet_min_paved_ft,
    meetsMidsize: a.r >= rules.midsize_jet_min_paved_ft,
    text: ` ${normalize(a.n)} | ${normalize(a.m)} `,
    codes: [a.c, a.t, a.i, ...(a.a || [])].filter(Boolean).join(' '),
  }));
  const byCode = new Map(list.map((a) => [a.code, a]));
  return { rules, list, byCode };
}

export function meetsTier(airport, tier) {
  return tier === 'light' ? airport.meetsLight : airport.meetsMidsize;
}

// What the page shows and stores for one airport.
function result(a, extra) {
  return {
    code: a.code,
    name: a.name,
    city: a.city,
    state: a.state,
    runwayFt: a.runwayFt,
    meetsLight: a.meetsLight,
    meetsMidsize: a.meetsMidsize,
    ...extra,
  };
}

// The places whose name or `also` entry starts with what was typed.
function matchingPlaces(places, q) {
  if (!q) return [];
  return (places?.places || []).filter((p) =>
    [p.name, ...(p.also || [])].some((w) => normalize(w).startsWith(q)));
}

export function searchAirports(index, query, { tier = 'midsize', places = null, limit = DEFAULT_LIMIT } = {}) {
  const q = normalize(query);
  const qc = codeOf(query);
  if (!index || !q) return [];

  const out = [];
  const seen = new Set();
  const add = (a, extra) => {
    if (!a || seen.has(a.code) || out.length >= limit) return;
    seen.add(a.code);
    out.push(result(a, extra));
  };
  const fitFirst = (arr) => [...arr.filter((a) => meetsTier(a, tier)), ...arr.filter((a) => !meetsTier(a, tier))];

  // 1. Place names, in Joseph's order, labelled with the place.
  const hitPlaces = matchingPlaces(places, q);
  for (const p of hitPlaces) {
    for (const c of p.airports || []) add(index.byCode.get(c), { match: 'place', place: p.name });
  }
  // A code that a place name covers ("NYC") is not shown as anyone's former code.
  const coveredByPlace = new Set(hitPlaces.flatMap((p) => [p.name, ...(p.also || [])]).map(codeOf));

  // 2. Exact codes: FAA, airline, ICAO (with or without the K), former.
  if (qc.length >= 3 && qc.length <= 4) {
    const exact = { faa: [], iata: [], icao: [], former: [] };
    for (const a of index.list) {
      if (a.code === qc) exact.faa.push(a);
      else if (a.iata === qc) exact.iata.push(a);
      else if (a.icao && (a.icao === qc || a.icao === `K${qc}`)) exact.icao.push(a);
      else if (a.former.includes(qc) || (qc.length === 3 && a.former.includes(`K${qc}`))) exact.former.push(a);
    }
    for (const a of fitFirst(exact.faa)) add(a, { match: 'faa' });
    for (const a of fitFirst(exact.iata)) add(a, { match: 'iata' });
    for (const a of fitFirst(exact.icao)) add(a, { match: 'icao' });
    for (const a of fitFirst(exact.former)) {
      add(a, coveredByPlace.has(qc) ? { match: 'former' } : { match: 'former', formerly: a.former.find((f) => f === qc || f === `K${qc}`) });
    }
  }

  // 3. Name, city, or any part of a code. A word that starts with what was
  //    typed ranks above a match inside a word; then the longer runway.
  if (out.length < limit) {
    const hits = [];
    for (const a of index.list) {
      if (seen.has(a.code)) continue;
      const at = a.text.indexOf(q);
      const inCode = qc && a.codes.includes(qc);
      if (at < 0 && !inCode) continue;
      const wordStart = at >= 0 && a.text[at - 1] === ' ';
      hits.push({ a, fit: meetsTier(a, tier) ? 0 : 1, start: wordStart ? 0 : 1 });
    }
    hits.sort((x, y) => x.fit - y.fit || x.start - y.start || y.a.runwayFt - x.a.runwayFt || (x.a.code < y.a.code ? -1 : 1));
    for (const h of hits) add(h.a, { match: 'text' });
  }
  return out;
}

export function distanceNm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.min(1, Math.sqrt(h)));
}

// The nearest airport that meets the tier's rule, for an airport that does
// not. Joseph's `suggest` list wins over distance (the water guard: Montauk
// gets Gabreski, not Groton across the Sound). Null when the airport fits.
export function nearestFitting(index, airport, tier, places = null) {
  const from = airport && index?.byCode.get(airport.code ?? airport);
  if (!from || meetsTier(from, tier)) return null;
  const pick = (b) => result(b, { distanceNm: Math.round(distanceNm(from, b)) });

  for (const c of places?.suggest?.[from.code] || []) {
    const b = index.byCode.get(c);
    if (b && meetsTier(b, tier)) return { ...pick(b), suggested: true };
  }
  let best = null;
  let bestD = Infinity;
  for (const b of index.list) {
    if (b === from || !meetsTier(b, tier)) continue;
    const d = distanceNm(from, b);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best ? { ...pick(best), suggested: false } : null;
}

// Every place names at least one airport, and only airports in the picker;
// every `suggest` entry names picker airports. Empty means the list is good.
export function checkPlaces(index, places) {
  const problems = [];
  for (const p of places?.places || []) {
    if (!p.name) problems.push('a place has no name');
    if (!p.airports?.length) problems.push(`${p.name}: names no airport`);
    for (const c of p.airports || []) if (!index.byCode.has(c)) problems.push(`${p.name}: ${c} is not in the picker`);
  }
  for (const [from, to] of Object.entries(places?.suggest || {})) {
    if (!index.byCode.has(from)) problems.push(`suggest: ${from} is not in the picker`);
    if (!to?.length) problems.push(`suggest: ${from} names no airport`);
    for (const c of to || []) if (!index.byCode.has(c)) problems.push(`suggest ${from}: ${c} is not in the picker`);
  }
  return problems;
}
