// The Empty Legs feed (WO-4.87): what is kept from an Aviapages record, what
// is never published, and how the build step behaves when things go wrong.
// RAW is the example in Aviapages' own documentation, moved to US airports.
// Nothing here calls Aviapages.

import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import { AIRPORTS, AREAS, MAX_AGE_MS, areaFrom, cleanLeg, currentLegs, legDates, loadFeed, utcMs } from './emptyLegsFeed.js';
import { buildFeed } from '../../scripts/empty-legs.mjs';

const NOW = Date.parse('2027-01-02T12:00:00Z');
const TOKEN = 'secret-token-value';
const ap = (icao, iata, city) => ({ id: 1, name: `${city} Airport`, iata, icao, lid: null, city: { name: city } });
const raw = (over = {}) => ({
  id: 100059, registration_number: 'N123AB', aircraft_type: 'Embraer Legacy 600', company: 'Example Operator',
  from_date_utc: '2027-01-06T02:00', to_date_utc: '2027-01-06T04:00', comment: 'call Bob', price: 11482, currency_code: 'USD',
  converted_prices: { usd: 11482 }, dep_airport: ap('KTEB', 'TEB', 'Teterboro'), arr_airport: ap('KOPF', 'OPF', 'Miami'),
  aircraft: { passengers_max: 13, registration_number: 'N123AB', company: { name: 'Example Operator', contact_email: 'charter@example.com' } },
  aircraft_type_details: { name: 'Embraer Legacy 600', aircraft_class: { name: 'Heavy jet' } }, ...over,
});
const answer = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const fetcher = ({ live = null, pages = [{ results: [raw()], next: null }], status = 200 } = {}) => vi.fn(async (url) => {
  if (String(url).startsWith('https://www.pennjets.com/')) return live ? answer(live) : answer({}, 404);
  return answer(pages[Number(new URL(url).searchParams.get('page') || 1) - 1], status);
});
const api = (f) => f.mock.calls.filter(([u]) => String(u).startsWith('https://api.aviapages.com/'));
const run = async (opts) => { const lines = []; const feed = await buildFeed({ token: TOKEN, now: NOW, log: (l) => lines.push(l), ...opts }); return { feed, lines: lines.join('\n') }; };

describe('a record as the site shows it', () => {
  it('keeps the route, dates, aircraft and seats; never the operator, tail number, price or comment', () => {
    const leg = cleanLeg(raw());
    expect(leg).toEqual({
      id: 100059,
      from: { icao: 'KTEB', code: 'TEB', name: 'Teterboro Airport', city: 'Teterboro' },
      to: { icao: 'KOPF', code: 'OPF', name: 'Miami Airport', city: 'Miami' },
      start: '2027-01-06T02:00:00.000Z', end: '2027-01-06T04:00:00.000Z',
      aircraft: 'Embraer Legacy 600', size: 'Heavy jet', seats: 13,
    });
    expect(JSON.stringify(leg)).not.toMatch(/N123AB|Example Operator|11482|Bob|example\.com/);
  });
  it('drops a record with no destination, no date, or a departure outside the areas; survives missing aircraft', () => {
    expect(cleanLeg(raw({ arr_airport: null }))).toBeNull();
    expect(cleanLeg(raw({ from_date_utc: null }))).toBeNull();
    expect(cleanLeg(raw({ dep_airport: ap('LUKK', 'RMO', 'Chisinau') }))).toBeNull();
    expect(cleanLeg(null)).toBeNull();
    expect(cleanLeg(raw({ aircraft: null, aircraft_type_details: null, aircraft_type: null }))).toMatchObject({ aircraft: null, size: null, seats: null });
  });
  it('reads the zoneless _utc times as UTC and shows the date where the flight leaves from', () => {
    expect(utcMs('2030-01-25T21:45')).toBe(Date.parse('2030-01-25T21:45:00Z'));
    expect(legDates(cleanLeg(raw()))).toBe('Jan 5'); // 9 PM in New Jersey, already the 6th in UTC
    expect(legDates(cleanLeg(raw({ to_date_utc: '2027-01-07T12:00' })))).toBe('Jan 5 to Jan 7');
  });
  it('the areas: unique airports, and only a known ?area= is used', () => {
    expect(new Set(AIRPORTS).size).toBe(AIRPORTS.length);
    for (const a of AREAS) expect(areaFrom(`?utm_source=google&area=${a.id}`)).toBe(a.id);
    expect(areaFrom('?area=ohio')).toBe('');
  });
});

describe('what can be shown now', () => {
  const feed = (legs, fetchedAt = NOW) => ({ fetchedAt: new Date(fetchedAt).toISOString(), legs });
  it('hides flights that have gone and a file that is too old, and sorts by date', () => {
    const gone = cleanLeg(raw({ id: 1, from_date_utc: '2027-01-01T01:00', to_date_utc: '2027-01-01T02:00' }));
    const later = cleanLeg(raw({ id: 2, from_date_utc: '2027-01-09T01:00', to_date_utc: '2027-01-09T02:00' }));
    const soon = cleanLeg(raw({ id: 3 }));
    expect(currentLegs(feed([later, gone, soon]), NOW).map((l) => l.id)).toEqual([3, 2]);
    expect(currentLegs(feed([soon], NOW - MAX_AGE_MS - 1), NOW)).toEqual([]);
    for (const bad of [null, {}, { legs: 'x' }]) expect(currentLegs(bad, NOW)).toEqual([]);
  });
  it('a missing file is no flights, not an error', async () => {
    expect(await loadFeed(async () => answer({}, 404))).toBeNull();
    expect(await loadFeed(async () => { throw new Error('offline'); })).toBeNull();
  });
});

describe('the build step', () => {
  it('no token: nothing is requested and the file is empty', async () => {
    const f = fetcher();
    const { feed } = await run({ token: '', fetchImpl: f });
    expect(f).not.toHaveBeenCalled();
    expect(feed.legs).toEqual([]);
  });
  it('asks for every airport at once, follows pages, and keeps the token out of the file and the log', async () => {
    const f = fetcher({ pages: [{ results: [raw()], next: 'https://elsewhere.example/steal' }, { results: [raw({ id: 2 })], next: null }] });
    const { feed, lines } = await run({ fetchImpl: f });
    expect(feed.legs.map((l) => l.id)).toEqual([100059, 2]);
    expect(api(f)).toHaveLength(2); // the "next" address is never followed, only its page number
    expect(f.mock.calls.some(([u]) => String(u).includes('elsewhere'))).toBe(false);
    expect(new URL(api(f)[0][0]).searchParams.get('dep_airport_code_in')).toBe(AIRPORTS.join(','));
    expect(api(f)[0][1].headers.Authorization).toBe(`Token ${TOKEN}`);
    // The site's own address is asked without the token.
    expect(JSON.stringify(f.mock.calls[0])).not.toContain(TOKEN);
    expect(JSON.stringify(feed) + lines).not.toContain(TOKEN);
    expect(JSON.stringify(feed)).not.toMatch(/N123AB|Example Operator|11482/);
  });
  it('stops at three pages', async () => {
    const f = fetcher({ pages: Array.from({ length: 9 }, (_, i) => ({ results: [raw({ id: i })], next: 'more' })) });
    await run({ fetchImpl: f });
    expect(api(f)).toHaveLength(3);
  });
  it('a recent live file is used again without a request; an older one is kept only if Aviapages fails', async () => {
    const live = (hours) => ({ fetchedAt: new Date(NOW - hours * 3600000).toISOString(), airports: AIRPORTS.join(','), source: 'aviapages', legs: [cleanLeg(raw({ id: 7 }))] });
    const recent = fetcher({ live: live(3) });
    expect((await run({ fetchImpl: recent })).feed.legs[0].id).toBe(7);
    expect(api(recent)).toHaveLength(0);
    expect((await run({ fetchImpl: fetcher({ live: live(12) }) })).feed.legs[0].id).toBe(100059);
    const kept = await run({ fetchImpl: fetcher({ live: live(12), status: 429 }) });
    expect(kept.feed.legs[0].id).toBe(7);
    expect(kept.feed.fetchedAt).toBe(live(12).fetchedAt); // its age is not reset
    expect((await run({ fetchImpl: fetcher({ live: live(60), status: 401 }) })).feed.legs).toEqual([]);
  });
  it('a file written without a token is not mistaken for a recent answer', async () => {
    const f = fetcher({ live: { fetchedAt: new Date(NOW).toISOString(), airports: AIRPORTS.join(','), legs: [] } });
    expect((await run({ fetchImpl: f })).feed.legs).toHaveLength(1);
  });
  it('the token name is not one Vite would put in the browser', () => {
    expect(fs.readFileSync('.github/workflows/deploy.yml', 'utf8')).toContain('AVIAPAGES_TOKEN: ${{ secrets.AVIAPAGES_TOKEN }}');
    expect(fs.readFileSync('.github/workflows/deploy.yml', 'utf8')).not.toMatch(/VITE_\w*AVIAPAGES/);
  });
});
