// The airport search against Joseph's shipped picker file. WO-4.69.
// Each "Done means" search line of his brief is a case here.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  prepareAirports, searchAirports, nearestFitting, checkPlaces, normalize, meetsTier,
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
  it('is Joseph\'s file, byte for byte', () => {
    expect(raw.length).toBe(396837);
    expect(crypto.createHash('sha256').update(raw).digest('hex'))
      .toBe('b805d8484cca74a21ebfcbe6b573f65acc39fdbefdd4e0264525d918e810b0c6');
  });

  it('holds 3,360 airports with unique FAA codes; 2,853 meet Light and 1,726 Midsize', () => {
    expect(index.list).toHaveLength(3360);
    expect(index.byCode.size).toBe(3360);
    expect(index.list.filter((a) => a.meetsLight)).toHaveLength(2853);
    expect(index.list.filter((a) => a.meetsMidsize)).toHaveLength(1726);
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
    expect(codes('Air Force')).toEqual([]);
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

  it('gives each result its code, name, city, state, runway and both tier answers', () => {
    expect(searchAirports(index, 'JPX')[0]).toEqual({
      code: 'JPX', name: 'Town of East Hampton Airport', city: 'East Hampton', state: 'NY',
      runwayFt: 4255, meetsLight: true, meetsMidsize: false, match: 'faa',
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
    expect(normalize('  St. Louis–Lambert ')).toBe('st louis lambert');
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

  it('the shipped place list is valid', () => {
    expect(checkPlaces(index, shippedPlaces)).toEqual([]);
  });
});

describe('nearestFitting', () => {
  it('East Hampton on Midsize suggests Gabreski (FOK), 19 nm; on Light, nothing', () => {
    expect(nearestFitting(index, 'JPX', 'midsize')).toMatchObject({
      code: 'FOK', name: 'Francis S Gabreski Airport', city: 'Westhampton Beach', state: 'NY', distanceNm: 19, suggested: false,
    });
    expect(nearestFitting(index, 'JPX', 'light')).toBeNull();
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
