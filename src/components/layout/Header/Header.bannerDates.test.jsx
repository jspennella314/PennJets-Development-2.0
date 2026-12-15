// @vitest-environment happy-dom
// What the year-end banner shows on the days around 1 January, with the clock
// set (WO-4.63, roadmap 3.4). Times are local, as the banner's are. The
// wording on those days is Joseph's; 31 December's line (no longer a 0) is
// his approved line of 2026-12-15 (WO-4.66 item 2). WO-4.66 item 1: closing
// "Happy New Year!" hides only the greeting, never the year's countdown.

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

const dismiss = async (el) => { await act(async () => { el.querySelector('[data-pj-banner] button[aria-label="Dismiss"]').click(); }); };

describe('two dismissals: the greeting and the countdown (WO-4.66)', () => {
  it('the countdown closed on 31 December 2026: its key is 2026.countdown, and the greeting is there on 1 January 2027', async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 12, 0));
    const el = await render();
    await dismiss(el);
    expect(window.localStorage.getItem('pj.banner.2026.countdown')).toBe('1');
    expect(window.localStorage.getItem('pj.banner.2026.dismissed')).toBe(null);
    expect(bannerText(el)).toBe(null);

    vi.setSystemTime(new Date(2027, 0, 1, 9, 0));
    expect(bannerText(await render())).toBe('Happy New Year!');
  });

  it('the greeting closed on 1 January 2027: its key is 2027.newyear, and 2 January shows the count', async () => {
    vi.setSystemTime(new Date(2027, 0, 1, 9, 0));
    const el = await render();
    await dismiss(el);
    expect(window.localStorage.getItem('pj.banner.2027.newyear')).toBe('1');
    expect(window.localStorage.getItem('pj.banner.2027.countdown')).toBe(null);
    expect(bannerText(el)).toBe(null);

    vi.setSystemTime(new Date(2027, 0, 2, 9, 0));
    expect(bannerText(await render())).toBe('Days left to close a 2027 acquisition: 363');
  });

  it('the count closed on 2 January 2027 stays closed on 3 January', async () => {
    vi.setSystemTime(new Date(2027, 0, 2, 9, 0));
    const el = await render();
    await dismiss(el);
    expect(window.localStorage.getItem('pj.banner.2027.countdown')).toBe('1');

    vi.setSystemTime(new Date(2027, 0, 3, 9, 0));
    expect(bannerText(await render())).toBe(null);
  });

  it('an old pj.banner.2026.dismissed is honoured as a countdown dismissal, and does not hide the 2027 greeting', async () => {
    window.localStorage.setItem('pj.banner.2026.dismissed', '1');
    vi.setSystemTime(new Date(2026, 11, 30, 12, 0));
    expect(bannerText(await render())).toBe(null);
    vi.setSystemTime(new Date(2026, 11, 31, 12, 0));
    expect(bannerText(await render())).toBe(null);
    vi.setSystemTime(new Date(2027, 0, 1, 12, 0));
    expect(bannerText(await render())).toBe('Happy New Year!');
  });

  it('a tab open since the greeting was closed shows the count after midnight on 2 January', async () => {
    vi.setSystemTime(new Date(2027, 0, 1, 23, 59, 30));
    const el = await render();
    await dismiss(el);
    expect(bannerText(el)).toBe(null);
    await act(async () => { vi.advanceTimersByTime(60 * 1000); });
    expect(bannerText(el)).toBe('Days left to close a 2027 acquisition: 363');
  });

  it('a tab open since the countdown was closed on 31 December shows the greeting after midnight', async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 30));
    const el = await render();
    await dismiss(el);
    await act(async () => { vi.advanceTimersByTime(60 * 1000); });
    expect(bannerText(el)).toBe('Happy New Year!');
  });

  it("once the app has read the stored keys, index.html's pre-paint class goes and the app decides", async () => {
    document.documentElement.classList.add('pj-banner-dismissed');
    window.localStorage.setItem('pj.banner.2027.newyear', '1');
    vi.setSystemTime(new Date(2027, 0, 2, 9, 0));
    const el = await render();
    expect(document.documentElement.classList.contains('pj-banner-dismissed')).toBe(false);
    expect(bannerText(el)).toBe('Days left to close a 2027 acquisition: 363');
  });
});
