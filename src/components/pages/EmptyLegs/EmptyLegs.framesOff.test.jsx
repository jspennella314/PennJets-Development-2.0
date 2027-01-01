// @vitest-environment happy-dom
// /empty-legs as shipped, the frames switched off (WO-4.86, Joseph 2027-01-01,
// "Ship it now, before SkyAccess activates"): the gate and its lead as built;
// after success "Coming soon." and the /charter link; no dropdown, no frame
// and no partner address in the document on any path. The switch-on state is
// held in EmptyLegs.test.jsx. The send is mocked: nothing is submitted.

import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const sent = vi.hoisted(() => ({ calls: [], fail: false }));
vi.mock('../../../services/blogApi', () => ({
  blogApi: { submitLead: async (p) => { sent.calls.push(p); if (sent.fail) throw new Error('refused'); return { success: true }; } },
}));
import EmptyLegs from './EmptyLegs';
import { SHOW_FRAMES, COMING_SOON } from '../../../content/emptyLegs';

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let roots = [];
async function render(url = '/empty-legs') {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[url]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes><Route path="/empty-legs" element={<EmptyLegs />} /></Routes>
      </MemoryRouter>
    );
  });
  return el;
}
beforeEach(() => { sent.calls = []; sent.fail = false; });
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
});
const setValue = async (input, value) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, value);
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
};
const flush = async () => { for (let i = 0; i < 3; i++) await act(async () => { await new Promise((r) => setTimeout(r, 0)); }); };
async function passGate(el) {
  const form = el.querySelector('[data-empty-legs-gate]');
  await setValue(form.querySelector('input[autocomplete="name"]'), 'Test Visitor');
  await setValue(form.querySelector('input[autocomplete="email"]'), 'visitor@example.com');
  await setValue(form.querySelector('input[autocomplete="tel"]'), '2015550100');
  await act(async () => { form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); });
  await flush();
}
const partnerFree = (el) => !/skyaccess\.com|bwgt_|<iframe/i.test(el.innerHTML) && !document.head.innerHTML.match(/skyaccess|mapbox/i);
const top = (el) => [...el.querySelector('h1').parentElement.children].map((n) => (n.matches('[data-empty-legs-gate]') ? 'form' : n.matches('[data-coming-soon]') ? 'coming-soon' : n.matches('[data-disclosure]') ? 'disclosure' : n.tagName.toLowerCase()));

describe('the frames switched off (as shipped)', () => {
  it('ships off, and the words are Joseph\'s, with the full stop', () => {
    expect(SHOW_FRAMES).toBe(false);
    expect(COMING_SOON).toBe('Coming soon.');
  });

  for (const url of ['/empty-legs', '/empty-legs?view=map']) {
    it(`${url}: the gate as built, then "Coming soon." and the /charter link; no dropdown, no frame, no partner address`, async () => {
      const el = await render(url);
      expect(top(el)).toEqual(['h1', 'p', 'disclosure', 'form']);
      expect(partnerFree(el)).toBe(true);
      await passGate(el);
      // The lead, exactly as built.
      expect(sent.calls).toEqual([{ name: 'Test Visitor', email: 'visitor@example.com', phone: '2015550100', service: 'empty-legs', message: `Empty legs: asked to see ${url.includes('map') ? 'the map' : 'the list'}.` }]);
      expect(top(el)).toEqual(['h1', 'p', 'disclosure', 'coming-soon', 'p']);
      expect(el.querySelector('[data-coming-soon]').textContent).toBe('Coming soon.');
      expect(el.querySelector('[data-coming-soon] + p a[href="/charter"]')).not.toBeNull();
      expect(el.querySelector('select')).toBeNull();
      expect(el.querySelector('iframe')).toBeNull();
      expect(partnerFree(el)).toBe(true);
      expect(document.querySelector('link[rel="preconnect"], link[rel="prefetch"], link[rel="dns-prefetch"], link[rel="preload"]')).toBeNull();
    });
  }

  it('a failed send keeps the gate: no "Coming soon."', async () => {
    sent.fail = true;
    const el = await render();
    await passGate(el);
    expect(el.querySelector('[data-empty-legs-gate]')).not.toBeNull();
    expect(el.querySelector('[data-coming-soon]')).toBeNull();
  });

  it('a reload asks again', async () => {
    const el = await render();
    await passGate(el);
    expect(el.querySelector('[data-coming-soon]')).not.toBeNull();
    const again = await render();
    expect(again.querySelector('[data-empty-legs-gate]')).not.toBeNull();
    expect(again.querySelector('[data-coming-soon]')).toBeNull();
  });
});
