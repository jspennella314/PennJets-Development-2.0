// @vitest-environment happy-dom
// What the year-end banner shows on the days around 1 January, with the clock
// set (WO-4.63, roadmap 3.4). Times are local, as the banner's are. The
// wording on those days is Joseph's; 31 December's line (no longer a 0) is
// his request of 2026-12-15, the sentence PROPOSED for his approval.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let roots = [];
async function render(path = '/') {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Header />
      </MemoryRouter>
    );
  });
  return el;
}
const bannerText = (el) => el.querySelector('[data-pj-banner]')?.textContent ?? null;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  window.localStorage.clear();
  document.documentElement.removeAttribute('style');
});
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  vi.useRealTimers();
});

describe('the banner on the days around 1 January', () => {
  it.each([
    ['30 Dec 2026 10:00', new Date(2026, 11, 30, 10, 0), 'Days left to close a 2026 acquisition: 1'],
    ['31 Dec 2026 00:01', new Date(2026, 11, 31, 0, 1), 'Last day to close a 2026 acquisition'],
    ['31 Dec 2026 23:00', new Date(2026, 11, 31, 23, 0), 'Last day to close a 2026 acquisition'],
    ['1 Jan 2027 00:00', new Date(2027, 0, 1, 0, 0), 'Happy New Year!'],
    ['1 Jan 2027 23:59', new Date(2027, 0, 1, 23, 59), 'Happy New Year!'],
    ['2 Jan 2027 00:00', new Date(2027, 0, 2, 0, 0), 'Days left to close a 2027 acquisition: 363'],
    ['2 Jan 2027 12:00', new Date(2027, 0, 2, 12, 0), 'Days left to close a 2027 acquisition: 363'],
  ])('%s', async (_label, at, text) => {
    vi.setSystemTime(at);
    const el = await render();
    expect(bannerText(el)).toBe(text);
  });

  it('a tab left open from 30 to 31 December turns to the last-day line within a minute', async () => {
    vi.setSystemTime(new Date(2026, 11, 30, 23, 59, 30));
    const el = await render();
    expect(bannerText(el)).toBe('Days left to close a 2026 acquisition: 1');
    await act(async () => { vi.advanceTimersByTime(60 * 1000); });
    expect(bannerText(el)).toBe('Last day to close a 2026 acquisition');
  });

  it('a tab left open across midnight turns to the greeting within a minute', async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 30));
    const el = await render();
    expect(bannerText(el)).toBe('Last day to close a 2026 acquisition');
    await act(async () => { vi.advanceTimersByTime(60 * 1000); });
    expect(bannerText(el)).toBe('Happy New Year!');
  });
});

describe('the per-year dismissal across the new year', () => {
  it('dismissed on 31 December 2026: the key is 2026, and the banner is back on 1 January 2027', async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 12, 0));
    const el = await render();
    await act(async () => { el.querySelector('[data-pj-banner] button[aria-label="Dismiss"]').click(); });
    expect(window.localStorage.getItem('pj.banner.2026.dismissed')).toBe('1');
    expect(bannerText(el)).toBe(null);

    vi.setSystemTime(new Date(2027, 0, 1, 9, 0));
    const next = await render();
    expect(bannerText(next)).toBe('Happy New Year!');
  });

  it('dismissed on 1 January 2027: the key is 2027, and it stays dismissed on 2 January', async () => {
    vi.setSystemTime(new Date(2027, 0, 1, 9, 0));
    const el = await render();
    await act(async () => { el.querySelector('[data-pj-banner] button[aria-label="Dismiss"]').click(); });
    expect(window.localStorage.getItem('pj.banner.2027.dismissed')).toBe('1');

    vi.setSystemTime(new Date(2027, 0, 2, 9, 0));
    const next = await render();
    expect(bannerText(next)).toBe(null);
  });

  it('a tab open since a 31 December dismissal stays dismissed after midnight until it is reloaded', async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 30));
    const el = await render();
    await act(async () => { el.querySelector('[data-pj-banner] button[aria-label="Dismiss"]').click(); });
    await act(async () => { vi.advanceTimersByTime(60 * 1000); });
    expect(bannerText(el)).toBe(null);
  });
});
