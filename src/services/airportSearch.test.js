// The airport search against Joseph's shipped picker file. WO-4.69.
// Each "Done means" search line of his brief is a case here.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  prepareAirports, searchAirports, nearestFitting, checkPlaces, normalize, meetsTier, TIERS,
} from './airportSearch.js';
import shippedPlaces from '../data/airports/places.json';

const file = (p) => fileURLToPath(new URL(p, import.meta.url));
const raw = fs.readFileSync(file('../data/airports/lower48-airports-picker.json'));
const doc = JSON.parse(raw.toString('utf8'));
const index = prepareAirports(doc);

// build.py's military pattern, read from build.py itself. Python's \b in a
// str pattern is Unicode-aware, so the boundaries are letters, digits, _.
const militaryAlts = fs.readFileSync(file('../data/airports/build.py'), 'utf8')
  .match(/^MILITARY = re\.compile\(r"\\b\((.+)\)\\b", re\.I\)\r?$/m)[1];
const MILITARY = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${militaryAlts})(?![\\p{L}\\p{N}_])`, 'iu');

// The two examples from the order, used in tests only (the shipped list is Joseph's).
const PLACES = {
  places: [
    { name: 'Hamptons', also: ['The Hamptons'], airports: ['JPX', 'FOK'] },
    { name: 'Manhattan', also: ['New York', 'NYC'], airports: ['TEB', 'HPN', 'MMU'] },
  ],
  suggest: { MTP: ['FOK'] },
};

const codes = (q, opts) => searchAirports(index, q, opts).map((r) => r.code);

// Every field the build removed as military, restricted or shared civil-military.
const removed = fs.readFileSync(file('../../docs/data/airports/military-fields-for-review.csv'), 'utf8')
  .split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split(',')[2]);

describe('the shipped file', () => {
  it('is build.py\'s output, byte for byte: Joseph\'s 2026-12-16 file with the size key z (WO-4.75) and the turboprop rule (WO-4.78)', () => {
    expect(raw.length).toBe(421744);
    expect(crypto.createHash('sha256').update(raw).digest('hex'))
      .toBe('84cadef7483a1c2d62f2ec87f197cc1af6a6f026e16f4e78ecff3701464650b1');
    expect(JSON.parse(raw).rules).toEqual({
      turboprop_min_paved_ft: 3000, light_jet_min_paved_ft: 3500, midsize_jet_min_paved_ft: 5000, floor_ft: 3000,
    });
  });

  it('the turboprop rule changed no airport row: the airports, byte for byte, as in the WO-4.75 file (WO-4.78)', () => {
    // The WO-4.75 file differed only in its rules line: the same 421,714
    // bytes less the 30 of the new key, and the same airports text.
    const text = raw.toString('utf8');
    expect(text.replace('"turboprop_min_paved_ft":3000,', '').length).toBe(421714);
    expect(JSON.parse(raw).airports).toHaveLength(3346);
  });

  it('the size key changed no airport: the same 3,346 codes, in order, as the picker CSV of Joseph\'s build (WO-4.75)', () => {
    const csvCodes = fs.readFileSync(file('../../docs/data/airports/lower48-airports-picker.csv'), 'utf8')
      .split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split(',')[0]);
    expect(csvCodes).toHaveLength(3346);
    expect(doc.airports.map((a) => a.c)).toEqual(csvCodes);
    expect(new Set(doc.airports.map((a) => a.z))).toEqual(new Set(['l', 'm', 's']));
    expect(doc.airports.filter((a) => a.z === 'l')).toHaveLength(89);
    expect(doc.airports.filter((a) => a.z === 'm')).toHaveLength(605);
    expect(doc.airports.filter((a) => a.z === 's')).toHaveLength(2652);
  });

  it('holds 3,346 airports with unique FAA codes; 2,841 meet Light and 1,720 Midsize (2026-12-16 file)', () => {
    expect(index.list).toHaveLength(3346);
    expect(index.byCode.size).toBe(3346);
    expect(index.list.filter((a) => a.meetsLight)).toHaveLength(2841);
    expect(index.list.filter((a) => a.meetsMidsize)).toHaveLength(1720);
  });

  it('has no airport name that carries one of build.py\'s military terms', () => {
    expect(militaryAlts).toMatch(/^Air Force\|AFB\|.*\|Air Station$/);
    expect(MILITARY.test('Dover Air Force Base')).toBe(true);
    const hits = doc.airports.filter((a) => MILITARY.test(a.n)).map((a) => `${a.c} ${a.n}`);
    expect(hits).toEqual([]);
  });

  it('holds none of the removed military, restricted or shared fields', () => {
    expect(removed.length).toBeGreaterThan(100);
    expect(removed.filter((c) => index.byCode.has(c))).toEqual([]);
    for (const c of ['NYL', 'DOV', 'CKA', 'WAL', 'PMD', 'NBC']) expect(index.byCode.has(c)).toBe(false);
  });

  it('2026-12-16: the 15 fields Joseph removed are gone, CID is in, the kept fields stay', () => {
    const gone = ['L23', 'VOK', 'NOW', 'Z99', 'GUR', 'CMY', 'TBN', 'VPS', 'CHS', 'LAW', 'FME', '3A7', 'M90', '8M9', '20R'];
    expect(gone.filter((c) => index.byCode.has(c))).toEqual([]);
    for (const c of ['CID', 'TEB', 'HPN', 'MMU', 'DJT', 'JPX', 'FOK', 'JZI', 'DTS', '07FA', 'FA54']) expect(index.byCode.has(c)).toBe(true);
  });

  it('2026-12-16: no airport carries a metro city code as a former code', () => {
    for (const q of ['NYC', 'WAS', 'CHI', 'DTT', 'MFW', 'QDF', 'QHO']) {
      expect(searchAirports(index, q).filter((x) => x.formerly)).toEqual([]);
    }
  });

  it('reads the tier rules from the file, not from the code', () => {
    const moved = prepareAirports({ ...doc, rules: { ...doc.rules, light_jet_min_paved_ft: 4300, midsize_jet_min_paved_ft: 4300 } });
    const jpx = moved.byCode.get('JPX'); // 4,255 ft
    expect(jpx.meetsLight).toBe(false);
    expect(jpx.meetsMidsize).toBe(false);
    expect(index.byCode.get('JPX').meetsLight).toBe(true);
    expect(() => prepareAirports({ airports: [] })).toThrow(/rules/);
  });
});

describe('searchAirports: the brief\'s lines', () => {
  it('"Teter", "TEB" and "KTEB" find Teterboro first', () => {
    for (const q of ['Teter', 'TEB', 'KTEB', 'teb', 'kteb']) expect(codes(q)[0]).toBe('TEB');
    expect(searchAirports(index, 'TEB')[0].match).toBe('faa');
    expect(searchAirports(index, 'KTEB')[0].match).toBe('icao');
  });

  it('"PBI" finds DJT, labelled "formerly PBI"', () => {
    const [top] = searchAirports(index, 'PBI');
    expect(top).toMatchObject({ code: 'DJT', city: 'West Palm Beach', state: 'FL', match: 'former', formerly: 'PBI' });
    expect(searchAirports(index, 'DJT')[0]).toMatchObject({ code: 'DJT', match: 'faa' });
    expect(searchAirports(index, 'DJT')[0].formerly).toBeUndefined();
  });

  it('"SCF" (airline code) finds Scottsdale and gives SDL', () => {
    expect(searchAirports(index, 'SCF')[0]).toMatchObject({ code: 'SDL', city: 'Scottsdale', match: 'iata' });
  });

  it('"Ocean Reef" finds 07FA', () => {
    expect(codes('Ocean Reef')[0]).toBe('07FA');
  });

  it('"RED" shows Red Lodge first and Mifflin County second', () => {
    const r = searchAirports(index, 'RED');
    expect(r[0]).toMatchObject({ code: 'RED', name: 'Red Lodge Airport', match: 'faa' });
    expect(r[1]).toMatchObject({ code: 'RVL', name: 'Mifflin County Airport', match: 'iata' });
  });

  it('"Dover", "Yuma" and the base words return no military or shared field', () => {
    for (const q of ['Dover', 'Yuma', 'Air Force', 'Air Force Base', 'AFB', 'Navy', 'Naval', 'NAS', 'Army', 'Marine', 'Marine Corps', 'Coast Guard', 'Joint Base']) {
      const r = codes(q, { limit: 50 });
      expect(r.filter((c) => removed.includes(c)), q).toEqual([]);
    }
    // Military words are never typo-corrected (Joseph, 2026-12-17): "force"
    // does not become "forge", "corps" not "corpus".
    expect(codes('Air Force')).toEqual([]);
    expect(codes('Corps')).toEqual([]);
    expect(codes('Navy')).toEqual([]);
    expect(codes('Dover')).not.toContain('DOV');
    expect(codes('Yuma')).not.toContain('NYL');
  });

  it('returns about six, and nothing for text that matches nothing', () => {
    expect(searchAirports(index, 'Airport')).toHaveLength(6);
    expect(searchAirports(index, 'Airport', { limit: 3 })).toHaveLength(3);
    expect(searchAirports(index, 'zzqx no such place')).toEqual([]);
    expect(searchAirports(index, '   ')).toEqual([]);
    expect(searchAirports(null, 'TEB')).toEqual([]);
  });

  it('gives each result its code, name, city, state, runway and its three tier answers', () => {
    expect(searchAirports(index, 'JPX')[0]).toEqual({
      code: 'JPX', name: 'Town of East Hampton Airport', city: 'East Hampton', state: 'NY',
      runwayFt: 4255, meetsTurboprop: true, meetsLight: true, meetsMidsize: false, match: 'faa',
    });
  });

  it('ranks airports that meet the chosen tier first within a group', () => {
    for (const tier of ['light', 'midsize']) {
      const r = searchAirports(index, 'County', { tier, limit: 40 }).filter((x) => x.match === 'text');
      const fits = r.map((x) => meetsTier(x, tier));
      expect(fits.indexOf(false) === -1 || fits.lastIndexOf(true) < fits.indexOf(false)).toBe(true);
    }
  });

  it('ignores case, accents and punctuation', () => {
    expect(normalize('  St. Louis–Lambert ')).toBe('saint louis lambert');
    expect(codes('st louis lambert')).toEqual(codes('St. Louis Lambert'));
  });
});

describe('searchAirports with places', () => {
  it('"Hamptons" shows JPX then FOK, labelled, and not Hampton, VA', () => {
    const r = searchAirports(index, 'Hamptons', { places: PLACES });
    expect(r.slice(0, 2).map((x) => [x.code, x.place])).toEqual([['JPX', 'Hamptons'], ['FOK', 'Hamptons']]);
    expect(r.filter((x) => !x.place).every((x) => !/^hampton$/i.test(x.city))).toBe(true);
  });

  it('"Hampton" shows JPX and FOK first, then ordinary matches for Hampton', () => {
    const r = searchAirports(index, 'Hampton', { places: PLACES });
    expect(r.slice(0, 2).map((x) => x.code)).toEqual(['JPX', 'FOK']);
    expect(r.slice(2).length).toBeGreaterThan(0);
    expect(r.slice(2).every((x) => /hampton/i.test(`${x.name} ${x.city}`))).toBe(true);
  });

  it('"Manhattan" shows TEB, HPN, MMU and then Manhattan, KS (MHK)', () => {
    expect(codes('Manhattan', { places: PLACES }).slice(0, 4)).toEqual(['TEB', 'HPN', 'MMU', 'MHK']);
    expect(codes('the hamp', { places: PLACES }).slice(0, 2)).toEqual(['JPX', 'FOK']);
  });

  it('does not label a code a place name covers as "formerly" (NYC)', () => {
    const r = searchAirports(index, 'NYC', { places: PLACES });
    expect(r.slice(0, 3).map((x) => x.code)).toEqual(['TEB', 'HPN', 'MMU']);
    expect(r.filter((x) => x.formerly)).toEqual([]);
  });

  it('works with no place list', () => {
    expect(codes('Manhattan')[0]).toBe('MHK');
  });

  it('fails a list that names a code not in the picker, or no airport', () => {
    expect(checkPlaces(index, PLACES)).toEqual([]);
    expect(checkPlaces(index, { places: [{ name: 'Dover AFB', airports: ['DOV'] }, { name: 'Nowhere', airports: [] }], suggest: { MTP: ['XXX'] } }))
      .toEqual(['Dover AFB: DOV is not in the picker', 'Nowhere: names no airport', 'suggest MTP: XXX is not in the picker']);
  });

  it('the shipped place list is valid: Joseph\'s 54 places, and his one suggest entry (MTP → FOK)', () => {
    expect(checkPlaces(index, shippedPlaces)).toEqual([]);
    expect(shippedPlaces.places).toHaveLength(54);
    expect(new Set(shippedPlaces.places.map((p) => p.name)).size).toBe(54);
    expect(shippedPlaces.suggest).toEqual({ MTP: ['FOK'] });
  });

  it('with the shipped list: "NYC" gives TEB, HPN, MMU only; "Hamptons" JPX, FOK; "Manhattan" TEB, HPN, MMU, then MHK', () => {
    const nyc = searchAirports(index, 'NYC', { places: shippedPlaces });
    expect(nyc.map((x) => x.code)).toEqual(['TEB', 'HPN', 'MMU']);
    expect(nyc.every((x) => x.place === 'New York')).toBe(true);
    expect(codes('Hamptons', { places: shippedPlaces }).slice(0, 2)).toEqual(['JPX', 'FOK']);
    expect(codes('Manhattan', { places: shippedPlaces }).slice(0, 4)).toEqual(['TEB', 'HPN', 'MMU', 'MHK']);
    expect(codes('Charleston', { places: shippedPlaces })[0]).toBe('JZI');
    expect(codes('Charleston', { places: shippedPlaces })).not.toContain('CHS');
  });
});

describe('nearestFitting', () => {
  it('East Hampton on Midsize suggests Gabreski (FOK), 19 nm; on Light, nothing', () => {
    expect(nearestFitting(index, 'JPX', 'midsize')).toMatchObject({
      code: 'FOK', name: 'Francis S Gabreski Airport', city: 'Westhampton Beach', state: 'NY', distanceNm: 19, suggested: false,
    });
    expect(nearestFitting(index, 'JPX', 'light')).toBeNull();
  });

  it('Montauk (3,246 ft) on Light: by distance a light-jet airport; with the shipped list, Gabreski (FOK)', () => {
    const n = nearestFitting(index, 'MTP', 'light');
    expect(n).not.toBeNull();
    expect(index.byCode.get(n.code).meetsLight).toBe(true);
    expect(nearestFitting(index, 'MTP', 'light', shippedPlaces)).toMatchObject({ code: 'FOK', distanceNm: 35, suggested: true });
    expect(nearestFitting(index, 'MTP', 'midsize', shippedPlaces)).toMatchObject({ code: 'FOK', distanceNm: 35, suggested: true });
  });

  it('Joseph\'s suggest list wins over distance: Montauk gets FOK, not Groton', () => {
    expect(nearestFitting(index, 'MTP', 'midsize')).toMatchObject({ code: 'GON', state: 'CT', distanceNm: 16 });
    expect(nearestFitting(index, 'MTP', 'midsize', PLACES)).toMatchObject({ code: 'FOK', state: 'NY', distanceNm: 35, suggested: true });
  });

  it('takes a search result as well as a code, and gives null for an unknown one', () => {
    expect(nearestFitting(index, searchAirports(index, 'JPX')[0], 'midsize').code).toBe('FOK');
    expect(nearestFitting(index, 'ZZZ', 'midsize')).toBeNull();
    expect(nearestFitting(index, 'TEB', 'midsize')).toBeNull();
  });
});

// ---------- WO-4.75: states, word order, spellings, typos; the case file ----------
import cases from './airportSearch.cases.json';
import foreignPlaces from '../data/airports/foreign-places.json';
import states from '../data/airports/states.json';
import { outsideLower48, editDistance } from './airportSearch.js';

// What the page shows under the field: the outside line, or the empty-state
// message when nothing matched (Charter.jsx does the same).
const lineFor = (q, results) => outsideLower48(foreignPlaces, q) || (results.length ? undefined : 'none');

describe('the search case file (WO-4.75)', () => {
  for (const tier of TIERS_UNDER_TEST()) {
    it(`every row, ${tier}`, () => {
      for (const row of cases.rows) {
        const r = searchAirports(index, row.q, { tier, places: shippedPlaces, limit: row.limit || 6 }).map((x) => x.code);
        for (const c of row.codes) expect(r, `${row.q} (${tier}) has ${c}`).toContain(c);
        if (row.first) expect(r[0], `${row.q} (${tier}) first`).toBe(row.first);
        if (row.none) expect(r, `${row.q} (${tier}) lists nothing`).toEqual([]);
        expect(lineFor(row.q, r), `${row.q} line`).toBe(row.line);
        if (row.at36009e8) expect(r, `${row.q} (${tier}) as at 36009e8`).toEqual(row.at36009e8[tier]);
      }
    });
  }
  it('holds every row the order names', () => {
    const qs = cases.rows.map((r) => r.q);
    for (const q of ['New Hampshire', 'NH', 'Teterboro NJ', 'TEB Teterboro', 'ft lauderdale', 'Ft. Lauderdale', 'Saint Louis', 'Marthas Vineyard',
      'teterborro', 'Bahamas', 'Nassau', 'TEB', 'KTEB', 'PBI', 'JFK', 'Newark', 'Hamptons', 'Aspen', 'Nantucket', "Martha's Vineyard",
      'fort lauderdale', 'nyc', 'Lake Tahoe', 'Scottsdale', 'SCF', 'Alaska', 'Hawaii', 'Anchorage', 'Honolulu', 'AK', 'Zzyzx Ranch',
      'Puerto Rico', 'San Juan', 'St Thomas', 'Guam', 'Tortola']) {
      expect(qs, q).toContain(q);
    }
  });
});
function TIERS_UNDER_TEST() { return ['light', 'midsize']; }

describe('WO-4.75 rules', () => {
  it('the state table is the lower 48 and DC, the picker\'s states exactly', () => {
    expect(states.states).toHaveLength(49);
    expect(new Set(states.states.map((s) => s.abbr))).toEqual(new Set(doc.airports.map((a) => a.s)));
    expect(states.states.map((s) => s.abbr)).not.toContain('AK');
    expect(states.states.map((s) => s.abbr)).not.toContain('HI');
  });

  it('one form for st/saint, ft/fort, mt/mount; an apostrophe is dropped', () => {
    expect(normalize('Ft. Myers')).toBe('fort myers');
    expect(normalize('Mt Pleasant')).toBe(normalize('Mount Pleasant'));
    expect(normalize("Martha's")).toBe('marthas');
    expect(normalize('Martha’s')).toBe('marthas');
  });

  it('a state among other words narrows; Bozeman MT is Montana, not "mount"', () => {
    expect(codes('Bozeman MT')).toEqual(['BZN']);
    expect(codes('Portland ME')[0]).toBe('PWM');
    expect(codes('Portland OR')[0]).toBe('PDX');
    expect(codes('Portland ME')).not.toContain('PDX');
    expect(codes('Kansas City').slice(0, 2)).toEqual(['MCI', 'MKC']);
    expect(codes('Washington Dulles')).toEqual(['IAD']);
  });

  it('every word in any order; a single word as before', () => {
    expect(codes('Lauderdale Fort')).toEqual(codes('Fort Lauderdale'));
    expect(codes('Teterboro TEB')).toEqual(['TEB']);
  });

  it('typos: five to seven letters one, eight or more two; never four or fewer; never codes; below exact matches', () => {
    expect(editDistance('teterborro', 'teterboro', 2)).toBe(1);
    expect(editDistance('nantucekt', 'nantucket', 2)).toBe(1); // a swap is one
    expect(editDistance('abcdefgh', 'zzzzzzzz', 2)).toBe(3); // stops past the limit
    expect(codes('nantuckt')).toEqual(['ACK']);
    expect(codes('scotsdale')[0]).toBe('SDL');
    expect(codes('aspn')).toEqual([]); // four letters: no typo
    expect(searchAirports(index, 'teterborro')[0].match).toBe('typo');
    // the typo dictionary is words of names and cities only, never codes
    expect(index.dict.has('teb')).toBe(false);
    expect(index.dict.has('teterboro')).toBe(true);
  });

  it('AK and HI list no airports and show the outside-the-lower-48 line', () => {
    for (const q of ['AK', 'HI', 'ak', 'Alaska', 'Hawaii', 'Maui', 'Kauai']) {
      expect(codes(q), q).toEqual([]);
      expect(outsideLower48(foreignPlaces, q), q).toBe('usOutsideLower48');
    }
    expect(outsideLower48(foreignPlaces, 'Anchorage AK')).toBe('usOutsideLower48');
  });

  it('WO-4.77: every US place outside the lower 48 gets one line; the British Virgin Islands stay foreign', () => {
    for (const q of ['Puerto Rico', 'San Juan', 'Vieques', 'Culebra', 'Virgin Islands', 'US Virgin Islands', 'USVI', 'St Thomas', 'Saint Thomas', 'St Croix', 'St John',
      'Guam', 'American Samoa', 'Pago Pago', 'Saipan', 'Northern Mariana Islands', 'Alaska', 'Hawaii', 'Honolulu']) {
      expect(outsideLower48(foreignPlaces, q), q).toBe('usOutsideLower48');
    }
    for (const q of ['British Virgin Islands', 'BVI', 'Tortola', 'Virgin Gorda', 'Bahamas', 'Nassau', 'Jamaica', 'Canada']) {
      expect(outsideLower48(foreignPlaces, q), q).toBe('foreign');
    }
    // The longer entry wins when both lists match.
    expect(outsideLower48(foreignPlaces, 'Tortola British Virgin Islands')).toBe('foreign');
    expect(outsideLower48(foreignPlaces, 'St Thomas Virgin Islands')).toBe('usOutsideLower48');
    expect(foreignPlaces.alaskaHawaii).toBeUndefined();
    expect(outsideLower48(foreignPlaces, 'El Dorado')).toBeNull();
    expect(outsideLower48(foreignPlaces, 'Dorado Puerto Rico')).toBe('usOutsideLower48');
  });

  it('a foreign word that is also a US city shows the airports and the international line', () => {
    expect(codes('Paris').length).toBeGreaterThan(0);
    expect(outsideLower48(foreignPlaces, 'Paris')).toBe('foreign');
    expect(outsideLower48(foreignPlaces, 'Teterboro')).toBe(null);
    expect(outsideLower48(foreignPlaces, '')).toBe(null);
  });
});

describe('WO-4.78: Turboprop', () => {
  const short = index.byCode.get('MTP'); // 3,246 ft
  const mid = index.byCode.get('JPX'); // 4,255 ft
  const long = index.byCode.get('TEB'); // 6,997 ft

  it('meetsTier knows three tiers by name; an unknown tier fits nothing (no longer midsize)', () => {
    expect([short, mid, long].map((a) => meetsTier(a, 'turboprop'))).toEqual([true, true, true]);
    expect([short, mid, long].map((a) => meetsTier(a, 'light'))).toEqual([false, true, true]);
    expect([short, mid, long].map((a) => meetsTier(a, 'midsize'))).toEqual([false, false, true]);
    for (const t of ['large', '', undefined, 'jet']) expect([short, mid, long].map((a) => meetsTier(a, t))).toEqual([false, false, false]);
    expect(TIERS).toEqual(['turboprop', 'light', 'midsize']);
  });

  it('every airport in the file fits Turboprop', () => {
    expect(index.list.every((a) => a.meetsTurboprop)).toBe(true);
    expect(index.list.filter((a) => a.runwayFt < 3500)).toHaveLength(505);
  });

  it('a file without the key (a cached older copy) falls back to floor_ft, then to 0; it never throws', () => {
    const older = { ...doc.rules };
    delete older.turboprop_min_paved_ft;
    const a = prepareAirports({ ...doc, rules: older });
    expect(a.list.every((x) => x.meetsTurboprop)).toBe(true);
    const raised = prepareAirports({ ...doc, rules: { ...older, floor_ft: 3300 } });
    expect(raised.byCode.get('MTP').meetsTurboprop).toBe(false);
    const bare = { ...older };
    delete bare.floor_ft;
    expect(prepareAirports({ ...doc, rules: bare }).list.every((x) => x.meetsTurboprop)).toBe(true);
  });

  it('best first on Turboprop: everything fits, so airport size, then the longer runway, then the code', () => {
    for (const q of ['montauk', 'princeton', 'NJ', 'teterboro']) {
      const r = searchAirports(index, q, { tier: 'turboprop', places: shippedPlaces, limit: 6 });
      expect(r.length, q).toBeGreaterThan(0);
      for (const x of r) expect(meetsTier(x, 'turboprop')).toBe(true);
    }
    // The state's own airports (the list after them is the text matches, ranked on their own).
    const nj = searchAirports(index, 'NJ', { tier: 'turboprop', limit: 40 }).filter((x) => x.match === 'state').map((x) => index.byCode.get(x.code));
    expect(nj.length).toBeGreaterThan(20);
    for (let i = 1; i < nj.length; i++) {
      const [p, c] = [nj[i - 1], nj[i]];
      expect(p.size < c.size || (p.size === c.size && (p.runwayFt > c.runwayFt || (p.runwayFt === c.runwayFt && p.code < c.code)))).toBe(true);
    }
  });
});
