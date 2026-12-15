// @vitest-environment happy-dom
// ScrollToTop stands aside only for Back or Forward to a Market Notes list
// that remembered its count and scroll, which then puts the reader back
// itself. Every other route change still starts at the top. WO-4.64.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import ScrollToTop from './ScrollToTop';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let navigate;
const Nav = () => { navigate = useNavigate(); return null; };
let scrolls;
let root;
let el;

async function mount(url, state = null) {
  window.history.replaceState(state, '', url);
  el = document.createElement('div');
  document.body.appendChild(el);
  root = createRoot(el);
  await act(async () => {
    root.render(<BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><ScrollToTop /><Nav /></BrowserRouter>);
  });
}
const settle = async () => { for (let i = 0; i < 3; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };

beforeEach(() => {
  scrolls = [];
  vi.spyOn(window, 'scrollTo').mockImplementation((arg) => { scrolls.push(arg); });
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
  vi.restoreAllMocks();
});

describe('ScrollToTop', () => {
  it('a link to another page scrolls to the top', async () => {
    await mount('/about');
    scrolls.length = 0;
    await act(async () => { navigate('/blog'); });
    expect(scrolls).toEqual([{ top: 0, left: 0, behavior: 'smooth' }]);
  });

  it('Back to a list entry that remembered its place does not scroll to the top', async () => {
    await mount('/blog', { pjNotes: { count: 20, scrollY: 1500 } });
    await act(async () => { navigate('/blog/a-note'); });
    scrolls.length = 0;
    await act(async () => { window.history.back(); });
    await settle();
    expect(window.location.pathname).toBe('/blog');
    expect(scrolls).toEqual([]);
  });

  it('Back to a page with no list memory still scrolls to the top', async () => {
    await mount('/about');
    await act(async () => { navigate('/contact'); });
    scrolls.length = 0;
    await act(async () => { window.history.back(); });
    await settle();
    expect(window.location.pathname).toBe('/about');
    expect(scrolls).toEqual([{ top: 0, left: 0, behavior: 'smooth' }]);
  });
});
