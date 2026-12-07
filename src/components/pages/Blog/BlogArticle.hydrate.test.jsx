// @vitest-environment happy-dom
// A prerendered note hydrates from the data in its own page: no spinner, one
// background refresh that swaps on a difference and keeps the page on a
// failure, one view beacon. A slug with no data fetches as before. WO-4.60.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import BlogArticle from './BlogArticle';
import { packNote, sameNote, unpackNote } from './shippedNote';
import { blogApi, resetBuildListCache } from '../../../services/blogApi';
import { beginHydration, endHydration, RECORD_GLOBAL } from '../../../services/pageData';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const SLUG = 'cessna-citation-x-for-sale-2026-market-study';
const RAW = {
  id: 'n1', slug: SLUG, title: 'Cessna Citation X for Sale: 2026 Market Study', excerpt: 'Thirteen of 290 listed.',
  content: '<p>The lede.</p><p>Second paragraph.</p>', contentHtml: '<p>The lede.</p><p>Second paragraph.</p>',
  publishedAt: '2026-11-27T15:00:00.000Z', updatedAt: '2026-11-27T16:00:00.000Z',
  keywords: ['category:market-studies', 'citation x'], author: { id: 'a', name: 'Joseph Pennella', email: 'joe@pennjets.com' },
};
const RELATED_RAW = [1, 2, 3].map((i) => ({
  id: `r${i}`, slug: `related-${i}`, title: `Related ${i}`, excerpt: 'x', keywords: [],
  publishedAt: `2026-11-1${i}T12:00:00.000Z`, author: RAW.author,
}));
const shippedNote = () => blogApi.transformPost(RAW);
const shippedRelated = () => RELATED_RAW.map((p) => blogApi.transformPost(p));
const json = (status, body) => ({ ok: status < 400, status, json: async () => body });

// The page's data, as the prerender writes it and JSON.parse reads it back.
const pageData = () => JSON.parse(JSON.stringify({ path: `/blog/${SLUG}`, article: packNote(shippedNote()), related: shippedRelated() }));

const tree = (entry = `/blog/${SLUG}`) => (
  <HelmetProvider>
    <MemoryRouter initialEntries={[entry]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes><Route path="/blog/:slug" element={<BlogArticle />} /></Routes>
    </MemoryRouter>
  </HelmetProvider>
);

let roots = [];
let calls = [];
let spinners = 0;
let observer = null;

// article: what GET /api/public/blog/<slug> answers; a function may return a promise.
function stubFetch(article) {
  calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const u = String(url);
    calls.push(u);
    if (/\/view$/.test(u)) return json(204, {});
    if (/\/api\/public\/blog\/[^/?]+$/.test(u)) return article(u);
    return json(200, { posts: [], pagination: { total: 0, hasMore: false } });
  }));
}
const articleFetches = () => calls.filter((u) => /\/api\/public\/blog\/[^/?]+$/.test(u));
const beacons = () => calls.filter((u) => /\/view$/.test(u));
const settle = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };

function watchSpinner(el) {
  spinners = 0;
  observer = new MutationObserver(() => { if (el.querySelector('.animate-spin')) spinners += 1; });
  observer.observe(el, { childList: true, subtree: true });
}

async function renderHydrating() {
  beginHydration(pageData());
  const el = document.createElement('div');
  document.body.appendChild(el);
  watchSpinner(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => { root.render(tree()); });
  // The first render, before any fetch has answered.
  const first = { h1: el.querySelector('h1')?.textContent, spinner: !!el.querySelector('.animate-spin'), related: el.querySelectorAll('a[data-note-card]').length };
  endHydration();
  return { el, first };
}

beforeEach(() => {
  resetBuildListCache();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(async () => {
  observer?.disconnect();
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  endHydration();
  delete window[RECORD_GLOBAL];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a hydrated note renders from the data in its page', () => {
  it('the first render is the note, with its related notes and no spinner', async () => {
    stubFetch(() => new Promise(() => {})); // the CRM never answers
    const { el, first } = await renderHydrating();
    expect(first).toEqual({ h1: RAW.title, spinner: false, related: 3 });
    await settle();
    expect(el.textContent).toContain('Second paragraph.');
    expect(spinners).toBe(0);
  });

  it('real hydrateRoot over server-rendered HTML of the same data: nothing to recover from', async () => {
    stubFetch(() => json(200, RAW));
    beginHydration(pageData());
    const el = document.createElement('div');
    el.innerHTML = renderToString(tree());
    document.body.appendChild(el);
    const before = el.querySelector('h1');
    expect(before.textContent).toBe(RAW.title);
    const recovered = [];
    let root;
    await act(async () => { root = hydrateRoot(el, tree(), { onRecoverableError: (e) => recovered.push(e.message) }); });
    roots.push({ root, el });
    endHydration();
    await settle();
    expect(recovered).toEqual([]);
    expect(el.querySelector('h1')).toBe(before); // the same node: adopted, not rebuilt
  });
});

describe('the background refresh', () => {
  it('is one fetch; an unchanged note leaves the page alone', async () => {
    stubFetch(() => json(200, RAW));
    const { el } = await renderHydrating();
    const body = el.querySelector('article') || el;
    const before = body.innerHTML;
    await settle();
    expect(articleFetches().length).toBe(1);
    expect(body.innerHTML).toBe(before);
    expect(spinners).toBe(0);
  });

  it('a changed note replaces what is shown, with no spinner in between', async () => {
    let answer;
    stubFetch(() => new Promise((r) => { answer = r; }));
    const { el, first } = await renderHydrating();
    expect(first.h1).toBe(RAW.title);
    await act(async () => { answer(json(200, { ...RAW, title: 'Cessna Citation X: corrected', content: '<p>New lede.</p>', contentHtml: '<p>New lede.</p>' })); });
    await settle();
    expect(el.querySelector('h1').textContent).toBe('Cessna Citation X: corrected');
    expect(el.textContent).toContain('New lede.');
    expect(el.textContent).not.toContain('Second paragraph.');
    expect(spinners).toBe(0);
    expect(articleFetches().length).toBe(1);
  });

  it('a failed refresh keeps the note on the page and says so once, quietly', async () => {
    stubFetch(() => { throw new TypeError('Failed to fetch'); });
    const { el } = await renderHydrating();
    await settle();
    expect(el.querySelector('h1').textContent).toBe(RAW.title);
    expect(el.textContent).toContain('Second paragraph.');
    expect(el.textContent).not.toContain('Note Not Found');
    expect(spinners).toBe(0);
    const warnings = console.warn.mock.calls.map((c) => String(c[0])).filter((m) => m.includes('Could not refresh this note'));
    expect(warnings.length).toBe(1);
    expect(console.error.mock.calls.filter((c) => /Error (fetching blog post|loading article)/.test(String(c[0]))).length).toBe(0);
  });

  it('a 404 on refresh keeps the note too', async () => {
    stubFetch(() => json(404, { error: 'Not found' }));
    const { el } = await renderHydrating();
    await settle();
    expect(el.querySelector('h1').textContent).toBe(RAW.title);
  });
});

describe('the view beacon', () => {
  it('fires once after the hydrated render, with the utm_* from the address, and not again when the refresh swaps the note', async () => {
    stubFetch(() => json(200, { ...RAW, title: 'Changed' }));
    const bodies = [];
    const inner = globalThis.fetch;
    vi.stubGlobal('fetch', vi.fn(async (url, init) => { if (/\/view$/.test(String(url))) bodies.push(JSON.parse(init.body)); return inner(url, init); }));
    window.history.replaceState(null, '', `/blog/${SLUG}?utm_source=linkedin&utm_medium=social&utm_campaign=${SLUG}`);
    const { el } = await renderHydrating();
    await settle();
    expect(el.querySelector('h1').textContent).toBe('Changed');
    expect(beacons().length).toBe(1);
    expect(beacons()[0]).toContain(`/api/public/blog/${SLUG}/view`);
    expect(bodies[0]).toMatchObject({ utm_source: 'linkedin', utm_medium: 'social', utm_campaign: SLUG });
    window.history.replaceState(null, '', '/');
  });
});

describe('a slug with no data in the page', () => {
  it('fetches as before: spinner, then the note', async () => {
    let answer;
    stubFetch(() => new Promise((r) => { answer = r; }));
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    roots.push({ root, el });
    await act(async () => { root.render(tree()); });
    expect(el.querySelector('.animate-spin')).not.toBeNull();
    expect(el.querySelector('h1')).toBeNull();
    await act(async () => { answer(json(200, RAW)); });
    await settle();
    expect(el.querySelector('h1').textContent).toBe(RAW.title);
    expect(el.querySelector('.animate-spin')).toBeNull();
    expect(beacons().length).toBe(1);
  });

  it('data shipped for another note is not used', async () => {
    stubFetch(() => new Promise(() => {}));
    beginHydration({ ...pageData(), article: packNote({ ...shippedNote(), slug: 'another-note' }) });
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    roots.push({ root, el });
    await act(async () => { root.render(tree()); });
    expect(el.querySelector('.animate-spin')).not.toBeNull();
  });
});

describe('the note as it travels in its page', () => {
  it('an identical content is left out and put back', () => {
    const note = shippedNote();
    const packed = packNote(note);
    expect(packed.content).toBeUndefined();
    expect(packed.contentIsHtml).toBe(true);
    expect(sameNote(unpackNote(JSON.parse(JSON.stringify(packed))), note)).toBe(true);
  });

  it('a content that differs from contentHtml travels as it is', () => {
    const note = { ...shippedNote(), content: 'plain text' };
    expect(packNote(note)).toBe(note);
    expect(unpackNote(packNote(note)).content).toBe('plain text');
  });

  it('sameNote ignores key order and sees any changed field', () => {
    const a = shippedNote();
    const reordered = Object.fromEntries(Object.entries(a).reverse());
    expect(sameNote(a, reordered)).toBe(true);
    expect(sameNote(a, { ...a, excerpt: 'changed' })).toBe(false);
    expect(sameNote(a, { ...a, author: { ...a.author, name: 'Someone' } })).toBe(false);
    expect(sameNote(a, null)).toBe(false);
  });
});
