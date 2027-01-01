// @vitest-environment happy-dom
// The home page's structure (Joseph's spec, 2026-10-21): three elements in
// the hero, three tiles, no "Why PennJets", no aircraft cards, nothing
// featured while the inventory is empty. WO-4.52.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Home from './Home';
import { CARDS, CHARTER_NOTE, cardsFor, cardSpans } from '../../../content/home';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let roots = [];
async function render() {
  // Every read answers empty: no note, no listing.
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ posts: [], listings: [], pagination: { total: 0, hasMore: false } }) })));
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <HelmetProvider>
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Home /></MemoryRouter>
      </HelmetProvider>,
    );
  });
  return el;
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the hero', () => {
  it('the slogan with the comma, one line, one button and nothing else', async () => {
    const el = await render();
    const hero = el.querySelector('header');
    expect(hero.querySelector('h1').textContent.trim()).toBe('The Access, You Deserve');
    expect([...hero.querySelectorAll('p')].map((p) => p.textContent.trim())).toEqual(['Independent aircraft brokerage and consulting.']);
    expect([...hero.querySelectorAll('button, a')].map((b) => b.textContent.trim())).toEqual(['Request a Charter Quote']);
    expect(hero.textContent).not.toMatch(/Talk to a Broker|Part 135|shows you the numbers/);
  });
});

describe('the tiles', () => {
  // The waitlist switch is off (WO-4.82): four cards, Empty Legs fourth
  // (WO-4.86). The five are held below.
  it('the heading, then four cards in Joseph\'s order, each a title, one line and one button; the Part 135 line under them (WO-4.80)', async () => {
    const el = await render();
    const section = el.querySelector('section[aria-labelledby="paths"]');
    expect(section.querySelector('h2').textContent.trim()).toBe('Charter, share or own, with someone who shows you the numbers.');
    const cards = [...section.querySelectorAll('[data-home-cards] > li')];
    expect(cards.map((li) => [li.querySelector('h3').textContent, li.querySelector('p').textContent, li.querySelector('a').getAttribute('href')])).toEqual([
      ['Charter', 'Best for one trip at a time.', '/charter'],
      ['PennShare', 'Best for flying often without owning the whole aircraft.', '/pennshare'],
      ['Consulting', 'Best for buying, selling or managing an aircraft with someone on your side.', '/consulting'],
      ['Empty Legs', 'Live one-way flights at a fraction of the charter price.', '/empty-legs'],
    ]);
    for (const li of cards) { expect(li.querySelectorAll('a')).toHaveLength(1); expect(li.querySelector('a').className).toContain('min-h-[44px]'); }
    // Joseph's buttons (2026-12-27).
    expect(cards.map((li) => li.querySelector('a').textContent.trim())).toEqual(['Request a quote', 'Explore PennShare', 'Start a conversation', 'Browse empty legs']);
    // Joseph's rule (WO-4.86): no partner name on the home page.
    expect(el.textContent).not.toMatch(/skyaccess/i);
    expect(section.querySelector('[data-home-cards] + p').textContent).toBe(CHARTER_NOTE);
    expect(CARDS).toHaveLength(4);
    expect(cards.map((li) => li.className.match(/(sm|lg):col-span-\d/g) || [])).toEqual([['lg:col-span-3'], ['lg:col-span-3'], ['lg:col-span-3'], ['lg:col-span-3']]);
    expect(el.textContent).not.toContain('Tell us the mission and the budget');
  });

  it('with the switch on, five cards: Membership "Coming soon" to its waitlist page, Empty Legs after Consulting (WO-4.86)', () => {
    const five = cardsFor(true);
    expect(five.map((c) => [c.title, c.line, c.to])).toEqual([
      ['Charter', 'Best for one trip at a time.', '/charter'],
      ['PennShare', 'Best for flying often without owning the whole aircraft.', '/pennshare'],
      ['Membership', 'Coming soon', '/membership'],
      ['Consulting', 'Best for buying, selling or managing an aircraft with someone on your side.', '/consulting'],
      ['Empty Legs', 'Live one-way flights at a fraction of the charter price.', '/empty-legs'],
    ]);
    expect(cardsFor(false).map((c) => c.title)).toEqual(['Charter', 'PennShare', 'Consulting', 'Empty Legs']);
  });

  it('the spans fill every row: two columns from 640 px, six tracks from 1024 px', () => {
    const fill = (spans, cols, prefix) => {
      // Lay the cards out and check that every row is full.
      let used = 0;
      for (const s of spans) {
        const m = s.match(new RegExp(prefix + ':col-span-(\\d)'));
        const w = Math.min(cols, m ? Number(m[1]) : 1);
        if (used + w > cols) { if (used !== cols) return false; used = 0; }
        used += w; if (used === cols) used = 0;
      }
      return used === 0;
    };
    for (const n of [3, 4, 5]) {
      const spans = cardSpans(n);
      expect(spans).toHaveLength(n);
      expect(fill(spans, 2, 'sm')).toBe(true);
      expect(fill(spans, 6, 'lg')).toBe(true);
    }
  });
});

describe('what left the page', () => {
  it('no Why PennJets, no aircraft cards, no off-market footnote, no featured block, no page footer', async () => {
    const el = await render();
    expect(el.textContent).not.toMatch(/Why PennJets|Representative aircraft types|Falcon 900|Premier 1A|Off-Market|Simplified|Featured Listing/);
    expect(el.querySelector('article')).toBeNull();
    expect(el.querySelector('footer')).toBeNull();
    expect(el.querySelector('section[aria-labelledby="featured-listing"]')).toBeNull();
  });
});
