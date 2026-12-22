// Loading the airport file: once, never in the way, harmless when it fails. WO-4.69.

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadAirports, loadAirportsWhenIdle, airportIndex, places, resetAirportsForTest } from './airportData.js';

const DOC = {
  rules: { light_jet_min_paved_ft: 3500, midsize_jet_min_paved_ft: 5000, floor_ft: 3000 },
  airports: [{ c: 'TEB', n: 'Teterboro Airport', m: 'Teterboro', s: 'NJ', la: 40.85, lo: -74.06, r: 7000 }],
};
const CA = {
  rules: { turboprop_min_paved_ft: 3000, light_jet_min_paved_ft: 3500, midsize_jet_min_paved_ft: 5000, floor_ft: 3000 },
  places: [{ name: 'Montréal', also: ['Montreal'], airports: ['CYUL'] }],
  airports: [{ c: 'CYUL', t: 'YUL', n: 'Montréal-Trudeau International', m: 'Montréal', s: 'QC', la: 45.47, lo: -73.74, r: 11000, x: [], customs: 'full' }],
};
// The US file at any URL but Canada's; Canada's at a URL naming it.
const isCa = (url) => /canada/.test(String(url));
const ok = () => vi.fn(async (url) => ({ ok: true, status: 200, json: async () => (isCa(url) ? CA : DOC) }));

beforeEach(() => resetAirportsForTest());

describe('loadAirports', () => {
  it('fetches each file once, however many fields ask', async () => {
    const fetchImpl = ok();
    const [a, b] = await Promise.all([loadAirports({ fetchImpl, url: '/a.json', caUrl: '/canada.json' }), loadAirports({ fetchImpl, url: '/a.json', caUrl: '/canada.json' })]);
    await loadAirports({ fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl).toHaveBeenCalledWith('/a.json');
    expect(fetchImpl).toHaveBeenCalledWith('/canada.json');
    expect(a).toBe(b);
    expect(airportIndex().byCode.get('TEB').meetsMidsize).toBe(true);
    expect(airportIndex().byCode.get('CYUL').country).toBe('Canada');
  });

  it('gives null, never throws, when neither file arrives, and tries again later', async () => {
    const down = vi.fn(async () => ({ ok: false, status: 503 }));
    await expect(loadAirports({ fetchImpl: down })).resolves.toBeNull();
    const offline = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
    await expect(loadAirports({ fetchImpl: offline })).resolves.toBeNull();
    expect(airportIndex()).toBeNull();
    const fetchImpl = ok();
    expect((await loadAirports({ fetchImpl })).list).toHaveLength(1);
  });

  it('WO-4.83: the US file alone works when Canada\'s fails, as before', async () => {
    const fetchImpl = vi.fn(async (url) => (isCa(url) ? { ok: false, status: 404 } : { ok: true, status: 200, json: async () => DOC }));
    const ix = await loadAirports({ fetchImpl });
    expect(ix.list).toHaveLength(1);
    expect(ix.canada).toEqual([]);
    expect(ix.byCode.has('CYUL')).toBe(false);
  });

  it('WO-4.83: Canada alone works when the US file fails', async () => {
    const fetchImpl = vi.fn(async (url) => (isCa(url) ? { ok: true, status: 200, json: async () => CA } : { ok: false, status: 503 }));
    const ix = await loadAirports({ fetchImpl });
    expect(ix.list).toEqual([]);
    expect(ix.canada.map((a) => a.code)).toEqual(['CYUL']);
    expect(ix.rules.midsize_jet_min_paved_ft).toBe(5000);
  });

  it('points at the files Vite emits on the site\'s own origin, not the CRM', async () => {
    const fetchImpl = ok();
    await loadAirports({ fetchImpl });
    const urls = fetchImpl.mock.calls.map((c) => String(c[0]));
    expect(urls.some((u) => /lower48-airports-picker.*\.json$/.test(u))).toBe(true);
    expect(urls.some((u) => /canada-airports.*\.json$/.test(u))).toBe(true);
    for (const u of urls) expect(u).not.toMatch(/^https?:/);
  });

  it('ships the place list in the bundle (empty until Joseph sends his)', () => {
    expect(Array.isArray(places.places)).toBe(true);
    expect(typeof places.suggest).toBe('object');
  });
});

describe('loadAirportsWhenIdle', () => {
  const fakeWindow = (readyState) => {
    const listeners = {};
    return {
      document: { readyState },
      addEventListener: vi.fn((t, f) => { listeners[t] = f; }),
      removeEventListener: vi.fn(),
      requestIdleCallback: vi.fn((f) => { f(); return 7; }),
      cancelIdleCallback: vi.fn(),
      fire: (t) => listeners[t]?.(),
    };
  };

  it('waits for the page\'s load event, then for idle', () => {
    const win = fakeWindow('loading');
    const load = vi.fn();
    loadAirportsWhenIdle(win, load);
    expect(load).not.toHaveBeenCalled();
    win.fire('load');
    expect(win.requestIdleCallback).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('goes at once to idle when the page has already loaded', () => {
    const win = fakeWindow('complete');
    const load = vi.fn();
    loadAirportsWhenIdle(win, load);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('falls back to a timer where there is no requestIdleCallback (Safari), and can be cancelled', () => {
    vi.useFakeTimers();
    const win = { document: { readyState: 'complete' }, setTimeout, clearTimeout, addEventListener() {}, removeEventListener() {} };
    const load = vi.fn();
    const cancel = loadAirportsWhenIdle(win, load);
    cancel();
    vi.advanceTimersByTime(5000);
    expect(load).not.toHaveBeenCalled();
    loadAirportsWhenIdle(win, load);
    vi.advanceTimersByTime(5000);
    expect(load).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('does nothing without a window (the prerender)', () => {
    expect(loadAirportsWhenIdle(undefined)).toBeTypeOf('function');
  });
});
