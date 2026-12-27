// The airport search for /charter. WO-4.69; states, word order, spellings
// and small typos WO-4.75.
//
// Pure functions: no network, no CRM, no storage. The data is Joseph's
// picker file (src/data/airports/lower48-airports-picker.json), his
// place-name list (src/data/airports/places.json) and the state table
// (src/data/airports/states.json); airportData.js loads the first two.
//
// Order of results:
//   1. Joseph's place names, when what was typed starts a place's name or
//      one of its `also` entries: its airports, in his order, labelled.
//   2. An exact code: FAA, then airline (IATA), then ICAO (with or without
//      the K), then a former code (labelled "formerly XXX").
//   3. A state, when the whole text is its name or abbreviation: its
//      airports, best first.
//   4. Every typed word matches some part of the airport, in any order: a
//      code, a word of the name or city (start of a word above inside a
//      word), or a state word ("Teterboro NJ", "Palm Beach FL").
//   5. Only when 1-4 found nothing: words of five letters or more that
//      matched nothing, read with one wrong letter (two from eight letters).
// Twelve Canadian airports (WO-4.83, Joseph 2026-12-21), /charter only, from
// their own file (src/data/airports/canada-airports.json): searchAirports with
// `canada: true` adds them BELOW the US results above, beyond the limit if
// need be. Two things lead instead: Joseph's Canadian place names when the
// whole text is one ("Ottawa", "Toronto", "Montreal"), and a province
// abbreviation among other words ("Hamilton ON"), as a state's does. Without
// `canada` (the Membership waitlist), nothing here changes.
// "Best first": fits the chosen tier, then airport size (large, medium,
// small: the file's `z`), then the longer runway, then the code. The tier
// rules are read from the file's `rules`, never typed here.

import STATE_TABLE from '../data/airports/states.json';

export const TIERS = ['turboprop', 'light', 'midsize'];
export const DEFAULT_LIMIT = 6;
const EARTH_RADIUS_NM = 3440.065;
const SIZE_RANK = { l: 0, m: 1, s: 2 };

// Case, accents, apostrophes and punctuation do not count: "St. Louis" finds
// "St Louis", "Marthas" is "Martha's". Without the word forms below.
function plain(s) {
  let t = String(s ?? '');
  // Accents only where there are any: most names are plain ASCII, and the
  // decomposition is the slow part on a phone.
  if (/[^ -~]/.test(t)) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return t
    .toLowerCase()
    .replace(/['’ʼ`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
// One form for common spellings: st and saint, ft and fort, mt and mount.
const WORD_FORM = { st: 'saint', ft: 'fort', mt: 'mount' };
export function normalize(s) {
  const p = plain(s);
  return p ? p.split(' ').map((w) => WORD_FORM[w] || w).join(' ') : '';
}
const codeOf = (s) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

const STATES = STATE_TABLE.states.map((s) => ({ abbr: s.abbr, name: plain(s.name), words: plain(s.name).split(' ') }));
const STATE_BY_ABBR = new Map(STATES.map((s) => [s.abbr.toLowerCase(), s]));
const STATE_BY_NAME = new Map(STATES.map((s) => [s.name, s]));
export const STATE_ABBRS = STATES.map((s) => s.abbr);
// Alaska and Hawaii are outside the picker: their abbreviations alone list
// no airports (the page shows Joseph's outside-the-lower-48 line instead).
const OUTSIDE_ABBRS = new Set(['ak', 'hi']);
// Military words are never typo-corrected (Joseph, 2026-12-17): "Air Force"
// must not become "Air Forge". The words of build.py's military pattern.
const MILITARY_WORDS = new Set(['force', 'forces', 'navy', 'naval', 'army', 'marine', 'marines', 'corps', 'guard', 'military', 'reserve', 'airbase']);

// The file as it ships, made ready to search once.
export function prepareAirports(doc) {
  const rules = doc?.rules;
  if (!rules || !Number.isFinite(rules.light_jet_min_paved_ft) || !Number.isFinite(rules.midsize_jet_min_paved_ft)) {
    throw new Error('airport file has no runway rules');
  }
  // Turboprop's rule (WO-4.78). A cached older file without the key falls
  // back to the floor, and without that to 0: every airport fits, nothing
  // throws, and the option is never hidden.
  const turbopropMin = Number.isFinite(rules.turboprop_min_paved_ft)
    ? rules.turboprop_min_paved_ft
    : Number.isFinite(rules.floor_ft) ? rules.floor_ft : 0;
  const dict = new Set();
  const list = (doc.airports || []).map((a) => {
    const name = normalize(a.n);
    const city = normalize(a.m);
    const words = [...new Set(`${name} ${city}`.split(' ').filter(Boolean))];
    for (const w of words) dict.add(w);
    const codeList = [a.c, a.t, a.i, ...(a.a || [])].filter(Boolean);
    return {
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
      size: SIZE_RANK[a.z] ?? 3,
      meetsTurboprop: a.r >= turbopropMin,
      meetsLight: a.r >= rules.light_jet_min_paved_ft,
      meetsMidsize: a.r >= rules.midsize_jet_min_paved_ft,
      text: ` ${name} | ${city} `,
      words,
      codeList,
      codes: codeList.join(' '),
    };
  });
  const byCode = new Map(list.map((a) => [a.code, a]));
  return { rules, list, byCode, dict };
}

// Three tiers by name (WO-4.78). An unknown tier fits no airport: it is no
// longer judged as midsize. (The page sends an unknown tier as midsize,
// Charter.jsx, before it gets here.)
export function meetsTier(airport, tier) {
  if (tier === 'turboprop') return airport.meetsTurboprop !== false;
  if (tier === 'light') return !!airport.meetsLight;
  if (tier === 'midsize') return !!airport.meetsMidsize;
  return false;
}

// What the page shows and stores for one airport.
function result(a, extra) {
  return {
    code: a.code,
    name: a.name,
    city: a.city,
    state: a.state,
    runwayFt: a.runwayFt,
    meetsTurboprop: a.meetsTurboprop,
    meetsLight: a.meetsLight,
    meetsMidsize: a.meetsMidsize,
    ...(a.country ? { country: a.country, customs: a.customs } : {}),
    ...extra,
  };
}

// The place list, normalized once per list.
const placeCache = new WeakMap();
function preparedPlaces(places) {
  if (!places) return [];
  let p = placeCache.get(places);
  if (!p) {
    p = (places.places || []).map((pl) => {
      const names = [pl.name, ...(pl.also || [])].map(normalize);
      return { place: pl, names, words: [...new Set(names.join(' ').split(' ').filter(Boolean))] };
    });
    placeCache.set(places, p);
  }
  return p;
}

// The places whose name or `also` entry starts with what was typed.
// A two-letter state code is the state unless it is a place's exact name or
// `also` entry ("LA"); a place that merely starts with the letters ("PA",
// Palm Beach) does not win it (Joseph, 2026-12-17).
function matchingPlaces(places, q, exactOnly = false) {
  if (!q) return [];
  return preparedPlaces(places)
    .filter((p) => p.names.some((n) => (exactOnly ? n === q : n.startsWith(q))))
    .map((p) => p.place);
}

// Damerau (optimal string alignment) distance, or limit + 1 once past it.
// Three reused rows: no allocation per comparison (it runs over thousands of
// dictionary words on a phone).
let rowA = new Int32Array(64);
let rowB = new Int32Array(64);
let rowC = new Int32Array(64);
export function editDistance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const n = b.length;
  if (n + 1 > rowA.length) { rowA = new Int32Array(n + 1); rowB = new Int32Array(n + 1); rowC = new Int32Array(n + 1); }
  let prev2 = rowA;
  let prev = rowB;
  let cur = rowC;
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    let rowMin = i;
    const ai = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const bj = b.charCodeAt(j - 1);
      let v = prev[j - 1] + (ai === bj ? 0 : 1);
      if (prev[j] + 1 < v) v = prev[j] + 1;
      if (cur[j - 1] + 1 < v) v = cur[j - 1] + 1;
      if (i > 1 && j > 1 && ai === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === bj && prev2[j - 2] + 1 < v) v = prev2[j - 2] + 1;
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > limit) return limit + 1;
    const t = prev2; prev2 = prev; prev = cur; cur = t;
  }
  return prev[n];
}

// The dictionary by word length, built once per dictionary.
const bucketCache = new WeakMap();
function byLength(words) {
  let m = bucketCache.get(words);
  if (!m) {
    m = new Map();
    for (const w of words) { if (!m.has(w.length)) m.set(w.length, []); m.get(w.length).push(w); }
    bucketCache.set(words, m);
  }
  return m;
}
// Every dictionary word within `limit` of w, compared only at lengths in reach.
function nearWords(w, limit, words, into) {
  const m = byLength(words);
  for (let len = w.length - limit; len <= w.length + limit; len++) {
    for (const d of m.get(len) || []) if (editDistance(w, d, limit) <= limit) into.add(d);
  }
}
const typoLimit = (w) => (w.length >= 8 ? 2 : w.length >= 5 ? 1 : 0);

// Does one typed word match this airport? 0 at a code or the start of a word,
// 1 inside a word or part of a code, -1 not at all. `alt` is a typo's set of
// dictionary words it may stand for.
function wordClass(a, t) {
  if (t.alt) return a.words.some((x) => t.alt.has(x)) ? 0 : -1;
  if (a.text.includes(t.start)) return 0;
  if (a.codeList.includes(t.upper)) return 0;
  if (a.text.includes(t.w)) return 1;
  return a.codes.includes(t.upper) ? 1 : -1;
}

// The typed words, with any state word taken out as a filter.
function interpretations(rawWords, words) {
  const out = [];
  // A two-letter state abbreviation among other words narrows first.
  if (words.length > 1) {
    for (let i = words.length - 1; i >= 0; i--) {
      const s = rawWords[i].length === 2 && STATE_BY_ABBR.get(rawWords[i]);
      if (s) { out.push({ state: s.abbr, words: words.filter((_, j) => j !== i) }); break; }
    }
  }
  out.push({ state: null, words });
  // A full state name among other words narrows only when the words alone
  // find nothing ("Kansas City" is a city, "Portland Maine" a state).
  if (words.length > 1) {
    for (const s of STATES) {
      const n = s.words.length;
      for (let i = 0; i + n <= rawWords.length; i++) {
        if (n < rawWords.length && s.words.every((x, k) => rawWords[i + k] === x)) {
          out.push({ state: s.abbr, words: words.filter((_, j) => j < i || j >= i + n) });
        }
      }
    }
  }
  return out;
}

const hitOrder = (x, y) => x.fit - y.fit || x.start - y.start || x.a.size - y.a.size || y.a.runwayFt - x.a.runwayFt || (x.a.code < y.a.code ? -1 : 1);

// The best `need` airports that every word matches. Only the best few are
// kept as it goes: a short prefix ("Cal") matches hundreds.
function wordMatches(index, seen, words, state, tier, alts, need) {
  const terms = words.map((w) => ({ w, start: ` ${w}`, upper: w.toUpperCase(), alt: alts && alts.get(w) }));
  const best = [];
  for (const a of index.list) {
    if (seen.has(a.code) || (state && a.state !== state)) continue;
    let worst = 0;
    let ok = true;
    for (const t of terms) {
      const c = wordClass(a, t);
      if (c < 0) { ok = false; break; }
      if (c > worst) worst = c;
    }
    if (!ok) continue;
    const h = { a, fit: meetsTier(a, tier) ? 0 : 1, start: worst };
    if (best.length >= need && hitOrder(h, best[best.length - 1]) >= 0) continue;
    let i = best.length;
    while (i > 0 && hitOrder(h, best[i - 1]) < 0) i--;
    best.splice(i, 0, h);
    if (best.length > need) best.pop();
  }
  return best.map((h) => h.a);
}

const bestFirst = (arr, tier) => [...arr].sort((x, y) =>
  (meetsTier(x, tier) ? 0 : 1) - (meetsTier(y, tier) ? 0 : 1) || x.size - y.size || y.runwayFt - x.runwayFt || (x.code < y.code ? -1 : 1));

function usSearch(index, query, { tier, places, limit, typos = true, seed = [] }) {
  const q = normalize(query);
  const qc = codeOf(query);
  if (!index || !q) return [];
  const raw = plain(query);
  const rawWords = raw.split(' ');
  const words = q.split(' ');
  if (OUTSIDE_ABBRS.has(raw)) return [];

  const out = [];
  const seen = new Set();
  const add = (a, extra) => {
    if (!a || seen.has(a.code) || out.length >= limit) return;
    seen.add(a.code);
    out.push(result(a, extra));
  };
  const fitFirst = (arr) => [...arr.filter((a) => meetsTier(a, tier)), ...arr.filter((a) => !meetsTier(a, tier))];

  // 0. What leads from Canada (WO-4.83): an exact Canadian place name, a
  // province abbreviation among other words. Empty without `canada`.
  for (const s of seed) add(s.a, s.extra);

  // 1. Place names, in Joseph's order, labelled with the place.
  const stateCode = rawWords.length === 1 && raw.length === 2 && STATE_BY_ABBR.has(raw);
  const hitPlaces = matchingPlaces(places, q, stateCode);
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

  // 3. A whole state: its name or its two-letter abbreviation.
  const wholeState = STATE_BY_NAME.get(raw) || (rawWords.length === 1 && raw.length === 2 && STATE_BY_ABBR.get(raw));
  if (wholeState && out.length < limit) {
    for (const a of bestFirst(index.list.filter((x) => x.state === wholeState.abbr), tier)) add(a, { match: 'state' });
  }

  // 4. Every word, in any order.
  if (out.length < limit) {
    for (const it of interpretations(rawWords, words)) {
      if (!it.words.length) continue;
      const hits = wordMatches(index, seen, it.words, it.state, tier, null, limit - out.length);
      if (hits.length) { for (const a of hits) add(a, { match: 'text' }); break; }
    }
  }

  // 5. Small typos, only when nothing matched exactly.
  if (typos && !out.length) typoSearch(index, places, rawWords, words, tier, add, limit);
  return out;
}

export function searchAirports(index, query, { tier = 'midsize', places = null, limit = DEFAULT_LIMIT, canada = false } = {}) {
  if (!canada || !index?.canada?.length) return usSearch(index, query, { tier, places, limit });
  const q = normalize(query);
  if (!q) return [];
  const raw = plain(query);
  const rawWords = raw.split(' ');
  const words = q.split(' ');
  const lead = canadaLead(index, q, rawWords, words, tier);
  // Every other Canadian match goes below the US results, beyond the six if
  // need be (at most the twelve). Found first, so the US search runs once.
  const rest = canadaMatches(index, query, q, raw, rawWords, words, tier, new Set(lead.map((l) => l.a.code)), index.canada.length);
  // US typos only when Canada matched nothing exactly either (they run only
  // when the US found nothing exactly, as before).
  const us = usSearch(index, query, { tier, places, limit, typos: !rest.length, seed: lead });
  if (us.length || rest.length) return [...us, ...rest];
  return canadaTypos(index, words, tier, new Set(), limit);
}

// ---------- Canada (WO-4.83) ----------

const PROVINCE_BY_ABBR = new Map([['qc', 'QC'], ['on', 'ON']]);
const PROVINCE_BY_NAME = new Map([['quebec', 'QC'], ['ontario', 'ON']]);

// The Canadian file as it ships, made ready to search once. Its rules are a
// copy of the US file's (a test holds them equal), so it works alone.
export function prepareCanada(doc) {
  const rules = doc?.rules;
  if (!rules || !Number.isFinite(rules.light_jet_min_paved_ft) || !Number.isFinite(rules.midsize_jet_min_paved_ft)) {
    throw new Error('Canadian airport file has no runway rules');
  }
  const turbopropMin = Number.isFinite(rules.turboprop_min_paved_ft) ? rules.turboprop_min_paved_ft : 0;
  const dict = new Set();
  const list = (doc.airports || []).map((a) => {
    const name = normalize(a.n);
    const city = normalize(a.m);
    const extra = [a.f, ...(a.x || [])].map(normalize).join(' | ');
    const words = [...new Set(`${name} ${city} ${extra.replace(/\|/g, ' ')}`.split(' ').filter(Boolean))];
    for (const w of words) dict.add(w);
    const codeList = [a.c, a.t].filter(Boolean);
    return {
      code: a.c,
      iata: a.t || '',
      icao: a.c,
      former: [],
      name: a.n,
      city: a.m || '',
      state: a.s,
      country: 'Canada',
      customs: a.customs || null,
      lat: a.la,
      lon: a.lo,
      runwayFt: a.r,
      size: a.r >= 9000 ? 0 : 1,
      meetsTurboprop: a.r >= turbopropMin,
      meetsLight: a.r >= rules.light_jet_min_paved_ft,
      meetsMidsize: a.r >= rules.midsize_jet_min_paved_ft,
      text: ` ${name} | ${city} | ${extra} | canada `,
      words,
      codeList,
      codes: codeList.join(' '),
    };
  });
  const byCode = new Map(list.map((a) => [a.code, a]));
  const places = (doc.places || []).map((p) => ({ place: p, names: [p.name, ...(p.also || [])].map(normalize) }));
  return { rules, list, byCode, dict, places };
}

// The one index the page searches: the US file's, with Canada's beside it.
// Either may be missing (a file that did not load): the other still works.
export function combineAirports(us, ca) {
  if (!us && !ca) return null;
  const base = us || { rules: ca.rules, list: [], byCode: new Map(), dict: new Set() };
  if (!ca) return { ...base, canada: [], caPlaces: [], caDict: new Set() };
  return { ...base, byCode: new Map([...base.byCode, ...ca.byCode]), canada: ca.list, caPlaces: ca.places, caDict: ca.dict };
}

// Canada's interpretations of the words, like the US's: a province
// abbreviation among other words narrows first; a full province name among
// other words narrows only when the words alone find nothing.
function canadaInterpretations(rawWords, words) {
  const out = [];
  if (words.length > 1) {
    for (let i = words.length - 1; i >= 0; i--) {
      const p = PROVINCE_BY_ABBR.get(rawWords[i]);
      if (p) { out.push({ state: p, words: words.filter((_, j) => j !== i), abbr: true }); break; }
    }
  }
  out.push({ state: null, words });
  if (words.length > 1) {
    rawWords.forEach((w, i) => { const p = PROVINCE_BY_NAME.get(w); if (p) out.push({ state: p, words: words.filter((_, j) => j !== i) }); });
  }
  return out;
}

const ca = (index) => ({ list: index.canada });

// What leads: Joseph's Canadian place names when the whole text is one, then
// a province abbreviation among other words ("Hamilton ON").
function canadaLead(index, q, rawWords, words, tier) {
  const lead = [];
  const seen = new Set();
  const push = (a, extra) => { if (a && !seen.has(a.code)) { seen.add(a.code); lead.push({ a, extra }); } };
  for (const p of index.caPlaces) {
    if (p.names.includes(q)) for (const c of p.place.airports) push(index.byCode.get(c), { match: 'place', place: p.place.name });
  }
  const abbr = canadaInterpretations(rawWords, words).find((it) => it.abbr);
  if (abbr && abbr.words.length) for (const a of wordMatches(ca(index), seen, abbr.words, abbr.state, tier, null, DEFAULT_LIMIT)) push(a, { match: 'text' });
  return lead;
}

// Everything else from Canada, below the US results: place names the text
// starts, an exact code (ICAO, then airline), a whole province, every word.
function canadaMatches(index, query, q, raw, rawWords, words, tier, seen, limit) {
  const out = [];
  const add = (a, extra) => { if (a && !seen.has(a.code) && out.length < limit) { seen.add(a.code); out.push(result(a, extra)); } };
  for (const p of index.caPlaces) {
    if (p.names.some((n) => n.startsWith(q))) for (const c of p.place.airports) add(index.byCode.get(c), { match: 'place', place: p.place.name });
  }
  const qc = codeOf(query);
  for (const a of index.canada) if (a.code === qc) add(a, { match: 'icao' });
  for (const a of index.canada) if (a.iata === qc) add(a, { match: 'iata' });
  const province = PROVINCE_BY_NAME.get(raw) || (rawWords.length === 1 && PROVINCE_BY_ABBR.get(raw));
  // A whole province lists its airports and nothing else ("ON" is not the
  // letters inside "Montréal").
  if (province) {
    for (const a of bestFirst(index.canada.filter((x) => x.state === province), tier)) add(a, { match: 'state' });
    return out;
  }
  for (const it of canadaInterpretations(rawWords, words)) {
    if (!it.words.length) continue;
    const hits = wordMatches(ca(index), seen, it.words, it.state, tier, null, limit);
    if (hits.length) { for (const a of hits) add(a, { match: 'text' }); break; }
  }
  return out;
}

// Small typos in Canada, only after the US typos (and only when nothing
// matched exactly anywhere).
function canadaTypos(index, words, tier, seen, limit) {
  const alts = new Map();
  for (const w of words) {
    const lim = MILITARY_WORDS.has(w) ? 0 : typoLimit(w);
    if (!lim || index.canada.some((a) => a.text.includes(w))) continue;
    const set = new Set();
    nearWords(w, lim, index.caDict, set);
    if (set.size) alts.set(w, set);
  }
  if (!alts.size) return [];
  return wordMatches(ca(index), seen, words, null, tier, alts, limit).map((a) => result(a, { match: 'typo' }));
}

// The place list's words, one list per place list (the typo dictionary's second half).
const placeWordCache = new WeakMap();
function placeWords(places, pw) {
  if (!places) return [];
  let w = placeWordCache.get(places);
  if (!w) { w = [...new Set(pw.flatMap((p) => p.words))]; placeWordCache.set(places, w); }
  return w;
}

function typoSearch(index, places, rawWords, words, tier, add, limit) {
  const pw = preparedPlaces(places);
  const alts = new Map();
  for (const w of words) {
    const lim = MILITARY_WORDS.has(w) ? 0 : typoLimit(w);
    if (!lim) continue;
    // Only a word that matched nothing exactly.
    if (index.list.some((a) => a.text.includes(w)) || pw.some((p) => p.words.some((x) => x.startsWith(w)))) continue;
    const set = new Set();
    nearWords(w, lim, index.dict, set);
    nearWords(w, lim, placeWords(places, pw), set);
    if (set.size) alts.set(w, set);
  }
  if (!alts.size) return;
  // Places whose words cover every typed word, a typo standing for its near word.
  for (const p of pw) {
    const ok = words.every((w) => (alts.has(w) ? p.words.some((x) => alts.get(w).has(x)) : p.words.some((x) => x.startsWith(w))));
    if (ok) for (const c of p.place.airports || []) add(index.byCode.get(c), { match: 'place', place: p.place.name, typo: true });
  }
  const seen = new Set();
  for (const it of interpretations(rawWords, words)) {
    if (!it.words.length) continue;
    const hits = wordMatches(index, seen, it.words, it.state, tier, alts, limit);
    if (hits.length) { for (const a of hits) add(a, { match: 'typo' }); break; }
  }
}

// Places outside the lower 48 (foreign-places.json): 'usOutsideLower48' or
// 'foreign' when a run of the typed words is one of them, else null. When
// both lists match, the longer entry wins (WO-4.77): "British Virgin Islands"
// is foreign though "Virgin Islands" is on the US list; on a tie, the US list.
const OUTSIDE_KEYS = ['usOutsideLower48', 'foreign'];
const outsideCache = new WeakMap();
// The four Canadian cities the page now lists (`canadaListed`: Toronto,
// Montreal, Ottawa, Quebec) are foreign only where Canada is not searched
// (the Membership waitlist). WO-4.83.
export function outsideLower48(lists, query, { canada = false } = {}) {
  if (!lists) return null;
  let p = outsideCache.get(lists);
  if (!p) {
    p = Object.fromEntries([...OUTSIDE_KEYS, 'canadaListed'].map((k) => [k, (lists[k] || []).map(normalize)]));
    outsideCache.set(lists, p);
  }
  const q = ` ${normalize(query)} `;
  if (q.trim() === '') return null;
  // canadaListed counts as foreign only where Canada is not searched (WO-4.83).
  const keys = canada ? OUTSIDE_KEYS : [...OUTSIDE_KEYS, 'canadaListed'];
  let best = null;
  let bestLen = 0;
  for (const k of keys) {
    for (const e of p[k]) if (e.length > bestLen && q.includes(` ${e} `)) { best = k === 'canadaListed' ? 'foreign' : k; bestLen = e.length; }
  }
  return best;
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
  // Within one country (WO-4.83): a US airport is never answered with a
  // Canadian one, or the reverse.
  const pool = from.country ? index.canada || [] : index.list;
  let best = null;
  let bestD = Infinity;
  for (const b of pool) {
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
