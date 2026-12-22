// @vitest-environment happy-dom
// /membership and /empty-legs (WO-4.76 part C): Joseph's words, the waitlist
// fields, and the payload each form sends (printed: the order's evidence is a
// payload from a test, not a real request).

import { describe, it, expect, vi, afterEach } from 'vitest';
import * as React from 'react';
import fs from 'node:fs';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { prepareAirports } from '../../../services/airportSearch';

const airports = vi.hoisted(() => ({ index: null }));
vi.mock('../../../services/airportData', async () => ({
  places: JSON.parse((await import('node:fs')).readFileSync('src/data/airports/places.json', 'utf8')),
  loadAirports: async () => airports.index,
  loadAirportsWhenIdle: () => () => {},
}));
vi.mock('../../../content/googleAds', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, sendConversion: vi.fn() };
});

import { Membership, EmptyLegs } from './Waitlist';
import { sendConversion } from '../../../content/googleAds';
import { ROUTES_MAX } from '../../../content/waitlists';

airports.index = prepareAirports(JSON.parse(fs.readFileSync('src/data/airports/lower48-airports-picker.json', 'utf8')));
const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let roots = [];
let posts = [];
let answer = () => ({ ok: true, status: 200, json: async () => ({ success: true }) });
async function render(Page) {
  posts = [];
  vi.stubGlobal('fetch', vi.fn(async (u, init) => {
    if (String(u).includes('/api/webhooks/incoming/')) { posts.push(JSON.parse(init.body)); return answer(); }
    return { ok: true, status: 200, json: async () => ({}) };
  }));
  vi.stubEnv('VITE_CONTACT_WEBHOOK_ID', 'test-webhook');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(<MemoryRouter initialEntries={['/x']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Page /></MemoryRouter>);
  });
  return el;
}
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  answer = () => ({ ok: true, status: 200, json: async () => ({ success: true }) });
});

const flush = async () => { for (let i = 0; i < 3; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };
const set = async (input, value) => {
  const proto = { TEXTAREA: window.HTMLTextAreaElement, SELECT: window.HTMLSelectElement }[input.tagName] || window.HTMLInputElement;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new window.Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
};
const field = (el, label) => [...el.querySelectorAll('label')].find((l) => l.textContent.startsWith(label));
const control = (el, label) => { const l = field(el, label); return l.querySelector('input,select,textarea') || el.querySelector(`#${CSS.escape(l.getAttribute('for'))}`); };
const submit = async (el) => { await act(async () => { el.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); }); await flush(); };
// The payload with the parts that depend on the test page left out.
const shown = (p) => { const rest = { ...p }; delete rest.pageUrl; return rest; };

describe('/membership', () => {
  it('shows Joseph\'s words, and no price, benefit, leg or date', async () => {
    const el = await render(Membership);
    expect(el.textContent).toContain('Membership · Coming soon');
    expect(el.querySelector('h1').textContent).toBe('Penn Jets Membership');
    expect(el.textContent).toContain('A membership for people who charter often. We are building it now. Join the list and we will tell you when it opens.');
    expect(el.querySelector('button[type="submit"]').textContent).toBe('Join the list');
    expect(el.textContent).not.toMatch(/\$|price|per hour|benefit|discount/i);
  });

  it('sends the labelled lines with a picked home airport, and the routes line when the box is filled', async () => {
    const el = await render(Membership);
    await set(control(el, 'Name'), 'Test Member');
    await set(control(el, 'Email'), 'member@example.com');
    await set(control(el, 'Phone'), '5555550100');
    const home = control(el, 'Home airport');
    await act(async () => { home.focus(); home.dispatchEvent(new window.FocusEvent('focusin', { bubbles: true })); });
    await flush();
    await set(home, 'Teterboro');
    const opt = el.querySelector('[role="option"]');
    await act(async () => { opt.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true, cancelable: true })); });
    await set(control(el, 'Hours you fly'), '25 to 50');
    await set(control(el, 'Aircraft size'), 'Midsize jet');
    await set(control(el, 'Routes you fly'), 'TEB to PBI, TEB to ASE');
    await submit(el);
    console.log('Membership payload:', JSON.stringify(shown(posts[0]), null, 1));
    expect(shown(posts[0])).toEqual({
      name: 'Test Member', email: 'member@example.com', phone: '5555550100', service: 'membership-waitlist',
      message: 'Membership waitlist request\nHome airport: TEB (Teterboro, NJ)\nHours a year: 25 to 50\nAircraft size: Midsize jet\nRoutes: TEB to PBI, TEB to ASE',
    });
    expect(el.textContent).toContain("Thanks. You are on the list. We'll be in touch.");
    expect(sendConversion).not.toHaveBeenCalled();
  });

  it('a home airport typed and not picked is sent as typed; an empty routes box sends no routes line', async () => {
    const el = await render(Membership);
    await set(control(el, 'Name'), 'Test Member');
    await set(control(el, 'Email'), 'member@example.com');
    await set(control(el, 'Home airport'), 'Zzyzx Ranch');
    await set(control(el, 'Hours you fly'), 'Over 100');
    await set(control(el, 'Aircraft size'), 'Large jet');
    await submit(el);
    expect(posts[0].message).toBe('Membership waitlist request\nHome airport: Zzyzx Ranch\nHours a year: Over 100\nAircraft size: Large jet');
    expect(posts[0].phone).toBeUndefined();
  });

  it('the hours and aircraft size are choices; Light, Midsize and Large are offered', async () => {
    const el = await render(Membership);
    expect([...control(el, 'Hours you fly').options].map((o) => o.textContent)).toEqual(['Select', 'Under 25', '25 to 50', '50 to 100', 'Over 100']);
    expect([...control(el, 'Aircraft size').options].map((o) => o.textContent)).toEqual(['Select', 'Turboprop', 'Light jet', 'Midsize jet', 'Large jet']);
    expect(control(el, 'Hours you fly').required).toBe(true);
    expect(control(el, 'Routes you fly').required).toBe(false);
  });
});

describe('/empty-legs', () => {
  it('shows Joseph\'s words', async () => {
    const el = await render(EmptyLegs);
    expect(el.textContent).toContain('Empty legs · Coming soon');
    expect(el.querySelector('h1').textContent).toBe('One-way flights on aircraft that would otherwise fly empty.');
    expect(el.textContent).toContain('Tell us the routes you fly, and we will let you know when empty legs open on Penn Jets.');
    expect(el.querySelector('button[type="submit"]').textContent).toBe('Join the list');
    expect(field(el, 'Home airport')).toBeUndefined();
  });

  it('sends the two lines; routes are required and capped at 1,000 characters', async () => {
    const el = await render(EmptyLegs);
    const routes = control(el, 'Routes you fly');
    expect(routes.required).toBe(true);
    expect(routes.maxLength).toBe(ROUTES_MAX);
    expect(ROUTES_MAX).toBe(1000);
    await set(control(el, 'Name'), 'Test Flyer');
    await set(control(el, 'Email'), 'flyer@example.com');
    await set(routes, 'HPN to MIA, Dec to Mar');
    await submit(el);
    console.log('Empty legs payload:', JSON.stringify(shown(posts[0]), null, 1));
    expect(shown(posts[0])).toEqual({
      name: 'Test Flyer', email: 'flyer@example.com', service: 'empty-legs-waitlist',
      message: 'Empty legs waitlist request\nRoutes: HPN to MIA, Dec to Mar',
    });
    expect(sendConversion).not.toHaveBeenCalled();
  });

  it('the hidden bot field, when filled, sends nothing', async () => {
    const el = await render(EmptyLegs);
    await set(el.querySelector('input[name="website"]'), 'spam');
    await set(control(el, 'Name'), 'Bot');
    await set(control(el, 'Email'), 'bot@example.com');
    await set(control(el, 'Routes you fly'), 'x');
    await submit(el);
    expect(posts).toEqual([]);
  });

  it('a refused request shows the Contact page\'s error line', async () => {
    answer = () => ({ ok: false, status: 500, json: async () => ({ success: false }) });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const el = await render(EmptyLegs);
    await set(control(el, 'Name'), 'Test Flyer');
    await set(control(el, 'Email'), 'flyer@example.com');
    await set(control(el, 'Routes you fly'), 'HPN to MIA');
    await submit(el);
    expect(el.querySelector('[role="alert"]').textContent).toBe("Sorry, that didn't go through. Please try again, email joe@pennjets.com, or call (201) 241-2749.");
  });
});
