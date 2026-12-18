// @vitest-environment happy-dom
// The fixed chrome's top half: the countdown banner on the home page only, as
// one dismissible line kept dismissed per year; the menu's order with no
// Aircraft; a named 44 px hamburger. WO-4.49.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';
import { dismissKey, messageFor } from './bannerKeys';
import { sendConversion, SEND_TO_CALL } from '../../../content/googleAds';

vi.mock('../../../content/googleAds', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, sendConversion: vi.fn(actual.sendConversion) };
});

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// What a dismissal writes today: the greeting's key on 1 January, the
// countdown's on any other day (WO-4.66).
const KEY = dismissKey(new Date().getFullYear(), messageFor(new Date()));

let roots = [];
async function render(path) {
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

beforeEach(() => { window.localStorage.clear(); document.documentElement.removeAttribute('style'); });
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
});

describe('the countdown banner (WO-4.49)', () => {
  it('is on the home page as one line with the day count only', async () => {
    const el = await render('/');
    const banner = el.querySelector('[data-pj-banner]');
    expect(banner).not.toBeNull();
    const text = banner.textContent;
    const isNewYearsDay = new Date().getMonth() === 0 && new Date().getDate() === 1;
    const isLastDay = new Date().getMonth() === 11 && new Date().getDate() === 31;
    if (isNewYearsDay) expect(text).toBe('Happy New Year!');
    else if (isLastDay) expect(text).toBe(`Last day to close a ${new Date().getFullYear()} acquisition`);
    else expect(text).toMatch(new RegExp(`^Days left to close a ${new Date().getFullYear()} acquisition: \\d+$`));
    expect(text).not.toMatch(/Hours|Mins|Secs/);
  });

  it.each(['/charter', '/consulting', '/blog', '/blog/some-note', '/contact', '/terms-of-service', '/no-such-page'])(
    'is not rendered on %s, and the header docks at 0',
    async (path) => {
      const el = await render(path);
      expect(el.querySelector('[data-pj-banner]')).toBeNull();
      expect(document.documentElement.style.getPropertyValue('--pj-banner-h')).toBe('0px');
    }
  );

  it('dismisses: the banner goes, the header docks at 0, and the choice is stored for this year', async () => {
    const el = await render('/');
    const x = el.querySelector('[data-pj-banner] button[aria-label="Dismiss"]');
    expect(x).not.toBeNull();
    expect(x.className).toMatch(/\bw-11\b/);
    expect(x.className).toMatch(/\bh-11\b/);
    await act(async () => { x.click(); });
    expect(el.querySelector('[data-pj-banner]')).toBeNull();
    expect(document.documentElement.style.getPropertyValue('--pj-banner-h')).toBe('0px');
    expect(window.localStorage.getItem(KEY)).toBe('1');
  });

  it('stays dismissed on the next visit', async () => {
    window.localStorage.setItem(KEY, '1');
    const el = await render('/');
    expect(el.querySelector('[data-pj-banner]')).toBeNull();
  });

  it('a dismissal from another year does not hide this year\'s banner', async () => {
    window.localStorage.setItem(`pj.banner.${new Date().getFullYear() - 1}.dismissed`, '1');
    const el = await render('/');
    expect(el.querySelector('[data-pj-banner]')).not.toBeNull();
  });
});

describe('the header and menu (WO-4.49)', () => {
  it('is solid on the dark-hero pages too', async () => {
    for (const path of ['/', '/charter', '/contact', '/blog']) {
      const el = await render(path);
      const header = el.querySelector('header');
      expect(header.className).toMatch(/bg-white\/95/);
      expect(header.className).not.toMatch(/bg-transparent/);
      expect(header.style.top).toBe('var(--pj-banner-h, 0px)');
    }
  });

  it('the hamburger is a named 44 px button that says what it will do', async () => {
    const el = await render('/');
    const btn = el.querySelector('header .lg\\:hidden button');
    expect(btn.getAttribute('aria-label')).toBe('Open menu');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(btn.className).toMatch(/\bw-11\b/);
    expect(btn.className).toMatch(/\bh-11\b/);
    await act(async () => { btn.click(); });
    expect(btn.getAttribute('aria-label')).toBe('Close menu');
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });

  // Services left the menu with its page (WO-4.53); Buy and Sell left with
  // theirs, and Home and Contact left the links (WO-4.76 B, Joseph); Membership
  // and Empty Legs came in (WO-4.76 C): seven links, then the "Contact Us" button.
  it('the drawer lists the seven links in Joseph\'s order, then the Contact Us button', async () => {
    const el = await render('/');
    await act(async () => { el.querySelector('header .lg\\:hidden button').click(); });
    const rows = [...el.querySelectorAll('[data-mobile-menu] a')];
    expect(rows.map((a) => a.textContent.trim())).toEqual(
      // Membership and Empty Legs after Charter (WO-4.76 C).
      ['Charter', 'Membership', 'Empty Legs', 'PennShare', 'Consulting', 'About', 'Market Notes', 'Contact Us']
    );
    expect(rows.map((a) => a.getAttribute('href'))).toEqual(
      ['/charter', '/membership', '/empty-legs', '/pennshare', '/consulting', '/about', '/blog', '/contact']
    );
    for (const a of rows.slice(0, -1)) expect(a.className).toMatch(/min-h-\[44px\]/);
    expect(rows.at(-1).querySelector('button').className).toMatch(/min-h-\[44px\]/);
    expect(el.querySelector('[data-mobile-menu] a[href="/"]')).toBeNull();
  });

  it('the desktop list is the same seven, with Contact as the button and no Home link', async () => {
    const el = await render('/');
    const desktop = [...el.querySelectorAll('header .hidden.lg\\:flex')][0];
    expect([...desktop.querySelectorAll('a')].map((a) => a.textContent.trim())).toEqual(
      ['Charter', 'Membership', 'Empty Legs', 'PennShare', 'Consulting', 'About', 'Market Notes']
    );
    expect(desktop.querySelector('a[href="/"]')).toBeNull();
    expect(el.querySelector('header a[href="/"] img[alt="Penn Jets"]')).not.toBeNull();
    // The banner tap (WO-4.76 C): the picture overhangs the row and takes no
    // taps; the link's own box is the tap area.
    expect(el.querySelector('header a[href="/"] img[alt="Penn Jets"]').className).toMatch(/\bpointer-events-none\b/);
    expect(el.querySelector('a[href="/services"]')).toBeNull();
    expect(el.querySelector('a[href="/buy"]')).toBeNull();
    expect(el.querySelector('a[href="/sell"]')).toBeNull();
    expect(el.querySelector('a[href="/aircraft"]')).toBeNull();
    expect(el.querySelector('a[href="/contact"] button').textContent.trim()).toBe('Contact Us');
  });
});

// The desktop header's phone number counts as a call too (Joseph, 2026-10-29);
// the empty label means nothing reaches gtag. WO-4.56.
describe('the header number is a call conversion (WO-4.56)', () => {
  it('a click on the number sends the call label, and nothing reaches gtag while it is empty', async () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    sendConversion.mockClear();
    const el = await render('/charter');
    expect(sendConversion).not.toHaveBeenCalled();
    const call = el.querySelector('header a[href="tel:+12012412749"]');
    call.addEventListener('click', (e) => e.preventDefault());
    await act(async () => { call.click(); });
    expect(sendConversion).toHaveBeenCalledTimes(1);
    expect(sendConversion).toHaveBeenCalledWith(SEND_TO_CALL);
    expect(gtag).not.toHaveBeenCalled();
    delete window.gtag;
  });
});
