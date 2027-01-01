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
  it('is a link to Consulting\'s Buy section; the close button is not inside it (WO-4.80)', async () => {
    const el = await render('/');
    const link = el.querySelector('[data-pj-banner] a[data-pj-banner-link]');
    expect(link.getAttribute('href')).toBe('/consulting#buy');
    const x = el.querySelector('[data-pj-banner] button[aria-label="Dismiss"]');
    expect(link.contains(x)).toBe(false);
    expect(x.closest('a')).toBeNull();
  });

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

  // The menu in groups (Joseph, WO-4.80), with the waitlist switch off
  // (WO-4.82): Home, Charter, PennShare as a plain link (a group of one is not
  // a group), then Consulting and About, each a button that opens its rows.
  // The switch-on menu (Programs) is held in Header.waitlistOn.test.jsx.
  // WO-4.86: Empty Legs is in Programs (PennShare, Empty Legs) with the switch
  // off; Membership stays out.
  it('the drawer: Home, Charter, three groups that open in place (Programs: PennShare, Empty Legs), then the Contact Us button', async () => {
    const el = await render('/charter');
    await act(async () => { el.querySelector('header .lg\\:hidden button').click(); });
    const menu = el.querySelector('[data-mobile-menu]');
    const top = [...menu.querySelectorAll(':scope > div > a, :scope > div > div > button')];
    expect(top.map((n) => n.textContent.trim())).toEqual(['Home', 'Charter', 'Programs', 'Consulting', 'About', 'Contact Us']);
    expect(menu.querySelectorAll('[data-drawer-group] a')).toHaveLength(0);
    const groups = {};
    for (const b of menu.querySelectorAll('[data-drawer-group] > button')) {
      expect(b.getAttribute('aria-expanded')).toBe('false');
      expect(b.className).toMatch(/min-h-\[44px\]/);
      await act(async () => { b.click(); });
      expect(b.getAttribute('aria-expanded')).toBe('true');
      groups[b.textContent.trim()] = [...b.parentElement.querySelectorAll('a')].map((a) => [a.textContent.trim(), a.getAttribute('href')]);
      for (const a of b.parentElement.querySelectorAll('a')) expect(a.className).toMatch(/min-h-\[44px\]/);
    }
    expect(groups).toEqual({
      Programs: [['PennShare', '/pennshare'], ['Empty Legs', '/empty-legs']],
      Consulting: [['Consulting', '/consulting'], ['Buy', '/consulting#buy'], ['Sell', '/consulting#sell'], ['Management', '/consulting#management'], ['Aircraft', '/aircraft']],
      About: [['About', '/about'], ['Market Notes', '/blog'], ['Contact', '/contact']],
    });
    expect([...menu.querySelectorAll('a')].at(-1).querySelector('button').className).toMatch(/min-h-\[44px\]/);
  });

  it('desktop: Home and Charter are links; each group opens on click with aria-expanded, closes on an outside click', async () => {
    const el = await render('/charter');
    const desktop = [...el.querySelectorAll('header .hidden.lg\\:flex')][0];
    expect([...desktop.querySelectorAll(':scope > a')].map((a) => [a.textContent.trim(), a.getAttribute('href')])).toEqual([['Home', '/'], ['Charter', '/charter']]);
    expect(el.querySelector('a[href="/membership"]')).toBeNull();
    const buttons = [...desktop.querySelectorAll('[data-nav-group] > button')];
    expect(buttons.map((b) => b.textContent.trim())).toEqual(['Programs', 'Consulting', 'About']);
    expect(desktop.querySelectorAll('[data-nav-group] a')).toHaveLength(0);
    await act(async () => { buttons[0].click(); });
    const programs = el.querySelector(`#${CSS.escape(buttons[0].getAttribute('aria-controls'))}`);
    expect([...programs.querySelectorAll('a')].map((a) => [a.textContent.trim(), a.getAttribute('href')])).toEqual([['PennShare', '/pennshare'], ['Empty Legs', '/empty-legs']]);
    buttons.shift(); // the Consulting and About checks below, as before
    await act(async () => { buttons[0].click(); });
    expect(buttons[0].getAttribute('aria-expanded')).toBe('true');
    const list = el.querySelector(`#${CSS.escape(buttons[0].getAttribute('aria-controls'))}`);
    expect([...list.querySelectorAll('a')].map((a) => a.textContent.trim())).toEqual(['Consulting', 'Buy', 'Sell', 'Management', 'Aircraft']);
    // One group at a time.
    await act(async () => { buttons[1].click(); });
    expect(buttons[0].getAttribute('aria-expanded')).toBe('false');
    expect(buttons[1].getAttribute('aria-expanded')).toBe('true');
    await act(async () => { document.body.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true })); });
    expect(buttons[1].getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('a[href="/contact"] button').textContent.trim()).toBe('Contact Us');
    expect(el.querySelector('header a[href="/"] img[alt="Penn Jets"]').className).toMatch(/\bpointer-events-none\b/);
  });

  it('desktop keyboard: Down opens on the first row, Down and Up move, End goes last, Escape closes and returns focus', async () => {
    const el = await render('/charter');
    const btn = [...el.querySelectorAll('[data-nav-group="Consulting"] > button')][0];
    const key = async (target, k) => { await act(async () => { target.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true })); }); };
    btn.focus();
    await key(btn, 'ArrowDown');
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement.textContent).toBe('Consulting');
    await key(document.activeElement, 'ArrowDown');
    expect(document.activeElement.textContent).toBe('Buy');
    await key(document.activeElement, 'ArrowUp');
    expect(document.activeElement.textContent).toBe('Consulting');
    await key(document.activeElement, 'End');
    expect(document.activeElement.textContent).toBe('Aircraft');
    await key(document.activeElement, 'Escape');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(btn);
    await key(btn, 'ArrowUp');
    expect(document.activeElement.textContent).toBe('Aircraft');
  });

  it('a group closes when a row is chosen (navigation)', async () => {
    const el = await render('/charter');
    const btn = el.querySelector('[data-nav-group="About"] > button');
    await act(async () => { btn.click(); });
    const row = [...el.querySelectorAll('[data-nav-group="About"] a')].find((a) => a.textContent === 'Market Notes');
    await act(async () => { row.click(); });
    expect(btn.getAttribute('aria-expanded')).toBe('false');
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
