// @vitest-environment happy-dom
// The prerendered index hydrates from the first ten notes, the count and the
// categories carried in its page; the whole list then replaces them. A
// ?category= in the address is applied after the hydration render, because
// the static page is the unfiltered index. WO-4.60.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import BlogList from './BlogList';
import { blogApi, resetBuildListCache } from '../../../services/blogApi';
import { BUILD_LIST_PATH } from '../../../services/blogIndex';
import { beginHydration, endHydration, RECORD_GLOBAL } from '../../../services/pageData';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const T0 = Date.parse('2026-11-27T12:00:00.000Z');
const ALL = Array.from({ length: 26 }, (_, i) => ({
  id: `id-${i}`, slug: `note-${i}`, title: `Note ${i}`, excerpt: `Excerpt ${i}`,
  publishedAt: new Date(T0 - i * 86400000).toISOString(),
  keywords: i % 3 === 2 ? [] : [i % 2 === 0 ? 'category:market-studies' : 'category:market-notes'],
  featuredImage: null, featuredImageSocial: null, author: { id: 'a', name: 'Joe', email: 'joe@pennjets.com' },
}));
const pageData = () => JSON.parse(JSON.stringify({
  path: '/blog',
  index: { posts: ALL.slice(0, 10).map((p) => blogApi.transformPost(p)), total: 26, categories: ['market-studies', 'market-notes'] },
}));
const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
const tree = (entry = '/blog') => (
  <HelmetProvider>
    <MemoryRouter initialEntries={[entry]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes><Route path="/blog" element={<BlogList />} /></Routes>
    </MemoryRouter>
  </HelmetProvider>
);
const cards = (el) => [...el.querySelectorAll('a[data-note-card]')];
const chips = (el) => [...el.querySelectorAll('button[aria-pressed]')].map((b) => b.textContent.trim());
const settle = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };

// IntersectionObserver as a switch the test throws (WO-4.64).
let observers = [];
class FakeIO {
  constructor(cb) { this.cb = cb; this.targets = []; observers.push(this); }
  observe(t) { this.targets.push(t); }
  disconnect() { this.targets = []; observers = observers.filter((o) => o !== this); }
  unobserve() {}
}
const nearEnd = async () => {
  for (const o of [...observers]) if (o.targets.length) o.cb(o.targets.map((target) => ({ target, isIntersecting: true })));
  await settle();
};

let roots = [];
let release;
function stubFetch({ hold = false } = {}) {
  const gate = hold ? new Promise((r) => { release = r; }) : Promise.resolve();
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const u = String(url);
    await gate;
    if (u === BUILD_LIST_PATH) return json(200, { posts: ALL });
    return json(200, { posts: ALL, pagination: { total: ALL.length, hasMore: false } });
  }));
}

beforeEach(() => { observers = []; vi.stubGlobal('IntersectionObserver', FakeIO); window.history.replaceState(null, '', '/'); resetBuildListCache(); vi.spyOn(console, 'error').mockImplementation(() => {}); vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  endHydration();
  delete window[RECORD_GLOBAL];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function renderHydrating(entry) {
  beginHydration(pageData());
  const el = document.createElement('div');
  document.body.appendChild(el);
  const html = renderToString(tree(entry));
  el.innerHTML = html;
  const firstCard = el.querySelector('a[data-note-card]');
  const recovered = [];
  let root;
  await act(async () => { root = hydrateRoot(el, tree(entry), { onRecoverableError: (e) => recovered.push(e.message) }); });
  roots.push({ root, el });
  endHydration();
  return { el, html, firstCard, recovered };
}

describe('the hydrated index', () => {
  it('starts from the shipped first page: ten cards, the full count, the chips, no spinner, nothing to recover from', async () => {
    stubFetch({ hold: true });
    const { el, html, firstCard, recovered } = await renderHydrating('/blog');
    expect(html).not.toContain('animate-spin');
    expect(cards(el).length).toBe(10);
    expect(cards(el)[0]).toBe(firstCard); // adopted, not rebuilt
    expect(el.textContent).toContain('26 notes');
    expect(chips(el)).toEqual(['All', 'Market Studies', 'Market Notes']);
    // No button since WO-4.64. The sentinel is in the first render, as it is
    // in the prerendered HTML (26 notes, ten shown), but nothing is revealed
    // until the whole list is here: the ten shipped cards are all it holds.
    expect([...el.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Load more')).toBe(false);
    expect(html).toContain('data-reveal-sentinel');
    expect(el.querySelector('[data-reveal-sentinel]')).toBe(firstCard.closest('section').querySelector('[data-reveal-sentinel]'));
    expect(observers.filter((o) => o.targets.length).length).toBe(0);
    expect(recovered).toEqual([]);
    release();
    await settle();
    expect(recovered).toEqual([]);
  });

  it('the whole list then replaces the first page, and nearing the end shows twenty', async () => {
    stubFetch();
    const { el } = await renderHydrating('/blog');
    await settle();
    expect(el.querySelector('[data-reveal-sentinel]')).not.toBeNull();
    await nearEnd();
    expect(cards(el).length).toBe(20);
    expect(el.textContent).toContain('26 notes');
  });

  it('a remembered count (a reload, or a return from another site) hydrates at ten, then restores the count and the scroll', async () => {
    const scrolls = [];
    vi.spyOn(window, 'scrollTo').mockImplementation((x, y) => { scrolls.push(typeof x === 'object' ? x.top : y); });
    window.history.replaceState({ pjNotes: { count: 20, scrollY: 1800 } }, '', '/blog');
    stubFetch();
    const { el, recovered } = await renderHydrating('/blog');
    expect(recovered).toEqual([]);
    await settle();
    expect(cards(el).length).toBe(20);
    expect(scrolls).toContain(1800);
    expect(recovered).toEqual([]);
  });

  it('?category= is applied after the hydration render, not during it', async () => {
    stubFetch({ hold: true });
    const { el, html, recovered } = await renderHydrating('/blog?category=market-notes');
    // The server HTML is the unfiltered index, as the static file is.
    expect(html).toContain('Latest Market Notes');
    expect(recovered).toEqual([]);
    await settle();
    expect(el.querySelector('h1').textContent).toBe('Market Notes');
    expect(cards(el).every((a) => !a.textContent.includes('Market Studies'))).toBe(true);
    release();
    await settle();
    expect(recovered).toEqual([]);
  });

  it('an empty answer never replaces the notes already on the page', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(500, {})));
    const { el } = await renderHydrating('/blog');
    await settle();
    expect(cards(el).length).toBe(10);
    expect(el.textContent).toContain('26 notes');
  });

  it('without data in the page it loads as before (createRoot): spinner, then the list', async () => {
    stubFetch({ hold: true });
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    roots.push({ root, el });
    await act(async () => { root.render(tree()); });
    expect(el.querySelector('.animate-spin')).not.toBeNull();
    release();
    await settle();
    expect(cards(el).length).toBe(10);
  });
});
