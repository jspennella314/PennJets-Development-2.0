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
import { CARDS, CHARTER_NOTE } from '../../../content/home';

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
  it('the heading, then five cards in Joseph\'s order, each a title, one line and one button; the Part 135 line under them (WO-4.80)', async () => {
    const el = await render();
    const section = el.querySelector('section[aria-labelledby="paths"]');
    expect(section.querySelector('h2').textContent.trim()).toBe('Charter, share or own, with someone who shows you the numbers.');
    const cards = [...section.querySelectorAll('[data-home-cards] > li')];
    expect(cards.map((li) => [li.querySelector('h3').textContent, li.querySelector('p').textContent, li.querySelector('a').getAttribute('href')])).toEqual([
      ['Charter', 'Best for one trip at a time.', '/charter'],
      ['PennShare', 'Best for flying often without owning the whole aircraft.', '/pennshare'],
      ['Membership', 'Coming soon', '/membership'],
      ['Empty Legs', 'Coming soon', '/empty-legs'],
      ['Consulting', 'Best for buying, selling or managing an aircraft with someone on your side.', '/consulting'],
    ]);
    for (const li of cards) { expect(li.querySelectorAll('a')).toHaveLength(1); expect(li.querySelector('a').className).toContain('min-h-[44px]'); }
    expect(section.querySelector('[data-home-cards] + p').textContent).toBe(CHARTER_NOTE);
    expect(CARDS).toHaveLength(5);
    expect(el.textContent).not.toContain('Tell us the mission and the budget');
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
