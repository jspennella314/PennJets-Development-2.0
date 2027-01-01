// @vitest-environment happy-dom
// /empty-legs (WO-4.86): heading, subline, the List/Map dropdown, Joseph's
// disclosure line, one partner frame at a time (browser only, never in the
// prerender), and a plain link to /charter. Joseph's partner-name rule.

import { describe, it, expect, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import fs from 'node:fs';
import path from 'node:path';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import EmptyLegs from './EmptyLegs';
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
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  delete window.__pjPrerendering;
});

const LINE = 'Penn Jets sources these empty legs through its booking partner, SkyAccess, which quotes, contracts and arranges each trip with FAA-certificated operators. Penn Jets earns a broker fee from SkyAccess when a flight is flown. Penn Jets LLC is an air charter broker under 14 CFR Part 295 and does not own or operate aircraft. Not seeing your route or dates? Penn Jets arranges charter nationwide for any trip not on this list.';

describe('the page (Joseph\'s words, 2027-01-01)', () => {
  it('heading, subline, dropdown, disclosure line, frame, /charter link, in that order', async () => {
    const el = await render();
    const h1 = el.querySelector('h1');
    expect(h1.textContent).toBe('Empty Legs');
    const order = [...el.querySelectorAll('h1, p, select, [data-frame-box]')].map((n) => n.tagName.toLowerCase() + (n.hasAttribute('data-frame-box') ? ':frame' : ''));
    expect(order).toEqual(['h1', 'p', 'select', 'p', 'div:frame', 'p']);
    expect(el.querySelectorAll('p')[0].textContent).toBe('One-way flights on aircraft already positioned for a trip, at a fraction of the charter price.');
    const link = el.querySelector('a[href="/charter"]');
    expect(link).not.toBeNull();
    expect(el.querySelectorAll('p')[2].contains(link)).toBe(true);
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
    const frames = el.querySelectorAll('iframe');
    expect(frames).toHaveLength(1);
    const f = frames[0];
    expect(f.getAttribute('src')).toBe('https://widget.skyaccess.com/widget/v1/embed?widgetKey=bwgt_cmx0swc1_2466e4ce050d');
    expect(f.getAttribute('title')).toBe('Empty legs list');
    expect(f.getAttribute('loading')).toBe('lazy');
    expect(f.getAttribute('allow')).toBe('clipboard-write');
    expect(f.getAttribute('width')).toBe('100%');
  });

  it('?view=map opens straight on the map frame, and only that one', async () => {
    const el = await render('/empty-legs?view=map');
    expect(el.querySelector('select').value).toBe('map');
    const frames = el.querySelectorAll('iframe');
    expect(frames).toHaveLength(1);
    expect(frames[0].getAttribute('src')).toBe('https://widget.skyaccess.com/widget/v1/embed?widgetKey=bwgt_cmx0swc1_af5f06dbe32a');
    expect(frames[0].getAttribute('title')).toBe('Empty legs map');
    expect(el.querySelector('[data-disclosure]').textContent).toBe(LINE);
    expect(el.querySelector('a[href="/charter"]')).not.toBeNull();
  });

  it('choosing Map sets ?view=map and swaps the frame; choosing List takes it off again', async () => {
    const el = await render();
    const select = el.querySelector('select');
    await act(async () => { select.value = 'map'; select.dispatchEvent(new window.Event('change', { bubbles: true })); });
    expect(currentSearch).toBe('?view=map');
    expect([...el.querySelectorAll('iframe')].map((f) => f.getAttribute('title'))).toEqual(['Empty legs map']);
    await act(async () => { select.value = 'list'; select.dispatchEvent(new window.Event('change', { bubbles: true })); });
    expect(currentSearch).toBe('');
    expect([...el.querySelectorAll('iframe')].map((f) => f.getAttribute('title'))).toEqual(['Empty legs list']);
  });

  it('while the build prerenders the page, no frame: the words and an empty box of the frame\'s height', async () => {
    window.__pjPrerendering = true;
    const el = await render();
    expect(el.querySelector('iframe')).toBeNull();
    expect(el.querySelector('[data-frame-box="list"]').className).toContain(FRAMES.list.heightClass);
    expect(el.querySelector('[data-disclosure]').textContent).toBe(LINE);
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
