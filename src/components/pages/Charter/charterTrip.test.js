// The /charter payload helpers and the quick picks. WO-4.70.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { prepareAirports } from '../../../services/airportSearch.js';
import {
  QUICK_PICKS, endForMessage, endForTrip, emptyEnd, shortRunwayText, buildMessage,
  shortRunway, shortRunwayFor, LIGHT_SHORT_RUNWAY_SENTENCE, buildTrip, MIN_PASSENGERS, MAX_PASSENGERS,
  ENDING_CHOOSE_LIGHT, ENDING_CHOOSE_TURBOPROP, TIER_LABEL,
} from './charterTrip.js';

const shippedPlaces = JSON.parse(fs.readFileSync(
  fileURLToPath(new URL('../../../data/airports/places.json', import.meta.url)), 'utf8'));

const index = prepareAirports(JSON.parse(fs.readFileSync(
  fileURLToPath(new URL('../../../data/airports/lower48-airports-picker.json', import.meta.url)), 'utf8')));

describe('charterTrip', () => {
  it('the quick picks are the picker file\'s TEB, HPN and MMU, and all fit Midsize', () => {
    for (const q of QUICK_PICKS) {
      const a = index.byCode.get(q.code);
      expect(q).toEqual({ code: a.code, name: a.name, city: a.city, state: a.state, runwayFt: a.runwayFt, meetsTurboprop: a.meetsTurboprop, meetsLight: a.meetsLight, meetsMidsize: a.meetsMidsize });
      expect(q.meetsMidsize).toBe(true);
    }
    expect(QUICK_PICKS.map((q) => q.code)).toEqual(['TEB', 'HPN', 'MMU']);
  });

  it('formats a chosen end and a typed end', () => {
    const teb = QUICK_PICKS[0];
    expect(endForMessage({ text: 'x', airport: teb })).toBe('TEB (Teterboro, NJ)');
    expect(endForTrip({ text: 'x', airport: teb })).toEqual({ code: 'TEB', text: 'Teterboro Airport, Teterboro, NJ' });
    expect(endForMessage(emptyEnd('  Aspen-ish  '))).toBe('Aspen-ish');
    expect(endForTrip(emptyEnd('Aspen-ish'))).toEqual({ code: null, text: 'Aspen-ish' });
  });

  it('Midsize: Joseph\'s sentence, with a thousands comma; the ending names Turboprop under 3,500 ft and Light jet from 3,500 (WO-4.78)', () => {
    const mtp = index.byCode.get('MTP');
    expect(mtp.runwayFt).toBe(3246);
    expect(shortRunwayText({ airport: mtp, nearest: { name: 'Francis S Gabreski Airport', code: 'FOK', distanceNm: 35 } }))
      .toBe('Montauk Airport (3,246 ft runway) is short for a midsize jet. A nearby airport that fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop.');
    const jpx = index.byCode.get('JPX');
    expect(shortRunwayText({ tier: 'midsize', airport: jpx, nearest: { name: 'Francis S Gabreski Airport', code: 'FOK', distanceNm: 20 } }))
      .toBe('Town of East Hampton Airport (4,255 ft runway) is short for a midsize jet. A nearby airport that fits: Francis S Gabreski Airport (FOK), 20 nm. We will confirm with the operator, or choose Light jet.');
    expect(ENDING_CHOOSE_LIGHT).toBe('We will confirm with the operator, or choose Light jet.');
    expect(ENDING_CHOOSE_TURBOPROP).toBe('We will confirm with the operator, or choose Turboprop.');
  });

  it('Turboprop: no notice anywhere in the file, so no suggested airport (WO-4.78)', () => {
    for (const a of index.list) expect(shortRunway(index, { text: '', airport: a }, 'turboprop', shippedPlaces)).toBeNull();
  });

  it('Turboprop: the request says Aircraft: Turboprop and trip.tier turboprop, with no suggested airport (WO-4.78)', () => {
    const mtp = { text: '', airport: index.byCode.get('MTP') };
    const v = { from: mtp, to: emptyEnd('Boston'), depart: '2027-02-01', ret: '', type: 'one_way', passengers: 3, tier: 'turboprop', notes: '' };
    v.fromNotice = shortRunway(index, mtp, 'turboprop', shippedPlaces);
    v.toNotice = null;
    const msg = buildMessage(v);
    expect(msg).toBe('Charter quote request\nFrom: MTP (Montauk, NY)\nTo: Boston\nDeparture: 2027-02-01\nReturn: one-way\nPassengers: 3\nAircraft: Turboprop');
    expect(msg).not.toMatch(/Suggested airport/);
    const trip = buildTrip(v);
    expect(trip).toMatchObject({ tier: 'turboprop', fromSuggested: null, toSuggested: null });
    expect(TIER_LABEL.turboprop).toBe('Turboprop');
  });

  it('Light: the notice is Joseph\'s light-jet sentence (approved 4:20 PM), ending "or choose Turboprop" (WO-4.78)', () => {
    expect(shortRunwayText({ tier: 'light', airport: { name: 'Montauk Airport', runwayFt: 3246 }, nearest: { name: 'Francis S Gabreski Airport', code: 'FOK', distanceNm: 35 } }))
      .toBe('Montauk Airport (3,246 ft runway) is short for a light jet. A nearby airport that fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop.');
    expect(typeof LIGHT_SHORT_RUNWAY_SENTENCE).toBe('function');
  });

  it('Light: Montauk is short and, with the shipped list, names Gabreski on both tiers; East Hampton fits Light', () => {
    const mtp = { text: '', airport: index.byCode.get('MTP') };
    expect(shortRunwayFor(index, mtp, 'light', null).nearest.code).not.toBe('FOK');
    expect(shortRunway(index, mtp, 'light', shippedPlaces)).toMatchObject({ tier: 'light', nearest: { code: 'FOK', distanceNm: 35, suggested: true } });
    expect(shortRunway(index, mtp, 'midsize', shippedPlaces)).toMatchObject({ tier: 'midsize', nearest: { code: 'FOK', distanceNm: 35, suggested: true } });
    expect(shortRunway(index, { text: '', airport: index.byCode.get('JPX') }, 'light', shippedPlaces)).toBeNull();
  });

  it('the payload clamps passengers to 1 to 8 whatever it is given', () => {
    const base = { from: emptyEnd('A'), to: emptyEnd('B'), depart: '2027-02-01', ret: '', type: 'one_way', tier: 'midsize', notes: '' };
    for (const [given, sent] of [[19, 8], [9, 8], [8, 8], [1, 1], [0, 1], [-3, 1], ['12', 8], [NaN, 1], [undefined, 1]]) {
      expect(buildMessage({ ...base, passengers: given })).toContain(`\nPassengers: ${sent}\n`);
      expect(buildTrip({ ...base, passengers: given }).passengers).toBe(sent);
    }
    expect([MIN_PASSENGERS, MAX_PASSENGERS]).toEqual([1, 8]);
  });

  it('drops Notes when empty and keeps Return: one-way for a one-way trip', () => {
    const m = buildMessage({ from: emptyEnd('A'), to: emptyEnd('B'), depart: '2027-02-01', ret: '2027-02-05', type: 'one_way', passengers: 2, tier: 'light', notes: '  ' });
    expect(m).toBe('Charter quote request\nFrom: A\nTo: B\nDeparture: 2027-02-01\nReturn: one-way\nPassengers: 2\nAircraft: Light jet');
  });
});
