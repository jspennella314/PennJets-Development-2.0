// Loading the airport file: once, never in the way, harmless when it fails. WO-4.69.

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadAirports, loadAirportsWhenIdle, airportIndex, places, resetAirportsForTest } from './airportData.js';

const DOC = {
  rules: { light_jet_min_paved_ft: 3500, midsize_jet_min_paved_ft: 5000, floor_ft: 3000 },
  airports: [{ c: 'TEB', n: 'Teterboro Airport', m: 'Teterboro', s: 'NJ', la: 40.85, lo: -74.06, r: 7000 }],
};
const ok = () => vi.fn(async () => ({ ok: true, status: 200, json: async () => DOC }));

beforeEach(() => resetAirportsForTest());

describe('loadAirports', () => {
  it('fetches the file once, however many fields ask', async () => {
    const fetchImpl = ok();
    const [a, b] = await Promise.all([loadAirports({ fetchImpl, url: '/a.json' }), loadAirports({ fetchImpl, url: '/a.json' })]);
    await loadAirports({ fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith('/a.json');
    expect(a).toBe(b);
    expect(airportIndex().byCode.get('TEB').meetsMidsize).toBe(true);
  });

  it('gives null, never throws, when the file does not arrive, and tries again later', async () => {
    const down = vi.fn(async () => ({ ok: false, status: 503 }));
    await expect(loadAirports({ fetchImpl: down })).resolves.toBeNull();
    const offline = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
    await expect(loadAirports({ fetchImpl: offline })).resolves.toBeNull();
    expect(airportIndex()).toBeNull();
    const fetchImpl = ok();
    expect((await loadAirports({ fetchImpl })).list).toHaveLength(1);
  });

  it('points at the file Vite emits on the site\'s own origin, not the CRM', async () => {
    const fetchImpl = ok();
    await loadAirports({ fetchImpl });
    const url = String(fetchImpl.mock.calls[0][0]);
    expect(url).toMatch(/lower48-airports-picker.*\.json$/);
    expect(url).not.toMatch(/^https?:/);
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
