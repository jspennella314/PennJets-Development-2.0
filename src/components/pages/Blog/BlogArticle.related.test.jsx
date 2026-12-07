// @vitest-environment happy-dom
// "More Market Notes" under a note: each card is one real link to
// /blog/<slug>, the whole card, with the crop as its picture. WO-4.59.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import BlogArticle from './BlogArticle';
import { resetBuildListCache } from '../../../services/blogApi';
import { BUILD_LIST_PATH } from '../../../services/blogIndex';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const BLOB = 'https://algxvqsvihyabn9r.public.blob.vercel-storage.com/blog/x';
const author = { id: 'a', name: 'Joe', email: 'joe@pennjets.com' };
const note = (i, extra = {}) => ({
  id: `id-${i}`, slug: `note-${i}`, title: `Note ${i}`, excerpt: 'x', keywords: [],
  publishedAt: new Date(Date.parse('2026-11-27T12:00:00.000Z') - i * 86400000).toISOString(),
  featuredImage: `${BLOB}/${i}/main.webp`, featuredImageSocial: `${BLOB}/${i}/social.webp`, author, ...extra,
});
const LIST = [note(0), note(1), note(2, { featuredImageSocial: null }), note(3), note(4)];
const json = (status, body) => ({ ok: status < 400, status, json: async () => body });

let roots = [];
beforeEach(() => { resetBuildListCache(); vi.spyOn(console, 'error').mockImplementation(() => {}); vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('related notes are real links', () => {
  it('three anchors to /blog/<slug>, nothing focusable inside, the crop first', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      const u = String(url);
      if (u === BUILD_LIST_PATH) return json(200, { posts: LIST });
      if (/\/view$/.test(u)) return json(204, {});
      if (/\/api\/public\/blog\/note-0$/.test(u)) return json(200, { ...note(0), content: '<p>Body</p>', contentHtml: '<p>Body</p>' });
      if (/\/api\/public\/blog(\?|$)/.test(u)) return json(200, { posts: LIST, pagination: { total: LIST.length, hasMore: false } });
      return json(404, {});
    }));
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    roots.push({ root, el });
    await act(async () => {
      root.render(
        <HelmetProvider>
          <MemoryRouter initialEntries={['/blog/note-0']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes><Route path="/blog/:slug" element={<BlogArticle />} /></Routes>
          </MemoryRouter>
        </HelmetProvider>
      );
    });
    for (let i = 0; i < 5; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); });

    const cards = [...el.querySelectorAll('a[data-note-card]')];
    expect(cards.map((a) => a.getAttribute('href'))).toEqual(['/blog/note-1', '/blog/note-2', '/blog/note-3']);
    for (const a of cards) {
      expect(a.querySelectorAll('a, button, [tabindex]').length).toBe(0);
      expect(a.className).toContain('focus-visible:ring-2');
      expect(a.querySelector('img').getAttribute('width')).toBe('400');
      expect(a.querySelector('img').getAttribute('height')).toBe('210');
    }
    expect(cards[0].querySelector('h3').textContent).toBe('Note 1');
    expect(cards[0].querySelector('img').getAttribute('src')).toBe(`${BLOB}/1/social.webp`);
    expect(cards[1].querySelector('img').getAttribute('src')).toBe(`${BLOB}/2/main.webp`);
  });
});
