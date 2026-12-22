// WO-4.83: twelve Canadian airports on /charter, from their own file, below
// the US results; the US search unchanged; the Membership field US only.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { prepareAirports, prepareCanada, combineAirports, searchAirports, outsideLower48, nearestFitting, meetsTier } from './airportSearch.js';
import places from '../data/airports/places.json';
import foreignPlaces from '../data/airports/foreign-places.json';
import caDoc from '../data/airports/canada-airports.json';
import cases from './airportSearch.cases.json';

const file = (p) => fileURLToPath(new URL(p, import.meta.url));
const usDoc = JSON.parse(fs.readFileSync(file('../data/airports/lower48-airports-picker.json'), 'utf8'));
const us = prepareAirports(usDoc);
const index = combineAirports(us, prepareCanada(caDoc));
const codes = (q, opts = {}) => searchAirports(index, q, { tier: 'midsize', places, canada: true, ...opts }).map((r) => r.code);
const usOnly = (q, opts = {}) => searchAirports(index, q, { tier: 'midsize', places, ...opts }).map((r) => r.code);
const TWELVE = ['CYUL', 'CYHU', 'CYMX', 'CYQB', 'CYFJ', 'CZBM', 'CYSC', 'CYND', 'CYOW', 'CYYZ', 'CYQA', 'CYHM'];
const isCa = (c) => TWELVE.includes(c);

describe('the Canadian file (WO-4.83)', () => {
  it('holds the twelve Joseph kept, not Charlevoix or Trois-Rivières', () => {
    expect(new Set(caDoc.airports.map((a) => a.c))).toEqual(new Set(TWELVE));
    expect(caDoc.airports.map((a) => a.c)).not.toContain('CYML');
    expect(caDoc.airports.map((a) => a.c)).not.toContain('CYRQ');
  });

  it('its runway rules are the US file\'s, so it can stand alone', () => {
    expect(caDoc.rules).toEqual(usDoc.rules);
  });

  it('no code of the twelve (ICAO or airline) is any US airport\'s code of any kind', () => {
    const usCodes = new Set(usDoc.airports.flatMap((a) => [a.c, a.t, a.i, ...(a.a || [])].filter(Boolean)));
    for (const a of caDoc.airports) { expect(usCodes.has(a.c), a.c).toBe(false); expect(usCodes.has(a.t), a.t).toBe(false); }
  });

  it('all twelve meet the midsize rule, so none triggers a notice itself (Bromont exactly 5,000 ft)', () => {
    for (const a of index.canada) expect(meetsTier(a, 'midsize'), a.code).toBe(true);
    expect(index.byCode.get('CZBM').runwayFt).toBe(5000);
  });

  it('Joseph\'s place names, minus the two he left out', () => {
    expect(Object.fromEntries(caDoc.places.map((p) => [p.name, p.airports]))).toEqual({
      'Montréal': ['CYUL', 'CYHU', 'CYMX'], 'Québec': ['CYQB'], 'Mont-Tremblant': ['CYFJ'],
      'Eastern Townships': ['CZBM', 'CYSC'], 'Ottawa': ['CYOW', 'CYND'], 'Toronto': ['CYYZ', 'CYHM'],
    });
  });
});

describe('searching with Canada', () => {
  it('Montreal, Montréal, Dorval, YUL, CYUL, Tremblant, Eastern Townships', () => {
    expect(codes('Montreal')).toEqual(['CYUL', 'CYHU', 'CYMX']);
    expect(codes('Montréal')).toEqual(['CYUL', 'CYHU', 'CYMX']);
    expect(codes('Dorval')).toEqual(['CYUL']);
    expect(codes('YUL')).toEqual(['CYUL']);
    expect(codes('CYUL')).toEqual(['CYUL']);
    expect(codes('Tremblant')).toEqual(['CYFJ']);
    expect(codes('Eastern Townships')).toEqual(['CZBM', 'CYSC']);
  });

  it('a Canadian result shows and stores its ICAO code and its country', () => {
    const r = searchAirports(index, 'YUL', { places, canada: true })[0];
    expect(r).toMatchObject({ code: 'CYUL', name: 'Montréal-Trudeau International', city: 'Montréal', state: 'QC', country: 'Canada', customs: 'full' });
  });

  it('Ottawa and Toronto lead with Canada (Joseph\'s place names); Hamilton puts Hamilton, ON under the US six', () => {
    expect(codes('Ottawa').slice(0, 2)).toEqual(['CYOW', 'CYND']);
    expect(codes('Ottawa').slice(2)).toEqual(usOnly('Ottawa').slice(0, 4));
    expect(codes('Toronto')).toEqual(['CYYZ', 'CYHM']);
    expect(codes('Hamilton').slice(0, 6)).toEqual(usOnly('Hamilton'));
    expect(codes('Hamilton')[6]).toBe('CYHM');
  });

  it('provinces work as state words: "Hamilton ON" narrows; "Ontario" still offers Ontario, California first; QC and ON alone list their airports', () => {
    expect(codes('Hamilton ON')[0]).toBe('CYHM');
    expect(codes('Ontario')[0]).toBe('ONT');
    expect(codes('Ontario').slice(0, usOnly('Ontario').length)).toEqual(usOnly('Ontario'));
    expect(codes('ON').slice(0, 6)).toEqual(usOnly('ON'));
    expect(codes('ON').filter(isCa).sort()).toEqual(['CYHM', 'CYOW', 'CYQA', 'CYYZ']);
    expect(codes('QC').sort()).toEqual(['CYFJ', 'CYHU', 'CYMX', 'CYND', 'CYQB', 'CYSC', 'CYUL', 'CZBM']);
    expect(codes('Quebec')[0]).toBe('CYQB');
    expect(codes('Québec')).toEqual(codes('Quebec'));
  });

  it('"Canada" lists the twelve with the international line beneath; Bahamas and London are unchanged', () => {
    expect(codes('Canada').sort()).toEqual([...TWELVE].sort());
    expect(outsideLower48(foreignPlaces, 'Canada', { canada: true })).toBe('foreign');
    expect(codes('Bahamas')).toEqual([]);
    expect(outsideLower48(foreignPlaces, 'Bahamas', { canada: true })).toBe('foreign');
    expect(codes('London')).toEqual(usOnly('London'));
    expect(outsideLower48(foreignPlaces, 'London', { canada: true })).toBe('foreign');
  });

  it('Toronto, Montreal, Ottawa and Quebec are off the international line on /charter', () => {
    for (const q of ['Toronto', 'Montreal', 'Ottawa', 'Quebec']) expect(outsideLower48(foreignPlaces, q, { canada: true }), q).toBeNull();
    for (const q of ['Vancouver', 'Calgary', 'Halifax']) expect(outsideLower48(foreignPlaces, q, { canada: true }), q).toBe('foreign');
  });

  it('Bagotville, Charlevoix and Trois-Rivières offer no Canadian airport; Trenton gives its US airports only', () => {
    for (const q of ['Bagotville', 'Charlevoix', 'Trois-Rivieres', 'Trois-Rivières']) expect(codes(q).filter(isCa), q).toEqual([]);
    expect(codes('Charlevoix')).toEqual(usOnly('Charlevoix'));
    expect(codes('Trenton')).toEqual(usOnly('Trenton'));
  });

  it('a typo offers Canada only after US matches, and only when nothing matched exactly', () => {
    expect(codes('Montrel')).toContain('CYUL');
    expect(codes('teterborro')[0]).toBe('TEB');
    expect(codes('teterborro')).toEqual(usOnly('teterborro'));
  });
});

describe('US searches do not change (WO-4.83 item 4)', () => {
  // The first six, with Canada and without, for every row of the case file and
  // every US airport's code and city. The only differences allowed: Joseph's
  // Canadian place names typed whole (Ottawa, Toronto, Quebec...) and a
  // province abbreviation among other words ("Hamilton ON"), which lead.
  const leads = (q) => /\b(qc|on)\b/i.test(q.trim().split(/\s+/).length > 1 ? q : '') ||
    caDoc.places.some((p) => [p.name, ...p.also].some((n) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() === q.trim().toLowerCase()));
  // Every US airport's code and city is swept in the report's evidence (about
  // 6,000 searches, too slow for the suite); here, every 25th.
  it('the case file, and every 25th US airport\'s code and city: the first six identical', () => {
    const qs = new Set(cases.rows.map((r) => r.q));
    usDoc.airports.forEach((a, i) => { if (i % 25 === 0) { qs.add(a.c); if (a.m) qs.add(a.m); } });
    const changed = [];
    for (const q of qs) {
      const before = usOnly(q);
      const after = codes(q).slice(0, before.length);
      if (JSON.stringify(after) !== JSON.stringify(before) && !leads(q)) changed.push(q);
    }
    expect(changed).toEqual([]);
  }, 60000); // about 1,000 searches: past the 5 s default on a busy machine
});

describe('the Membership field stays US only', () => {
  it('without canada: no Canadian airport, and the four cities still get the international line', () => {
    for (const q of ['Montreal', 'Toronto', 'CYUL', 'YUL', 'Canada', 'QC']) expect(usOnly(q).filter(isCa), q).toEqual([]);
    for (const q of ['Toronto', 'Montreal', 'Ottawa', 'Quebec']) expect(outsideLower48(foreignPlaces, q), q).toBe('foreign');
  });
});

describe('the nearest-airport suggestion stays within one country', () => {
  const short = {
    ...caDoc,
    airports: [...caDoc.airports, { c: 'CZZZ', t: '', n: 'Test Short', m: 'Lacolle', s: 'QC', la: 45.05, lo: -73.37, r: 3000, x: [], customs: 'limited' }],
  };
  const ix = combineAirports(us, prepareCanada(short));
  it('a short Canadian airport near the border is answered with a Canadian one', () => {
    const n = nearestFitting(ix, 'CZZZ', 'midsize');
    expect(TWELVE).toContain(n.code);
  });
  it('a US airport is never answered with a Canadian one (Massena, NY, near Ontario and Quebec)', () => {
    const northern = usDoc.airports.filter((a) => a.la > 44.5 && a.lo > -76 && a.lo < -72 && a.r < 5000).map((a) => a.c);
    expect(northern.length).toBeGreaterThan(0);
    for (const c of northern) {
      const n = nearestFitting(ix, c, 'midsize', places);
      if (n) expect(isCa(n.code), c).toBe(false);
    }
  });
});
