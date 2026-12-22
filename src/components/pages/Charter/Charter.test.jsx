// @vitest-environment happy-dom
// The new /charter (WO-4.70): the booking bar, the airport combobox, the
// payload, and the two Google Ads conversions, which stay where WO-4.56 put
// them: the quote counts only when the webhook accepted the lead (never on
// "Request a quote", Edit, an error, a double press or mount); the Call link
// counts a call.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import fs from 'node:fs';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { prepareAirports, prepareCanada, combineAirports } from '../../../services/airportSearch';

const narrowState = vi.hoisted(() => ({ narrow: true }));
vi.mock('../../../hooks/useNarrowViewport', () => ({ default: () => narrowState.narrow }));
vi.mock('../../../content/googleAds', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, sendConversion: vi.fn(actual.sendConversion) };
});
// The real picker file, handed over at once (the loader itself is tested in
// airportData.test.js). `loaded` switches it off to test a field with no file.
const airports = vi.hoisted(() => ({ index: null, loaded: true, loads: 0 }));
// The shipped place list (Joseph's 54 places and MTP → FOK).
vi.mock('../../../services/airportData', async () => ({
  places: JSON.parse((await import('node:fs')).readFileSync('src/data/airports/places.json', 'utf8')),
  loadAirports: async () => { airports.loads += 1; return airports.loaded ? airports.index : null; },
  loadAirportsWhenIdle: () => () => {},
}));

import Charter from './Charter';
import { sendConversion, SEND_TO_FORM, SEND_TO_CALL } from '../../../content/googleAds';

// happy-dom gives import.meta.url a non-file scheme; vitest runs from the repo root.
// Both files, as the page loads them (WO-4.83).
airports.index = combineAirports(
  prepareAirports(JSON.parse(fs.readFileSync('src/data/airports/lower48-airports-picker.json', 'utf8'))),
  prepareCanada(JSON.parse(fs.readFileSync('src/data/airports/canada-airports.json', 'utf8'))),
);

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ok = (status, body) => ({ ok: status < 400, status, json: async () => body });
let roots = [];
let gtag;
let posts;

async function render(webhook, url = '/charter') {
  posts = [];
  vi.stubGlobal('fetch', vi.fn(async (u, init) => {
    if (String(u).includes('/api/webhooks/incoming/')) {
      posts.push(JSON.parse(init.body));
      return webhook();
    }
    return ok(200, { posts: [], listings: [], pagination: { total: 0, hasMore: false } });
  }));
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[url]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Charter />
      </MemoryRouter>
    );
  });
  return el;
}

const flush = async () => { for (let i = 0; i < 3; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };
const type = async (el, value) => {
  const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
};
const key = async (el, k) => { await act(async () => { el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }); };
const focus = async (el) => { await act(async () => { el.focus(); el.dispatchEvent(new window.FocusEvent('focusin', { bubbles: true })); }); await flush(); };
const click = async (el) => { await act(async () => { el.click(); }); };
const button = (el, re) => [...el.querySelectorAll('button')].find((b) => re.test(b.textContent) || re.test(b.getAttribute('aria-label') || ''));
const combo = (el, name) => [...el.querySelectorAll('input[role="combobox"]')].find((i) => el.querySelector(`label[for="${i.id}"]`).textContent === name);
const options = (el, input) => [...el.querySelector(`#${CSS.escape(input.getAttribute('aria-controls'))}`).querySelectorAll('[role="option"]')];
const dates = (el) => [...el.querySelectorAll('input[type="date"]')];

// Pick an airport by typing and choosing the first option with the keyboard.
async function pick(el, field, query) {
  const input = combo(el, field);
  await focus(input);
  await type(input, query);
  await key(input, 'ArrowDown');
  await key(input, 'Enter');
  return input;
}

// No size is chosen at load (WO-4.85). The helpers choose Midsize when no
// size has been chosen yet, or the size given; tier: null leaves it unchosen.
async function ensureTier(el, tier) {
  if (tier === null) return;
  if (tier) await click(el.querySelector(`input[name="tier"][value="${tier}"]`));
  else if (!el.querySelector('input[name="tier"]:checked')) await click(el.querySelector('input[name="tier"][value="midsize"]'));
}
async function submitStepOne(el, tier) {
  await ensureTier(el, tier);
  await act(async () => { el.querySelector('section#quote form').requestSubmit(); });
}
async function stepOne(el, { from = 'TEB', to = 'PBI', depart = '2027-01-15', ret = '2027-01-18', oneWay = false, tier } = {}) {
  await ensureTier(el, tier);
  if (oneWay) await click([...el.querySelectorAll('input[name="trip-type"]')].find((r) => r.value === 'one_way'));
  await pick(el, 'From', from);
  await pick(el, 'To', to);
  await type(dates(el)[0], depart);
  if (!oneWay) await type(dates(el)[1], ret);
  await submitStepOne(el, tier);
}

async function stepTwoSubmit(el, { notes } = {}) {
  const f = el.querySelector('section#quote form');
  await type(f.querySelector('input[autocomplete="name"]'), 'Test Evidence');
  await type(f.querySelector('input[autocomplete="email"]'), 'evidence@example.com');
  await type(f.querySelector('input[autocomplete="tel"]'), '5555550100');
  if (notes) await type(f.querySelector('textarea'), notes);
  await act(async () => { f.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); });
  await flush();
}

beforeEach(() => {
  narrowState.narrow = true;
  airports.loaded = true;
  airports.loads = 0;
  vi.stubEnv('VITE_CONTACT_WEBHOOK_ID', 'test-webhook');
  gtag = vi.fn();
  window.gtag = gtag;
  sendConversion.mockClear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  delete window.gtag;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('the page (Joseph\'s approved copy, 2026-12-16)', () => {
  it('shows the approved lines, no aircraft size selected (WO-4.85), round trip first', async () => {
    const el = await render(() => ok(200, { success: true }));
    const text = el.textContent;
    for (const line of [
      "Private jet charter · We'll get you there.",
      'Where are you flying?',
      'Penn Jets arranges charter nationwide through a network of FAA-certificated operators.',
      'Turboprop', 'Shorter runways, shorter trips',
      'Light jet', 'Smaller cabin, shorter trips', 'Midsize jet', 'More room, more range', 'Large jet · Coming soon',
      'Request a quote',
      'Have an international request? Reach out directly.',
      '1. Send your trip. Where, when and how many.',
      '2. We source the options. Quotes from FAA-certificated operators. The operator is named before you sign.',
      '3. You choose. No obligation until you confirm.',
      'Penn Jets LLC is an air charter broker, not a direct air carrier',
    ]) expect(text).toContain(line);
    expect(el.querySelector('h1').textContent).toBe('Where are you flying?');
    expect(el.querySelector('input[name="tier"]:checked')).toBeNull();
    expect(text).not.toMatch(/New York (&|and) New Jersey/);
    const tiers = [...el.querySelectorAll('input[name="tier"]')];
    expect(tiers.map((r) => r.value)).toEqual(['turboprop', 'light', 'midsize', 'large']);
    expect(tiers.map((r) => r.disabled)).toEqual([false, false, false, true]);
    expect(tiers[3].getAttribute('aria-disabled')).toBe('true');
    expect(tiers[0].getAttribute('aria-disabled')).toBeNull();
    expect(tiers[3].closest('label').textContent).toBe('Large jet · Coming soon');
    expect(tiers[0].closest('label').textContent).toBe('TurbopropShorter runways, shorter trips');
    expect(el.querySelector('input[name="trip-type"]:checked').value).toBe('round_trip');
    expect(dates(el)).toHaveLength(2);
    const intl = [...el.querySelectorAll('a')].find((a) => /international/.test(a.textContent));
    expect(intl.getAttribute('href')).toBe('/contact');
  });

  it('has no price, fleet grid, estimator or route tiles', async () => {
    const el = await render(() => ok(200, { success: true }));
    expect(el.textContent).not.toMatch(/\$|per hour|\/hr|estimat|Popular routes|Travel, Simplified/i);
  });

  it('keeps the #quote anchor', async () => {
    const el = await render(() => ok(200, { success: true }));
    expect(el.querySelector('section#quote form')).not.toBeNull();
  });

  it('One way hides Return; Round trip brings it back', async () => {
    const el = await render(() => ok(200, { success: true }));
    await click([...el.querySelectorAll('input[name="trip-type"]')].find((r) => r.value === 'one_way'));
    expect(dates(el)).toHaveLength(1);
    await click([...el.querySelectorAll('input[name="trip-type"]')].find((r) => r.value === 'round_trip'));
    expect(dates(el)).toHaveLength(2);
  });

  it('the passenger counter stays between 1 and 8 (Joseph, 5:30 PM)', async () => {
    const el = await render(() => ok(200, { success: true }));
    const out = el.querySelector('output');
    expect(out.textContent).toBe('4');
    for (let i = 0; i < 5; i++) await click(button(el, /Fewer passengers/));
    expect(out.textContent).toBe('1');
    expect(button(el, /Fewer passengers/).disabled).toBe(true);
    for (let i = 0; i < 25; i++) await click(button(el, /More passengers/));
    expect(out.textContent).toBe('8');
    const plus = button(el, /More passengers/);
    expect(plus.disabled).toBe(true);
    expect(plus.getAttribute('aria-label')).toBe('More passengers (8 is the most)');
    await click(button(el, /Fewer passengers/));
    expect(button(el, /More passengers/).getAttribute('aria-label')).toBe('More passengers');
  });
  it('the date fields read empty until a date is chosen, and shrink to fit on iOS (WO-4.73)', async () => {
    const el = await render(() => ok(200, { success: true }));
    const [d, r] = dates(el);
    for (const i of [d, r]) {
      expect(i.value).toBe('');
      expect(i.getAttribute('data-empty')).toBe('true');
      expect(i.classList.contains('pj-date')).toBe(true);
      expect(i.closest('label').classList.contains('min-w-0')).toBe(true);
    }
    await type(d, '2027-01-15');
    expect(d.getAttribute('data-empty')).toBe('false');
    expect(r.getAttribute('data-empty')).toBe('true');
    const row = d.closest('label').parentElement.className;
    expect(row).toContain('grid-cols-1');
    expect(row).toContain('min-[400px]:grid-cols-2');
  });

  it('the aircraft options: two by two on a phone, Large an ordinary cell; four across from 640 (WO-4.78)', async () => {
    const el = await render(() => ok(200, { success: true }));
    const set = el.querySelector('input[name="tier"]').closest('fieldset');
    expect(set.className).toContain('grid-cols-2');
    expect(set.className).toContain('sm:grid-cols-4');
    const label = (id) => el.querySelector(`input[name="tier"][value="${id}"]`).closest('label');
    for (const id of ['turboprop', 'light', 'midsize', 'large']) expect(label(id).className).not.toContain('col-span');
    expect(el.querySelector('input[name="tier"]:checked')).toBeNull();
  });
});

describe('the airport combobox', () => {
  it('has the combobox roles and asks for the file on first focus', async () => {
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    expect(from.getAttribute('aria-autocomplete')).toBe('list');
    expect(from.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector(`#${CSS.escape(from.getAttribute('aria-controls'))}`).getAttribute('role')).toBe('listbox');
    expect(airports.loads).toBe(0);
    await focus(from);
    expect(airports.loads).toBeGreaterThan(0); // the loader fetches once however often it is asked (airportData.test.js)
  });

  it('"Teter" lists Teterboro; arrows move, Enter fills the code and name', async () => {
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    await focus(from);
    await type(from, 'Teter');
    expect(from.getAttribute('aria-expanded')).toBe('true');
    expect(options(el, from)[0].textContent).toMatch(/TEB Teterboro Airport/);
    await key(from, 'ArrowDown');
    expect(from.getAttribute('aria-activedescendant')).toBe(options(el, from)[0].id);
    expect(options(el, from)[0].getAttribute('aria-selected')).toBe('true');
    await key(from, 'Enter');
    expect(from.value).toBe('TEB · Teterboro Airport');
    expect(from.getAttribute('aria-expanded')).toBe('false');
  });

  it('Escape closes the list and keeps the text', async () => {
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    await focus(from);
    await type(from, 'KTEB');
    await key(from, 'Escape');
    expect(from.getAttribute('aria-expanded')).toBe('false');
    expect(from.value).toBe('KTEB');
  });

  it('"PBI" shows DJT, formerly PBI; "SCF" gives SDL; "Ocean Reef" 07FA', async () => {
    const el = await render(() => ok(200, { success: true }));
    const to = combo(el, 'To');
    await focus(to);
    await type(to, 'PBI');
    expect(options(el, to)[0].textContent).toMatch(/DJT.*West Palm Beach, FL.*formerly PBI/);
    await type(to, 'SCF');
    expect(options(el, to)[0].textContent).toMatch(/^SDL Scottsdale Airport/);
    await type(to, 'Ocean Reef');
    expect(options(el, to)[0].textContent).toMatch(/^07FA Ocean Reef Club/);
  });

  it('a touch on an option chooses it', async () => {
    const el = await render(() => ok(200, { success: true }));
    const to = combo(el, 'To');
    await focus(to);
    await type(to, 'SCF');
    await act(async () => { options(el, to)[0].dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true })); });
    expect(to.value).toBe('SDL · Scottsdale Airport');
  });

  it('text that matches nothing stays as typed, with no list', async () => {
    const el = await render(() => ok(200, { success: true }));
    const to = combo(el, 'To');
    await focus(to);
    await type(to, 'Lake Como villa strip');
    expect(to.getAttribute('aria-expanded')).toBe('false');
    expect(to.value).toBe('Lake Como villa strip');
  });

  it('takes typing when the file never arrives', async () => {
    airports.loaded = false;
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    await focus(from);
    await type(from, 'Teterboro');
    expect(from.value).toBe('Teterboro');
    expect(from.getAttribute('aria-expanded')).toBe('false');
  });

  it('quick picks TEB, HPN, MMU on a phone, without the file', async () => {
    airports.loaded = false;
    const el = await render(() => ok(200, { success: true }));
    const chip = button(el, /^HPN Westchester County Airport$/);
    expect(chip.textContent).toBe('HPN');
    await click(chip);
    expect(combo(el, 'From').value).toBe('HPN · Westchester County Airport');
  });

  it('no quick picks at desktop width', async () => {
    narrowState.narrow = false;
    const el = await render(() => ok(200, { success: true }));
    expect(button(el, /^TEB Teterboro Airport$/)).toBeUndefined();
  });

  it('the swap button swaps From and To', async () => {
    const el = await render(() => ok(200, { success: true }));
    await pick(el, 'From', 'TEB');
    await pick(el, 'To', 'SCF');
    await click(button(el, /Swap From and To/));
    expect(combo(el, 'From').value).toBe('SDL · Scottsdale Airport');
    expect(combo(el, 'To').value).toBe('TEB · Teterboro Airport');
  });
});

describe('the short-runway notice', () => {
  it('East Hampton on Midsize names Gabreski (FOK), 19 nm; on Light there is none', async () => {
    const el = await render(() => ok(200, { success: true }));
    await click(el.querySelector('input[name="tier"][value="midsize"]')); // no size at load (WO-4.85)
    await pick(el, 'To', 'JPX');
    const notice = 'Town of East Hampton Airport (4,255 ft runway) is short for a midsize jet. A nearby airport that fits: Francis S Gabreski Airport (FOK), 19 nm. We will confirm with the operator, or choose Light jet.';
    expect(el.textContent).toContain(notice);
    await click(el.querySelector('input[name="tier"][value="light"]'));
    expect(el.textContent).not.toContain('is short for'); // 4,255 ft fits a light jet
    await click(el.querySelector('input[name="tier"][value="midsize"]'));
    expect(el.textContent).toContain(notice);
  });

  it('accepts the short airport: the request goes on', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el, { to: 'JPX' });
    expect(el.textContent).toContain('Where should we send your options?');
  });
});

describe('the payload (PENNJETS-SITE.md §3, the launch format)', () => {
  it('a round trip: message lines in order, and trip', async () => {
    const el = await render(() => ok(200, { success: true }));
    await stepOne(el, { from: 'TEB', to: 'PBI' });
    await stepTwoSubmit(el);
    expect(posts).toHaveLength(1);
    const [p] = posts;
    expect(p).toMatchObject({ name: 'Test Evidence', email: 'evidence@example.com', phone: '5555550100', service: 'charter' });
    expect(p.message).toBe([
      'Charter quote request', 'From: TEB (Teterboro, NJ)', 'To: DJT (West Palm Beach, FL)',
      'Departure: 2027-01-15', 'Return: 2027-01-18', 'Passengers: 4', 'Aircraft: Midsize jet',
    ].join('\n'));
    expect(p.trip).toEqual({
      v: 1, type: 'round_trip', tier: 'midsize', passengers: 4, depart: '2027-01-15', return: '2027-01-18',
      from: { code: 'TEB', text: 'Teterboro Airport, Teterboro, NJ' },
      to: { code: 'DJT', text: 'President Donald J. Trump International Airport, West Palm Beach, FL' },
      fromSuggested: null, toSuggested: null,
    });
  });

  it('a one-way trip on Light with notes', async () => {
    const el = await render(() => ok(200, { success: true }));
    await click(el.querySelector('input[name="tier"][value="light"]'));
    await click(button(el, /Fewer passengers/));
    await stepOne(el, { from: 'HPN', to: 'SCF', oneWay: true });
    await stepTwoSubmit(el, { notes: 'Two dogs' });
    const [p] = posts;
    expect(p.message).toBe([
      'Charter quote request', 'From: HPN (White Plains, NY)', 'To: SDL (Scottsdale, AZ)',
      'Departure: 2027-01-15', 'Return: one-way', 'Passengers: 3', 'Aircraft: Light jet', 'Notes: Two dogs',
    ].join('\n'));
    expect(p.trip).toMatchObject({ type: 'one_way', tier: 'light', passengers: 3, return: null });
  });

  it('WO-4.75: From typed and matching nothing shows Joseph\'s message, blocks nothing, and is sent as typed', async () => {
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    await focus(from);
    await type(from, 'Zzyzx Ranch');
    const note = [...el.querySelectorAll('[role="status"]')].map((n) => n.textContent);
    expect(note).toContain("No airport found. Try the airport name, its code or the nearest city. We'll still send what you typed.");
    expect(from.getAttribute('aria-invalid')).toBe(null);
    await pick(el, 'To', 'PBI');
    await type(dates(el)[0], '2027-01-15');
    await type(dates(el)[1], '2027-01-18');
    await submitStepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message).toContain('From: Zzyzx Ranch');
    expect(p.trip.from).toEqual({ code: null, text: 'Zzyzx Ranch' });
    expect(p.trip.to.code).toBe('DJT');
  });

  it('WO-4.75: both ends typed, one with the outside-the-lower-48 line (WO-4.77), one with the international line: still sent', async () => {
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    const to = combo(el, 'To');
    await focus(from);
    await type(from, 'Anchorage');
    await focus(to);
    await type(to, 'Bahamas');
    const links = [...el.querySelectorAll('[role="status"] a')].map((a) => [a.textContent, a.getAttribute('href')]);
    expect(links).toEqual([
      ['Outside the lower 48 states? Reach out directly.', '/contact'],
      ['Have an international request? Reach out directly.', '/contact'],
    ]);
    expect(el.textContent).not.toContain('No airport found');
    await type(dates(el)[0], '2027-01-15');
    await type(dates(el)[1], '2027-01-18');
    await submitStepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message).toContain('From: Anchorage');
    expect(p.message).toContain('To: Bahamas');
    expect(p.trip.from).toEqual({ code: null, text: 'Anchorage' });
    expect(p.trip.to).toEqual({ code: null, text: 'Bahamas' });
  });

  it('WO-4.75 finding: Manchester clicked from a "New Hampshire" search reaches the request as MHT', async () => {
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    const to = combo(el, 'To');
    await focus(from);
    await type(from, 'Zzyzx Ranch');
    await focus(to);
    await type(to, 'New Hampshire');
    const mht = options(el, to).find((o) => o.textContent.startsWith('MHT'));
    expect(mht).toBeTruthy();
    await act(async () => {
      mht.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      mht.dispatchEvent(new window.MouseEvent('mouseup', { bubbles: true, cancelable: true }));
      mht.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
    });
    expect(to.value).toBe('MHT · Manchester-Boston Regional Airport');
    await type(dates(el)[0], '2027-02-12');
    await type(dates(el)[1], '2027-02-15');
    await submitStepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message).toContain('From: Zzyzx Ranch');
    expect(p.message).toContain('To: MHT (Manchester, NH)');
    expect(p.trip.to.code).toBe('MHT');
  });

  // WO-4.77 replaces the WO-4.75 test that pinned Enter with nothing
  // highlighted as keeping the typed text: Enter now takes the first airport.
  it('WO-4.77: Enter with nothing highlighted after "New Hampshire" takes the first airport, and does not submit on the same keypress', async () => {
    const el = await render(() => ok(200, { success: true }));
    await pick(el, 'From', 'TEB');
    const to = combo(el, 'To');
    await focus(to);
    await type(to, 'New Hampshire');
    const first = options(el, to)[0].querySelector('.font-semibold').textContent;
    const ev = new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    await act(async () => { to.dispatchEvent(ev); });
    expect(ev.defaultPrevented).toBe(true);
    expect(to.value.startsWith(`${first} · `)).toBe(true);
    expect(el.querySelector('section#quote form h2')).toBeNull();
    await type(dates(el)[0], '2027-02-12');
    await type(dates(el)[1], '2027-02-15');
    await submitStepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.trip.to.code).toBe(first);
    expect(p.message).toContain(`To: ${first} (`);
  });

  it('WO-4.77: Tab away from "New Hampshire" keeps the typed text: To: New Hampshire, code null', async () => {
    const el = await render(() => ok(200, { success: true }));
    await pick(el, 'From', 'TEB');
    const to = combo(el, 'To');
    await focus(to);
    await type(to, 'New Hampshire');
    expect(options(el, to).length).toBeGreaterThan(0);
    await key(to, 'Tab');
    await act(async () => { to.blur(); to.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true })); });
    expect(to.value).toBe('New Hampshire');
    await type(dates(el)[0], '2027-02-12');
    await type(dates(el)[1], '2027-02-15');
    await submitStepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message).toContain('To: New Hampshire');
    expect(p.trip.to).toEqual({ code: null, text: 'New Hampshire' });
  });

  it('WO-4.77: Enter on "Zzyzx Ranch" (no airports) keeps the typed text', async () => {
    const el = await render(() => ok(200, { success: true }));
    const to = combo(el, 'To');
    await focus(to);
    await type(to, 'Zzyzx Ranch');
    expect(options(el, to)).toHaveLength(0);
    await key(to, 'Enter');
    expect(to.value).toBe('Zzyzx Ranch');
  });

  it('WO-4.75: Nassau lists the Long Island airports, with the international line under them in the open list', async () => {
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    await focus(from);
    await type(from, 'Nassau');
    expect(options(el, from).map((o) => o.textContent.slice(0, 3))).toEqual(['FRG', 'ISP', 'FOK']);
    const popup = el.querySelector(`#${CSS.escape(from.getAttribute('aria-controls'))}`).parentElement;
    expect(popup.hidden).toBe(false);
    expect(popup.querySelector('[role="status"] a').textContent).toBe('Have an international request? Reach out directly.');
    expect(el.textContent).not.toContain('No airport found');
  });

  it('WO-4.75: no message while the airport file has not arrived', async () => {
    airports.loaded = false;
    const el = await render(() => ok(200, { success: true }));
    const from = combo(el, 'From');
    await focus(from);
    await type(from, 'Zzyzx Ranch');
    expect(el.textContent).not.toContain('No airport found');
  });

  it('a typed place with no match is sent as typed, code null', async () => {
    const el = await render(() => ok(200, { success: true }));
    const to = combo(el, 'To');
    await pick(el, 'From', 'MMU');
    await focus(to);
    await type(to, 'Lake Como villa strip');
    await type(dates(el)[0], '2027-01-15');
    await type(dates(el)[1], '2027-01-18');
    await submitStepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message).toContain('To: Lake Como villa strip');
    expect(p.trip.to).toEqual({ code: null, text: 'Lake Como villa strip' });
  });

  it('a short airport adds the suggested-airport line and fromSuggested/toSuggested', async () => {
    const el = await render(() => ok(200, { success: true }));
    await stepOne(el, { from: 'TEB', to: 'JPX' });
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message.split('\n').slice(-2)).toEqual(['Aircraft: Midsize jet', 'Suggested airport: FOK (Westhampton Beach, NY)']);
    expect(p.trip).toMatchObject({ to: { code: 'JPX' }, toSuggested: 'FOK', fromSuggested: null });
  });

  it('Montauk on Light: Joseph\'s light-jet notice names Gabreski, and the request carries it', async () => {
    const el = await render(() => ok(200, { success: true }));
    await click(el.querySelector('input[name="tier"][value="light"]'));
    await pick(el, 'To', 'MTP');
    expect(el.textContent).toContain('Montauk Airport (3,246 ft runway) is short for a light jet. A nearby airport that fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop.');
    await click(el.querySelector('input[name="tier"][value="midsize"]'));
    expect(el.textContent).toContain('Montauk Airport (3,246 ft runway) is short for a midsize jet. A nearby airport that fits: Francis S Gabreski Airport (FOK), 35 nm. We will confirm with the operator, or choose Turboprop.');
    await click(el.querySelector('input[name="tier"][value="turboprop"]'));
    expect(el.textContent).not.toMatch(/is short for/);
    await click(el.querySelector('input[name="tier"][value="light"]'));
    await stepOne(el, { from: 'TEB', to: 'MTP', tier: 'light' });
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message.split('\n').slice(-2)).toEqual(['Aircraft: Light jet', 'Suggested airport: FOK (Westhampton Beach, NY)']);
    expect(p.trip).toMatchObject({ tier: 'light', to: { code: 'MTP' }, toSuggested: 'FOK', fromSuggested: null });
  });

  it('Montauk on Turboprop: no notice, and the request says Aircraft: Turboprop with no suggested airport (WO-4.78)', async () => {
    const el = await render(() => ok(200, { success: true }));
    await click(el.querySelector('input[name="tier"][value="turboprop"]'));
    await stepOne(el, { from: 'TEB', to: 'MTP' });
    expect(el.textContent).not.toMatch(/is short for/);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message).toContain('\nAircraft: Turboprop');
    expect(p.message).not.toMatch(/Suggested airport/);
    expect(p.trip).toMatchObject({ tier: 'turboprop', to: { code: 'MTP' }, toSuggested: null, fromSuggested: null });
    console.log('WO-4.78 Turboprop request body:', JSON.stringify({ message: p.message, trip: p.trip }, null, 2));
  });

  it('a request at the most passengers carries 8', async () => {
    const el = await render(() => ok(200, { success: true }));
    for (let i = 0; i < 25; i++) await click(button(el, /More passengers/));
    await stepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(p.message).toContain('\nPassengers: 8\n');
    expect(p.trip.passengers).toBe(8);
  });

  it('pressing Large changes nothing, and no request carries Large', async () => {
    const el = await render(() => ok(200, { success: true }));
    await click(el.querySelector('input[name="tier"][value="large"]'));
    expect(el.querySelector('input[name="tier"]:checked')).toBeNull();
    await stepOne(el);
    await stepTwoSubmit(el);
    const [p] = posts;
    expect(JSON.stringify(p)).not.toMatch(/large/i);
    expect(p.message).toContain('Aircraft: Midsize jet');
    expect(['light', 'midsize']).toContain(p.trip.tier);
  });

  it('?model= puts "Aircraft of interest" first in Notes', async () => {
    const el = await render(() => ok(200, { success: true }), '/charter?model=Premier%201A#quote');
    await stepOne(el);
    await stepTwoSubmit(el);
    expect(posts[0].message.split('\n').pop()).toBe('Notes: Aircraft of interest: Premier 1A');
  });

  it('step 2 recaps the trip with Edit, which goes back with the trip kept', async () => {
    const el = await render(() => ok(200, { success: true }));
    await stepOne(el);
    expect(el.textContent).toMatch(/TEB →\s?to DJT · 2027-01-15 – 2027-01-18 · 4 passengers · Midsize jet/);
    expect([...el.querySelectorAll('a')].find((a) => a.textContent === 'Privacy Policy').getAttribute('href')).toBe('/privacy-policy');
    await click(button(el, /^Edit$/));
    expect(combo(el, 'From').value).toBe('TEB · Teterboro Airport');
    expect(sendConversion).not.toHaveBeenCalled();
  });
});

describe('the quote conversion (WO-4.56, unchanged)', () => {
  it('nothing on page load', async () => {
    await render(() => ok(200, { success: true }));
    expect(sendConversion).not.toHaveBeenCalled();
  });

  it('nothing on "Request a quote"', async () => {
    const el = await render(() => ok(200, { success: true }));
    await stepOne(el);
    expect(el.querySelector('input[autocomplete="name"]')).not.toBeNull();
    expect(sendConversion).not.toHaveBeenCalled();
  });

  it('once on a step-2 success, with the form label, and gtag hears exactly that', async () => {
    const el = await render(() => ok(200, { success: true }));
    await stepOne(el);
    await stepTwoSubmit(el);
    expect(el.textContent).toContain("Thanks. Your request is in. We'll be in touch.");
    expect(sendConversion).toHaveBeenCalledTimes(1);
    expect(sendConversion).toHaveBeenCalledWith(SEND_TO_FORM);
    expect(SEND_TO_FORM).toBe('AW-18544502023/HfIdCJrgta4dEIfK2opF');
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', { send_to: 'AW-18544502023/HfIdCJrgta4dEIfK2opF' });
  });

  it('nothing when the webhook answers 500', async () => {
    const el = await render(() => ok(500, { success: false, error: 'boom' }));
    await stepOne(el);
    await stepTwoSubmit(el);
    expect(el.querySelector('[role="alert"]')).not.toBeNull();
    expect(sendConversion).not.toHaveBeenCalled();
  });

  it('a double press sends one request and counts once', async () => {
    let release;
    const el = await render(() => new Promise((r) => { release = () => r(ok(200, { success: true })); }));
    await stepOne(el);
    const f = el.querySelector('section#quote form');
    await type(f.querySelector('input[autocomplete="name"]'), 'Test Evidence');
    await type(f.querySelector('input[autocomplete="email"]'), 'evidence@example.com');
    await type(f.querySelector('input[autocomplete="tel"]'), '5555550100');
    await act(async () => {
      f.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
      f.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
    });
    await act(async () => { release(); });
    await flush();
    expect(posts).toHaveLength(1);
    expect(sendConversion).toHaveBeenCalledTimes(1);
  });
});

describe('the Call link conversion (WO-4.56)', () => {
  it('a click on Call counts a call, with the call label', async () => {
    const el = await render(() => ok(200, { success: true }));
    const call = [...el.querySelectorAll('a[href="tel:+12012412749"]')].find((a) => /Call \(201\)/.test(a.textContent));
    call.addEventListener('click', (e) => e.preventDefault());
    await act(async () => { call.click(); });
    expect(sendConversion).toHaveBeenCalledTimes(1);
    expect(sendConversion).toHaveBeenCalledWith(SEND_TO_CALL);
    expect(gtag).not.toHaveBeenCalled();
  });
});

describe('WO-4.83: the twelve Canadian airports on /charter', () => {
  const customs = (el) => el.querySelector('[data-customs-line]');
  const LINE = "Flights to and from Canada clear customs. Have each passenger's passport ready; we'll confirm the details with the operator.";

  it('"Montreal" offers CYUL, CYHU, CYMX, shown with the country, and no international line', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    const input = combo(el, 'To');
    await focus(input);
    await type(input, 'Montreal');
    const opts = options(el, input);
    expect(opts.map((o) => o.querySelector('.font-semibold').textContent)).toEqual(['CYUL', 'CYHU', 'CYMX']);
    expect(opts[0].textContent).toContain('CYUL Montréal-Trudeau International');
    expect(opts[0].textContent).toContain('Montréal, QC, Canada');
    expect(el.textContent).not.toContain('Have an international request? Reach out directly.Montreal');
    expect([...el.querySelectorAll('section#quote form [role="status"] a')].map((a) => a.textContent)).not.toContain('Have an international request? Reach out directly.');
  });

  it('WO-4.77 with WO-4.83: "Montreal" + Enter, nothing highlighted, takes CYUL', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    const input = combo(el, 'To');
    await focus(input);
    await type(input, 'Montreal');
    await key(input, 'Enter');
    expect(input.value).toBe('CYUL · Montréal-Trudeau International');
  });

  it('the customs line shows while a Canadian airport is chosen in either field, and goes when it is not', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    expect(customs(el)).toBeNull();
    await pick(el, 'To', 'CYUL');
    expect(customs(el).textContent).toBe(LINE);
    await type(combo(el, 'To'), 'PBI');
    expect(customs(el)).toBeNull();
    await pick(el, 'From', 'YMX');
    expect(customs(el).textContent).toBe(LINE);
  });

  it('TEB to CYUL: the request carries CYUL and Canada, no customs line for PennForce (full service), the conversion once', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el, { from: 'TEB', to: 'CYUL' });
    await stepTwoSubmit(el);
    expect(posts).toHaveLength(1);
    expect(posts[0].message).toContain('To: CYUL (Montréal, QC, Canada)');
    expect(posts[0].message).not.toContain('Check customs');
    expect(posts[0].trip.to).toEqual({ code: 'CYUL', text: 'Montréal-Trudeau International, Montréal, QC, Canada' });
    expect(posts[0].trip.toSuggested).toBeNull();
    expect(sendConversion).toHaveBeenCalledWith(SEND_TO_FORM);
  });

  it('TEB to CYMX: one internal line for limited customs, beside the suggested-airport lines, never shown on the page', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el, { from: 'TEB', to: 'CYMX' });
    expect(el.textContent).not.toContain('Check customs');
    await stepTwoSubmit(el);
    const lines = posts[0].message.split('\n');
    expect(lines).toContain('To: CYMX (Montréal, QC, Canada)');
    expect(lines).toContain('Check customs with the operator: CYMX has limited customs service.');
    expect(lines.indexOf('Check customs with the operator: CYMX has limited customs service.')).toBe(lines.indexOf('Aircraft: Midsize jet') + 1);
  });
});

describe('WO-4.85: no aircraft size until the visitor chooses one', () => {
  const LINE = 'Choose an aircraft size.';
  const tiles = (el) => [...el.querySelectorAll('input[name="tier"]')];

  it('nothing is selected at load, and nothing after a sent request', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    expect(tiles(el).filter((t) => t.checked)).toEqual([]);
    await stepOne(el, { tier: 'light' });
    await stepTwoSubmit(el);
    expect(posts).toHaveLength(1);
    expect(tiles(el).filter((t) => t.checked)).toEqual([]);
  });

  it('"Request a quote" with no size: Joseph\'s line under the tiles, tied to the group, focus on the group with no tile checked, step 1, nothing sent', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el, { tier: null });
    await flush();
    const alert = el.querySelector('#tier-missing');
    expect(alert.textContent).toBe(LINE);
    expect(alert.getAttribute('role')).toBe('alert');
    const set = tiles(el)[0].closest('fieldset');
    expect(set.getAttribute('aria-describedby')).toBe('tier-missing');
    expect(set.nextElementSibling).toBe(alert);
    expect(document.activeElement).toBe(set);
    expect(set.getAttribute('tabindex')).toBe('-1');
    expect(tiles(el).filter((t) => t.checked)).toEqual([]);
    expect(el.querySelector('section#quote form h2')).toBeNull(); // still step 1
    expect(posts).toHaveLength(0);
    expect(sendConversion).not.toHaveBeenCalled();
    // Choosing a size clears it.
    await click(el.querySelector('input[name="tier"][value="turboprop"]'));
    expect(el.querySelector('#tier-missing')).toBeNull();
    expect(set.getAttribute('aria-describedby')).toBeNull();
  });

  for (const [tier, label] of [['turboprop', 'Turboprop'], ['light', 'Light jet'], ['midsize', 'Midsize jet']]) {
    it(`${label} chosen is the size sent, in message and trip`, async () => {
      const el = await render(() => ok(200, { success: true, leadId: 'x' }));
      await stepOne(el, { tier });
      await stepTwoSubmit(el);
      expect(posts[0].message).toContain(`Aircraft: ${label}`);
      expect(posts[0].trip.tier).toBe(tier);
    });
  }

  it('no runway notice for Montauk before a size is chosen; the right one after', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await pick(el, 'To', 'MTP');
    expect(el.textContent).not.toContain('is short for');
    await click(el.querySelector('input[name="tier"][value="light"]'));
    expect(el.textContent).toContain('Montauk Airport (3,246 ft runway) is short for a light jet.');
  });

  it('before a choice the suggestions are ranked as for a light jet', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    const input = combo(el, 'To');
    await focus(input);
    await type(input, 'New Hampshire');
    const before = options(el, input).map((o) => o.querySelector('.font-semibold').textContent);
    await click(el.querySelector('input[name="tier"][value="light"]'));
    await type(input, 'New Hampshir');
    await type(input, 'New Hampshire');
    const light = options(el, input).map((o) => o.querySelector('.font-semibold').textContent);
    expect(before).toEqual(light);
    await click(el.querySelector('input[name="tier"][value="midsize"]'));
    await type(input, 'New Hampshir');
    await type(input, 'New Hampshire');
    const midsize = options(el, input).map((o) => o.querySelector('.font-semibold').textContent);
    expect(before.length).toBeGreaterThan(0);
    expect(midsize.length).toBeGreaterThan(0);
  });

  it('?model= fills Notes and selects no size', async () => {
    const el = await render(() => ok(200, { success: true }), '/charter?model=Citation%20XLS#quote');
    expect(tiles(el).filter((t) => t.checked)).toEqual([]);
  });
});

describe('WO-4.85: a focused tile never looks chosen', () => {
  it('the focus ring is a blue ring set off from the tile; the chosen tile is the dark border', async () => {
    const el = await render(() => ok(200, { success: true }));
    const label = (id) => el.querySelector(`input[name="tier"][value="${id}"]`).closest('label');
    expect(label('turboprop').className).toContain('focus-within:ring-primary-500');
    expect(label('turboprop').className).toContain('focus-within:ring-offset-2');
    expect(label('turboprop').className).not.toContain('focus-within:ring-gray-900');
    expect(label('turboprop').className).not.toContain('border-gray-900');
    await click(el.querySelector('input[name="tier"][value="light"]'));
    expect(label('light').className).toContain('border-gray-900');
  });
});

describe('WO-4.84: the phone needs a country code unless it is a US number; email typos get a suggestion', () => {
  const PHONE_LINE = 'Please add your country code, for example +351 for Portugal.';
  async function fillStepTwo(el, { phone = '5555550100', email = 'evidence@example.com' } = {}) {
    const f = el.querySelector('section#quote form');
    await type(f.querySelector('input[autocomplete="name"]'), 'Test Evidence');
    await type(f.querySelector('input[autocomplete="email"]'), email);
    await type(f.querySelector('input[autocomplete="tel"]'), phone);
    return f;
  }
  const send = async (f) => { await act(async () => { f.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); }); await flush(); };

  it('a nine-digit number without a country code does not send: Joseph\'s line, read out, focus on the field, no request, no conversion', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el);
    const f = await fillStepTwo(el, { phone: '912345678' });
    await send(f);
    const tel = f.querySelector('input[autocomplete="tel"]');
    const alert = el.querySelector('#phone-error');
    expect(alert.textContent).toBe(PHONE_LINE);
    expect(alert.getAttribute('role')).toBe('alert');
    expect(tel.getAttribute('aria-invalid')).toBe('true');
    expect(tel.getAttribute('aria-describedby')).toBe('phone-error');
    expect(document.activeElement).toBe(tel);
    expect(posts).toHaveLength(0);
    expect(sendConversion).not.toHaveBeenCalled();
    // Adding the country code clears it, and the number is sent as typed.
    await type(tel, '+351 912 345 678');
    expect(el.querySelector('#phone-error')).toBeNull();
    await send(f);
    expect(posts).toHaveLength(1);
    expect(posts[0].phone).toBe('+351 912 345 678');
    expect(sendConversion).toHaveBeenCalledWith(SEND_TO_FORM);
  });

  it('a US number is sent exactly as typed, with no message', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el);
    const f = await fillStepTwo(el, { phone: '(201) 555-0100' });
    await send(f);
    expect(el.querySelector('#phone-error')).toBeNull();
    expect(posts[0].phone).toBe('(201) 555-0100');
  });

  it('"gymail.com": the suggestion shows once the field is left, one tap takes it, and it never blocks', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el);
    const f = await fillStepTwo(el, { email: 'ana@gymail.com' });
    const mail = f.querySelector('input[autocomplete="email"]');
    expect(el.querySelector('[data-email-suggestion]')).toBeNull(); // not while typing
    await act(async () => { mail.focus(); mail.blur(); mail.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true })); });
    const s = el.querySelector('[data-email-suggestion]');
    expect(s.textContent).toBe('Did you mean ana@gmail.com?');
    expect(s.closest('[aria-live="polite"]')).not.toBeNull();
    expect(mail.value).toBe('ana@gymail.com'); // never changed by itself
    await send(f);
    expect(posts[0].email).toBe('ana@gymail.com'); // and never blocks
  });

  it('tapping the suggestion takes it', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el);
    const f = await fillStepTwo(el, { email: 'ana@gmail.con' });
    const mail = f.querySelector('input[autocomplete="email"]');
    await act(async () => { mail.focus(); mail.blur(); mail.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true })); });
    await click(el.querySelector('[data-email-suggestion]'));
    expect(mail.value).toBe('ana@gmail.com');
    expect(el.querySelector('[data-email-suggestion]')).toBeNull();
    await send(f);
    expect(posts[0].email).toBe('ana@gmail.com');
  });

  it('ymail.com, a real domain, gets no suggestion', async () => {
    const el = await render(() => ok(200, { success: true, leadId: 'x' }));
    await stepOne(el);
    const f = await fillStepTwo(el, { email: 'ana@ymail.com' });
    const mail = f.querySelector('input[autocomplete="email"]');
    await act(async () => { mail.focus(); mail.blur(); mail.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true })); });
    expect(el.querySelector('[data-email-suggestion]')).toBeNull();
  });
});
