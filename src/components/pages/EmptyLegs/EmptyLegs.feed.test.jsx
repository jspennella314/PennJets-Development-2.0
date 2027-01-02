// @vitest-environment happy-dom
// /empty-legs with flights in the site's feed (WO-4.87): the gate first, then
// the list, the area filter and a request per flight. The send and the feed
// are mocked: nothing is submitted or fetched.

import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';

const sent = vi.hoisted(() => ({ calls: [], fail: false }));
vi.mock('../../../services/blogApi', () => ({
  blogApi: { submitLead: async (p) => { sent.calls.push(p); if (sent.fail) throw new Error('refused'); return { success: true }; } },
}));
import EmptyLegs from './EmptyLegs';
import { DISCLOSURE_LINE, LEGS, LEGS_DISCLOSURE_LINE } from '../../../content/emptyLegs';
import { ERROR_LINE } from '../../../content/waitlists';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const DAY = 86400000;
const leg = (id, from, to, days) => ({
  id, from: { icao: from, code: from.slice(1), name: `${from} field`, city: 'Somewhere' }, to: { icao: to, code: to.slice(1), name: null, city: null },
  start: new Date(Date.now() + days * DAY).toISOString(), end: new Date(Date.now() + days * DAY).toISOString(), aircraft: 'Hawker 800XP', size: 'Midsize jet', seats: 8,
});
const LEGS_IN = [leg(11, 'KTEB', 'KPBI', 2), leg(12, 'KOPF', 'KTEB', 3)];

let roots = []; let search = '';
function Where() { search = useLocation().search; return null; }
const flush = async () => { for (let i = 0; i < 4; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };
async function render(url, legs = LEGS_IN) {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ fetchedAt: new Date().toISOString(), legs }) })));
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[url]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes><Route path="/empty-legs" element={<><EmptyLegs /><Where /></>} /></Routes>
      </MemoryRouter>
    );
  });
  await flush();
  return el;
}
beforeEach(() => { sent.calls = []; sent.fail = false; });
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  vi.unstubAllGlobals();
});
const set = async (el, proto, value, type) => act(async () => {
  Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, value);
  el.dispatchEvent(new window.Event(type, { bubbles: true }));
});
async function passGate(el) {
  const f = el.querySelector('[data-empty-legs-gate]');
  await set(f.querySelector('input[autocomplete="name"]'), window.HTMLInputElement, 'Test Visitor', 'input');
  await set(f.querySelector('input[autocomplete="email"]'), window.HTMLInputElement, 'visitor@example.com', 'input');
  await set(f.querySelector('input[autocomplete="tel"]'), window.HTMLInputElement, '2015550100', 'input');
  await act(async () => { f.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); });
  await flush();
}
const ids = (el) => [...el.querySelectorAll('[data-leg]')].map((n) => n.dataset.leg);
const click = async (b) => { await act(async () => { b.click(); }); await flush(); };

describe('/empty-legs with flights', () => {
  it('asks for the contact first, with the disclosure line for these flights, then lists them', async () => {
    const el = await render('/empty-legs');
    expect(el.querySelector('[data-disclosure]').textContent).toBe(LEGS_DISCLOSURE_LINE);
    expect(ids(el)).toEqual([]);
    await passGate(el);
    expect(ids(el)).toEqual(['11', '12']);
    expect(el.querySelector('[data-coming-soon]')).toBeNull();
    expect(el.textContent).toContain('Hawker 800XP · Midsize jet · Up to 8 seats');
    expect(el.textContent).not.toMatch(/skyaccess|aviapages|\$/i);
  });
  it('?area= opens on that area; changing it keeps the campaign values; an empty area says so', async () => {
    const el = await render('/empty-legs?utm_source=google&area=florida');
    await passGate(el);
    expect(ids(el)).toEqual(['12']);
    await set(el.querySelector('select'), window.HTMLSelectElement, 'texas', 'change');
    await flush();
    expect(new URLSearchParams(search).get('area')).toBe('texas');
    expect(new URLSearchParams(search).get('utm_source')).toBe('google');
    expect(el.querySelector('[data-no-legs]').textContent).toBe(LEGS.none);
  });
  it('a request sends the same contact and names the flight, once; a failure can be tried again', async () => {
    const el = await render('/empty-legs');
    await passGate(el);
    sent.fail = true;
    const button = () => el.querySelector('[data-leg="11"] button');
    await click(button());
    expect(el.querySelector('[data-leg="11"] [role="alert"]').textContent).toBe(ERROR_LINE);
    sent.fail = false;
    await click(button());
    const last = sent.calls.at(-1);
    expect(last).toMatchObject({ name: 'Test Visitor', email: 'visitor@example.com', phone: '2015550100', service: 'empty-legs' });
    expect(Object.keys(last).sort()).toEqual(['email', 'message', 'name', 'phone', 'service']);
    expect(last.message).toMatch(/^Empty legs: requested KTEB to KPBI, .+, Hawker 800XP \(Aviapages empty leg 11\)\.$/);
    expect(button()).toBeNull();
    expect(el.querySelector('[data-leg="11"]').textContent).toContain(LEGS.sent);
    expect(el.querySelector('[data-leg="12"] button')).not.toBeNull();
  });
  it('no flights: the page as it was', async () => {
    const el = await render('/empty-legs', []);
    expect(el.querySelector('[data-disclosure]').textContent).toBe(DISCLOSURE_LINE);
    await passGate(el);
    expect(el.querySelector('[data-coming-soon]')).not.toBeNull();
  });
});
