// The /charter payload helpers and the quick picks. WO-4.70.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { prepareAirports } from '../../../services/airportSearch.js';
import {
  QUICK_PICKS, endForMessage, endForTrip, emptyEnd, shortRunwayText, buildMessage,
  shortRunway, shortRunwayFor, LIGHT_SHORT_RUNWAY_SENTENCE,
} from './charterTrip.js';

const index = prepareAirports(JSON.parse(fs.readFileSync(
  fileURLToPath(new URL('../../../data/airports/lower48-airports-picker.json', import.meta.url)), 'utf8')));

describe('charterTrip', () => {
  it('the quick picks are the picker file\'s TEB, HPN and MMU, and all fit Midsize', () => {
    for (const q of QUICK_PICKS) {
      const a = index.byCode.get(q.code);
      expect(q).toEqual({ code: a.code, name: a.name, city: a.city, state: a.state, runwayFt: a.runwayFt, meetsLight: a.meetsLight, meetsMidsize: a.meetsMidsize });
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

  it('the notice is Joseph\'s sentence, with a thousands comma', () => {
    expect(shortRunwayText({ airport: { name: 'Montauk Airport', runwayFt: 3246 }, nearest: { name: 'Francis S Gabreski Airport', code: 'FOK', distanceNm: 35 } }))
      .toBe('Montauk Airport (3,246 ft runway) is short for a midsize jet. Nearest airport that fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Light jet.');
  });

  it('Light: the logic finds Montauk short and names a light-jet airport; no notice until Joseph\'s words are approved', () => {
    const mtp = { text: '', airport: index.byCode.get('MTP') };
    const n = shortRunwayFor(index, mtp, 'light', null);
    expect(n).toMatchObject({ tier: 'light', airport: { code: 'MTP' } });
    expect(index.byCode.get(n.nearest.code).meetsLight).toBe(true);
    expect(shortRunwayFor(index, { text: '', airport: index.byCode.get('JPX') }, 'light', null)).toBeNull();
    expect(LIGHT_SHORT_RUNWAY_SENTENCE).toBeNull();
    expect(shortRunway(index, mtp, 'light', null)).toBeNull();
    expect(shortRunway(index, mtp, 'midsize', null)).toMatchObject({ tier: 'midsize' });
  });

  it('drops Notes when empty and keeps Return: one-way for a one-way trip', () => {
    const m = buildMessage({ from: emptyEnd('A'), to: emptyEnd('B'), depart: '2027-02-01', ret: '2027-02-05', type: 'one_way', passengers: 2, tier: 'light', notes: '  ' });
    expect(m).toBe('Charter quote request\nFrom: A\nTo: B\nDeparture: 2027-02-01\nReturn: one-way\nPassengers: 2\nAircraft: Light jet');
  });
});
