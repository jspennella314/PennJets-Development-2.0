// @vitest-environment happy-dom
// The Market Notes index, WO-4.59: each card is one real link, the thumbnail
// is the social crop when there is one, ten cards then ten more from the
// list already held, chips only for categories that have notes, and an
// uncategorised note under every chip. The never-fewer rule (WO-4.48) is
// tested where it lives, in blogIndex.test.js and blogApi.test.js; here it
// is only shown reaching the page.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import BlogList, { PAGE_SIZE } from './BlogList';
import { resetBuildListCache } from '../../../services/blogApi';
import { BUILD_LIST_PATH } from '../../../services/blogIndex';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const BLOB = 'https://algxvqsvihyabn9r.public.blob.vercel-storage.com/blog/x';
const DAY = 24 * 60 * 60 * 1000;
const T0 = Date.parse('2026-11-27T12:00:00.000Z');

// n notes, newest first. Every third has no category; of the rest, even
// numbers are market studies and odd numbers are market notes. Notes 0-13
// carry the crop; the rest only their own picture; note 20's is hotlinked.
function notes(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: `id-${i}`,
    slug: `note-${i}`,
    title: `Note ${i}`,
    excerpt: `Excerpt ${i}`,
    publishedAt: new Date(T0 - i * DAY).toISOString(),
    keywords: i % 3 === 2 ? ['jets'] : [i % 2 === 0 ? 'category:market-studies' : 'category:market-notes'],
    featuredImage: i === 20 ? 'https://wallpaperaccess.com/full/1.jpg' : `${BLOB}/${i}/main.webp`,
    featuredImageSocial: i < 14 ? `${BLOB}/${i}/social.webp` : null,
    author: { id: 'a', name: 'Joe', email: 'joe@pennjets.com' },
  }));
}

const json = (status, body) => ({ ok: status < 400, status, json: async () => body });

let location = null;
const Probe = () => { location = useLocation(); return null; };

let roots = [];
async function render({ build, crm, entry = '/blog' }) {
  const calls = [];
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    const u = String(url);
    calls.push(u);
    if (u === BUILD_LIST_PATH) return build ? json(200, { posts: build }) : json(404, {});
    if (/\/api\/public\/blog(\?|$)/.test(u)) {
      if (!crm) return json(500, {});
      const offset = Number(new URL(u).searchParams.get('offset') || 0);
      const limit = Number(new URL(u).searchParams.get('limit') || 10);
      const page = crm.slice(offset, offset + limit);
      return json(200, { posts: page, pagination: { total: crm.length, limit, offset, hasMore: offset + limit < crm.length } });
    }
    return json(404, {});
  }));
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <HelmetProvider>
        <MemoryRouter initialEntries={[entry]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/blog" element={<><BlogList /><Probe /></>} />
            <Route path="*" element={<Probe />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );
  });
  for (let i = 0; i < 5; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  return { el, calls };
}

const cards = (el) => [...el.querySelectorAll('a[data-note-card]')];
const titles = (el) => cards(el).map((a) => a.querySelector('h2').textContent);
const chips = (el) => [...el.querySelectorAll('button[aria-pressed]')];
const loadMore = (el) => [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Load more');
const click = async (node) => {
  await act(async () => { node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })); });
  for (let i = 0; i < 3; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
};
const listReads = (calls) => calls.filter((u) => /\/api\/public\/blog(\?|$)/.test(u));

beforeEach(() => {
  resetBuildListCache();
  location = null;
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a card is a real link', () => {
  it('is an anchor to /blog/<slug> holding the whole card, with nothing focusable inside', async () => {
    const all = notes(3);
    const { el } = await render({ build: all, crm: all });
    const [first] = cards(el);
    expect(first.tagName).toBe('A');
    expect(first.getAttribute('href')).toBe('/blog/note-0');
    expect(first.querySelector('h2').textContent).toBe('Note 0');
    expect(first.textContent).toContain('Excerpt 0');
    expect(first.querySelector('img')).not.toBeNull();
    expect(first.querySelectorAll('a, button, [tabindex], [onclick]').length).toBe(0);
    expect(first.className).toContain('focus-visible:ring-2');
  });

  it('a click goes to the note through the router', async () => {
    const all = notes(3);
    const { el } = await render({ build: all, crm: all });
    await click(cards(el)[1]);
    expect(location.pathname).toBe('/blog/note-1');
  });
});

describe('thumbnails', () => {
  it('the crop first, the note\'s own picture when there is no crop, nothing for a hotlinked one', async () => {
    const all = notes(21);
    const { el } = await render({ build: all, crm: all });
    await click(loadMore(el));
    await click(loadMore(el));
    const byTitle = Object.fromEntries(cards(el).map((a) => [a.querySelector('h2').textContent, a.querySelector('img')]));
    expect(byTitle['Note 0'].getAttribute('src')).toBe(`${BLOB}/0/social.webp`);
    expect(byTitle['Note 13'].getAttribute('src')).toBe(`${BLOB}/13/social.webp`);
    expect(byTitle['Note 14'].getAttribute('src')).toBe(`${BLOB}/14/main.webp`);
    expect(byTitle['Note 20']).toBeNull();
  });

  it('400 by 210, decoded off the main thread, lazy below the first three', async () => {
    const all = notes(6);
    const { el } = await render({ build: all, crm: all });
    const imgs = cards(el).map((a) => a.querySelector('img'));
    for (const img of imgs) {
      expect(img.getAttribute('width')).toBe('400');
      expect(img.getAttribute('height')).toBe('210');
      expect(img.getAttribute('decoding')).toBe('async');
      expect(img.getAttribute('alt')).toBe('');
    }
    expect(imgs.map((i) => i.getAttribute('loading'))).toEqual(['eager', 'eager', 'eager', 'lazy', 'lazy', 'lazy']);
  });
});

describe('ten at a time', () => {
  it('ten, then twenty, then all; the button goes when none remain; no CRM read for a click', async () => {
    const all = notes(26);
    const { el, calls } = await render({ build: all, crm: all });
    expect(PAGE_SIZE).toBe(10);
    expect(titles(el)).toEqual(all.slice(0, 10).map((n) => n.title));
    expect(el.textContent).toContain('26 notes');
    const reads = listReads(calls).length;
    const fetches = calls.length;

    await click(loadMore(el));
    expect(titles(el)).toEqual(all.slice(0, 20).map((n) => n.title));
    await click(loadMore(el));
    expect(titles(el)).toEqual(all.map((n) => n.title));
    expect(loadMore(el)).toBeUndefined();

    expect(listReads(calls).length).toBe(reads);
    expect(calls.length).toBe(fetches);
  });

  it('the button is 44 px tall and absent for ten notes or fewer', async () => {
    const { el } = await render({ build: notes(11), crm: notes(11) });
    expect(loadMore(el).className).toContain('min-h-[44px]');
    for (const { root, el: e } of roots) { await act(async () => root.unmount()); e.remove(); }
    roots = [];
    resetBuildListCache();
    const second = await render({ build: notes(10), crm: notes(10) });
    expect(cards(second.el).length).toBe(10);
    expect(loadMore(second.el)).toBeUndefined();
  });

  it('the newest note is the first card and the page has no hero: one h1, the list heading', async () => {
    const all = notes(12);
    const { el } = await render({ build: all, crm: all });
    expect(titles(el)[0]).toBe('Note 0');
    const h1 = [...el.querySelectorAll('h1')];
    expect(h1.map((h) => h.textContent)).toEqual(['Latest Market Notes']);
    expect(el.textContent).not.toContain('Stay informed with the latest industry trends');
  });
});

describe('never fewer than the build (WO-4.48) still reaches the page', () => {
  it('CRM down: the build\'s notes, ten then the rest', async () => {
    const { el } = await render({ build: notes(12), crm: null });
    expect(cards(el).length).toBe(10);
    expect(el.textContent).toContain('12 notes');
    await click(loadMore(el));
    expect(cards(el).length).toBe(12);
  });

  it('CRM shorter than the build: the build\'s list', async () => {
    const { el } = await render({ build: notes(12), crm: notes(5) });
    expect(el.textContent).toContain('12 notes');
  });
});

describe('chips', () => {
  it('only for categories that have notes', async () => {
    const onlyStudies = notes(6).map((n) => ({ ...n, keywords: ['category:market-studies'] }));
    const { el } = await render({ build: onlyStudies, crm: onlyStudies });
    expect(chips(el).map((b) => b.textContent.trim())).toEqual(['All', 'Market Studies']);
  });

  it('none at all when no note has a category', async () => {
    const plain = notes(4).map((n) => ({ ...n, keywords: [] }));
    const { el } = await render({ build: plain, crm: plain });
    expect(chips(el).length).toBe(0);
    expect(cards(el).length).toBe(4);
  });

  it('a chip filters the list already held: its category and every uncategorised note, with no CRM read', async () => {
    const all = notes(26);
    const { el, calls } = await render({ build: all, crm: all });
    const before = calls.length;
    await click(chips(el).find((b) => b.textContent.trim() === 'Market Studies'));
    expect(location.search).toBe('?category=market-studies');
    const expected = all.filter((n) => n.keywords[0] === 'category:market-studies' || n.keywords[0] === 'jets');
    expect(el.textContent).toContain(`${expected.length} notes`);
    expect(titles(el)).toEqual(expected.slice(0, 10).map((n) => n.title));
    expect(titles(el)).toContain('Note 2'); // uncategorised, shown under the chip
    expect(titles(el)).not.toContain('Note 1'); // a market note, not shown
    expect(el.querySelector('h1').textContent).toBe('Market Studies');
    expect(calls.length).toBe(before);
    expect(calls.some((u) => u.includes('category='))).toBe(false);
  });

  it('choosing a chip after "Load more" starts again at ten', async () => {
    const all = notes(40);
    const { el } = await render({ build: all, crm: all });
    await click(loadMore(el));
    expect(cards(el).length).toBe(20);
    await click(chips(el).find((b) => b.textContent.trim() === 'Market Notes'));
    expect(cards(el).length).toBe(10);
  });

  it('?category= in the address selects the chip on arrival', async () => {
    const all = notes(9);
    const { el } = await render({ build: all, crm: all, entry: '/blog?category=market-notes' });
    expect(chips(el).find((b) => b.getAttribute('aria-pressed') === 'true').textContent.trim()).toBe('Market Notes');
    // 1, 3 and 7 are market notes; 2, 5 and 8 have no category.
    expect(titles(el)).toEqual(['Note 1', 'Note 2', 'Note 3', 'Note 5', 'Note 7', 'Note 8']);
  });
});
