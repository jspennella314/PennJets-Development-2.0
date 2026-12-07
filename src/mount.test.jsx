// @vitest-environment happy-dom
// Which React entry point a page gets: hydrateRoot when the prerendered page
// is there and carries its data for this address, createRoot otherwise.
// WO-4.60.

import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount } from './mount.jsx';
import {
  DATA_SCRIPT_ID, endHydration, isHydrating, prerendered, readPageData, record,
  RECORD_GLOBAL, serializePageData, shouldHydrate,
} from './services/pageData';

function page({ root = '<main>prerendered</main>', data } = {}) {
  document.body.innerHTML = `<div id="root">${root}</div>`;
  if (data !== undefined) {
    const s = document.createElement('script');
    s.id = DATA_SCRIPT_ID;
    s.type = 'application/json';
    s.textContent = typeof data === 'string' ? data : serializePageData(data);
    document.body.appendChild(s);
  }
  return document.getElementById('root');
}

function run(container, pathname) {
  const render = vi.fn();
  const createRoot = vi.fn(() => ({ render }));
  const hydrateRoot = vi.fn();
  const used = mount({ container, doc: document, pathname, app: null, createRoot, hydrateRoot });
  return { used, createRoot, hydrateRoot, render };
}

afterEach(() => { endHydration(); document.body.innerHTML = ''; delete window[RECORD_GLOBAL]; });

describe('mount chooses hydrateRoot or createRoot', () => {
  it('hydrates a prerendered page that carries its data for this address', () => {
    const container = page({ data: { path: '/blog/a-note', article: { slug: 'a-note' } } });
    const { used, createRoot, hydrateRoot } = run(container, '/blog/a-note');
    expect(used).toBe('hydrate');
    expect(hydrateRoot).toHaveBeenCalledTimes(1);
    expect(hydrateRoot.mock.calls[0][0]).toBe(container);
    expect(typeof hydrateRoot.mock.calls[0][2].onRecoverableError).toBe('function');
    expect(createRoot).not.toHaveBeenCalled();
    expect(isHydrating()).toBe(true);
    expect(prerendered('article')).toEqual({ slug: 'a-note' });
  });

  it('a trailing slash on the address is the same page', () => {
    expect(run(page({ data: { path: '/blog' } }), '/blog/').used).toBe('hydrate');
  });

  it('renders from nothing when there is no data script (a route left on createRoot)', () => {
    const { used, createRoot, hydrateRoot, render } = run(page(), '/charter');
    expect(used).toBe('render');
    expect(createRoot).toHaveBeenCalledTimes(1);
    expect(render).toHaveBeenCalledTimes(1);
    expect(hydrateRoot).not.toHaveBeenCalled();
    expect(isHydrating()).toBe(false);
  });

  it('renders from nothing when #root is empty (the unprerendered shell)', () => {
    expect(run(page({ root: '', data: { path: '/' } }), '/').used).toBe('render');
  });

  it('renders from nothing when the data was written for another address (the deep-link shim)', () => {
    const { used, hydrateRoot } = run(page({ data: { path: '/' } }), '/blog/a-brand-new-note');
    expect(used).toBe('render');
    expect(hydrateRoot).not.toHaveBeenCalled();
  });

  it('renders from nothing when the data script cannot be read', () => {
    expect(run(page({ data: '{not json' }), '/').used).toBe('render');
    expect(run(page({ data: '[1,2]' }), '/').used).toBe('render');
  });
});

describe('page data', () => {
  it('is readable only during hydration', () => {
    const container = page({ data: { path: '/', year: 2026 } });
    expect(prerendered('year')).toBeUndefined();
    run(container, '/');
    expect(prerendered('year')).toBe(2026);
    expect(prerendered('missing')).toBeUndefined();
    endHydration();
    expect(prerendered('year')).toBeUndefined();
  });

  it('shouldHydrate needs a container with content, data, and the same path', () => {
    const container = page({ data: { path: '/about' } });
    const data = readPageData(document);
    expect(shouldHydrate(container, data, '/about')).toBe(true);
    expect(shouldHydrate(container, null, '/about')).toBe(false);
    expect(shouldHydrate(null, data, '/about')).toBe(false);
    expect(shouldHydrate(container, data, '/buy')).toBe(false);
  });

  it('record collects what a page rendered with, for the prerender to read', () => {
    record('year', 2026);
    record('index', { total: 3 });
    expect(window[RECORD_GLOBAL]).toEqual({ year: 2026, index: { total: 3 } });
    record('year', undefined);
    expect(window[RECORD_GLOBAL]).toEqual({ index: { total: 3 } });
  });

  it('a note body cannot close the data script, and reads back unchanged', () => {
    const body = '<p>a</p></script><script>alert(1)</script><!-- x -->';
    const out = serializePageData({ path: '/blog/x', article: { contentHtml: body } });
    expect(out).not.toContain('<');
    const container = page({ data: out });
    expect(document.querySelectorAll('script').length).toBe(1);
    expect(readPageData(document).article.contentHtml).toBe(body);
    expect(container.firstElementChild).not.toBeNull();
  });
});
