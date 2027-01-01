// @vitest-environment happy-dom
// /empty-legs (WO-4.86): heading, subline, Joseph's disclosure line and the
// contact gate; after PennForce answers success, the List/Map dropdown, one
// partner frame at a time (browser only, never in the prerender) and a plain
// link to /charter. Joseph's partner-name rule. The send is mocked: no test
// submits anything anywhere.

import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import fs from 'node:fs';
import path from 'node:path';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
// This file holds the switch-ON state (SHOW_FRAMES true), as built and
// audited. The shipped, switch-off state is in EmptyLegs.framesOff.test.jsx.
vi.mock('../../../content/emptyLegs', async (importOriginal) => ({ ...(await importOriginal()), SHOW_FRAMES: true }));
const sent = vi.hoisted(() => ({ calls: [], fail: false }));
vi.mock('../../../services/blogApi', () => ({
  blogApi: { submitLead: async (p) => { sent.calls.push(p); if (sent.fail) throw new Error('refused'); return { success: true }; } },
}));
import EmptyLegs from './EmptyLegs';
import { ERROR_LINE } from '../../../content/waitlists';
import { DISCLOSURE_LINE, FRAMES } from '../../../content/emptyLegs';
import { ROUTES } from '../../../seo/siteMeta';
import { NAVIGATION } from '../../layout/Header/navigation';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let roots = [];
let currentSearch = '';
function Where() { currentSearch = useLocation().search; return null; }
async function render(url = '/empty-legs') {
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
  return el;
}
beforeEach(() => { sent.calls = []; sent.fail = false; });
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  delete window.__pjPrerendering;
});

const setValue = async (input, value) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
};
const flush = async () => { for (let i = 0; i < 3; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };
async function passGate(el, { name = 'Test Visitor', email = 'visitor@example.com', phone = '2015550100', trap = '' } = {}) {
  const form = el.querySelector('[data-empty-legs-gate]');
  await setValue(form.querySelector('input[autocomplete="name"]'), name);
  await setValue(form.querySelector('input[autocomplete="email"]'), email);
  await setValue(form.querySelector('input[autocomplete="tel"]'), phone);
  if (trap) await setValue(form.querySelector('input[name="website"]'), trap);
  await act(async () => { form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); });
  await flush();
}
const noPartnerAddress = (el) => !/widget\.skyaccess\.com|bwgt_/.test(el.innerHTML);

const LINE = 'Penn Jets sources these empty legs through its booking partner, SkyAccess, which quotes, contracts and arranges each trip with FAA-certificated operators. Penn Jets earns a broker fee from SkyAccess when a flight is flown. Penn Jets LLC is an air charter broker under 14 CFR Part 295 and does not own or operate aircraft. Not seeing your route or dates? Penn Jets arranges charter nationwide for any trip not on this list.';

describe('the page (Joseph\'s words, 2027-01-01)', () => {
  const top = (el) => [...el.querySelector('h1').parentElement.children].map((n) => (n.matches('[data-empty-legs-gate]') ? 'form' : n.matches('[data-frame-box]') ? 'frame' : n.matches('[data-disclosure]') ? 'disclosure' : n.tagName.toLowerCase()));

  it('before the gate: heading, subline, disclosure line, the form; no dropdown, no frame, no partner address', async () => {
    const el = await render();
    expect(el.querySelector('h1').textContent).toBe('Empty Legs');
    expect(top(el)).toEqual(['h1', 'p', 'disclosure', 'form']);
    expect(el.querySelectorAll('p')[0].textContent).toBe('One-way flights on aircraft already positioned for a trip, at a fraction of the charter price.');
    expect(el.querySelector('select')).toBeNull();
    expect(el.querySelector('iframe')).toBeNull();
    expect(noPartnerAddress(el)).toBe(true);
  });

  it('after PennForce answers success: heading, subline, disclosure line, dropdown, frame, /charter link', async () => {
    const el = await render();
    await passGate(el);
    expect(top(el)).toEqual(['h1', 'p', 'disclosure', 'select', 'frame', 'p']);
    expect(el.querySelector('p:last-child a[href="/charter"]')).not.toBeNull();
    expect(el.querySelector('[data-empty-legs-gate]')).toBeNull();
  });

  it('the disclosure line is Joseph\'s final wording, whole; the first wording is nowhere', async () => {
    expect(DISCLOSURE_LINE).toBe(LINE);
    const el = await render();
    expect(el.querySelector('[data-disclosure]').textContent).toBe(LINE);
    expect(el.textContent).not.toMatch(/referral fee/i);
    expect(el.textContent).not.toMatch(/does not add to the price/i);
  });

  it('the dropdown is a real select named by the heading, List first and chosen, 44 px tall', async () => {
    const el = await render();
    await passGate(el);
    const select = el.querySelector('select');
    expect([...select.options].map((o) => [o.value, o.textContent])).toEqual([['list', 'List'], ['map', 'Map']]);
    expect(select.value).toBe('list');
    expect(select.getAttribute('aria-labelledby')).toBe(el.querySelector('h1').id);
    expect(select.className).toContain('min-h-[44px]');
  });
});

describe('one frame at a time, in the browser only', () => {
  it('List: the list frame as Joseph\'s code gives it, with his title', async () => {
    const el = await render();
    await passGate(el);
    const frames = el.querySelectorAll('iframe');
    expect(frames).toHaveLength(1);
    const f = frames[0];
    expect(f.getAttribute('src')).toBe('https://widget.skyaccess.com/widget/v1/embed?widgetKey=bwgt_cmx0swc1_2466e4ce050d');
    expect(f.getAttribute('title')).toBe('Empty legs list');
    expect(f.getAttribute('loading')).toBe('lazy');
    expect(f.getAttribute('allow')).toBe('clipboard-write');
    expect(f.getAttribute('width')).toBe('100%');
  });

  it('?view=map: after the gate, straight on the map frame, and only that one', async () => {
    const el = await render('/empty-legs?view=map');
    expect(el.querySelector('iframe')).toBeNull();
    await passGate(el);
    expect(sent.calls[0].message).toBe('Empty legs: asked to see the map.');
    expect(el.querySelector('select').value).toBe('map');
    const frames = el.querySelectorAll('iframe');
    expect(frames).toHaveLength(1);
    expect(frames[0].getAttribute('src')).toBe('https://widget.skyaccess.com/widget/v1/embed?widgetKey=bwgt_cmx0swc1_af5f06dbe32a');
    expect(frames[0].getAttribute('title')).toBe('Empty legs map');
    expect(el.querySelector('[data-disclosure]').textContent).toBe(LINE);
    expect(el.querySelector('a[href="/charter"]')).not.toBeNull();
  });

  it('choosing Map sets ?view=map and swaps the frame without asking again; choosing List takes it off', async () => {
    const el = await render();
    await passGate(el);
    const select = el.querySelector('select');
    await act(async () => { select.value = 'map'; select.dispatchEvent(new window.Event('change', { bubbles: true })); });
    expect(currentSearch).toBe('?view=map');
    expect([...el.querySelectorAll('iframe')].map((f) => f.getAttribute('title'))).toEqual(['Empty legs map']);
    expect(el.querySelector('[data-empty-legs-gate]')).toBeNull();
    expect(sent.calls).toHaveLength(1);
    await act(async () => { select.value = 'list'; select.dispatchEvent(new window.Event('change', { bubbles: true })); });
    expect(currentSearch).toBe('');
    expect([...el.querySelectorAll('iframe')].map((f) => f.getAttribute('title'))).toEqual(['Empty legs list']);
  });

  it('while the build prerenders the page: the words and the form, never a frame', async () => {
    window.__pjPrerendering = true;
    const el = await render();
    expect(el.querySelector('iframe')).toBeNull();
    expect(el.querySelector('[data-empty-legs-gate]')).not.toBeNull();
    expect(el.querySelector('[data-disclosure]').textContent).toBe(LINE);
    expect(noPartnerAddress(el)).toBe(true);
    expect(FRAMES.list.heightClass).toContain('h-[');
  });
});

describe('the keys in one place, and Joseph\'s partner-name rule', () => {
  const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(path.join(dir, d.name)) : [path.join(dir, d.name)]));
  const source = files('src').filter((f) => /\.(js|jsx|json)$/.test(f) && !/\.test\./.test(f));

  it('the two widget keys and the partner address live in src/content/emptyLegs.js only', () => {
    const holders = source.filter((f) => /bwgt_|widget\.skyaccess\.com/.test(fs.readFileSync(f, 'utf8')));
    expect(holders.map((f) => f.split(path.sep).join('/'))).toEqual(['src/content/emptyLegs.js']);
  });

  it('the partner\'s name is not in the title, description, heading, frame titles, menu or home page words', async () => {
    expect(JSON.stringify(ROUTES['/empty-legs'])).not.toMatch(/skyaccess/i);
    expect(ROUTES['/empty-legs']).toEqual({
      title: 'Empty Leg Flights | Penn Jets',
      description: 'Penn Jets brings you live empty leg flights, one-way trips on aircraft already positioned for a flight, at a fraction of the usual charter cost. Browse and book here, or ask Penn Jets to quote the trip directly.',
    });
    expect(JSON.stringify(NAVIGATION)).not.toMatch(/skyaccess/i);
    expect(FRAMES.list.title + FRAMES.map.title).not.toMatch(/skyaccess/i);
    const el = await render();
    expect(el.querySelector('h1').textContent).not.toMatch(/skyaccess/i);
    // On the page itself, the name is in the disclosure line only.
    const withoutLine = el.textContent.replace(LINE, '');
    expect(withoutLine).not.toMatch(/skyaccess/i);
    expect(fs.readFileSync('src/content/home.js', 'utf8')).not.toMatch(/skyaccess/i);
  });
});

describe('the contact gate (Joseph, 2027-01-01, sixth message)', () => {
  it('Name, Email and Phone, all required, with Joseph\'s consent line', async () => {
    const el = await render();
    const form = el.querySelector('[data-empty-legs-gate]');
    const labels = [...form.querySelectorAll('label')].map((l) => l.firstChild.textContent.trim());
    expect(labels).toEqual(['Name', 'Email', 'Phone']);
    for (const ac of ['name', 'email', 'tel']) expect(form.querySelector(`input[autocomplete="${ac}"]`).required).toBe(true);
    expect(form.textContent).toContain('By submitting, you agree to be contacted by Penn Jets about empty leg flights.');
    // The button's words stay on one line at every width (the lead, first pass).
    const button = form.querySelector('button[type="submit"]');
    expect(button.className).toContain('whitespace-nowrap');
    expect(button.className).toContain('shrink-0');
  });

  it('the payload exactly: the same path as the other forms, service empty-legs, one fixed line, no new key', async () => {
    const el = await render();
    await passGate(el, { phone: '+351 912 345 678' });
    expect(sent.calls).toEqual([{ name: 'Test Visitor', email: 'visitor@example.com', phone: '+351 912 345 678', service: 'empty-legs', message: 'Empty legs: asked to see the list.' }]);
  });

  it('WO-4.84\'s phone check: nine digits without a country code does not send and nothing opens', async () => {
    const el = await render();
    await passGate(el, { phone: '912345678' });
    expect(sent.calls).toHaveLength(0);
    expect(el.querySelector('#gate-phone-error').textContent).toBe('Please add your country code, for example +351 for Portugal.');
    expect(el.querySelector('iframe')).toBeNull();
    expect(noPartnerAddress(el)).toBe(true);
  });

  it('WO-4.84\'s email suggestion: shown once the field is left, never blocking', async () => {
    const el = await render();
    const mail = el.querySelector('input[autocomplete="email"]');
    await setValue(mail, 'ana@gymail.com');
    await act(async () => { mail.focus(); mail.blur(); mail.dispatchEvent(new window.FocusEvent('focusout', { bubbles: true })); });
    expect(el.querySelector('[data-email-suggestion]').textContent).toBe('Did you mean ana@gmail.com?');
  });

  it('the bot trap filled: nothing is sent and nothing opens', async () => {
    const el = await render();
    await passGate(el, { trap: 'http://spam.example' });
    expect(sent.calls).toHaveLength(0);
    expect(el.querySelector('[data-empty-legs-gate]')).not.toBeNull();
    expect(el.querySelector('iframe')).toBeNull();
  });

  it('a failed send: the site\'s error line, the form stays, no frame', async () => {
    sent.fail = true;
    const el = await render();
    await passGate(el);
    expect(sent.calls).toHaveLength(1);
    expect(el.textContent).toContain(ERROR_LINE);
    expect(el.querySelector('[data-empty-legs-gate]')).not.toBeNull();
    expect(el.querySelector('iframe')).toBeNull();
    expect(noPartnerAddress(el)).toBe(true);
  });

  it('nothing is remembered in the browser: no cookie, no storage, and a reload asks again', async () => {
    localStorage.clear(); sessionStorage.clear();
    const el = await render();
    await passGate(el);
    expect(el.querySelector('iframe')).not.toBeNull();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
    // A reload: the page mounts afresh.
    const again = await render();
    expect(again.querySelector('[data-empty-legs-gate]')).not.toBeNull();
    expect(again.querySelector('iframe')).toBeNull();
  });
});
