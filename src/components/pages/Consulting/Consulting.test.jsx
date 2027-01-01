// @vitest-environment happy-dom
// Consulting after the Buy and Sell pages were removed (WO-4.76 B): Joseph's
// sentence near the top, ?model= starting the request, and the lead it sends.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Consulting from './Consulting';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const sent = vi.hoisted(() => []);
vi.mock('../../../services/blogApi', () => ({
  blogApi: { submitLead: vi.fn(async (payload) => { sent.push(payload); return { success: true }; }) },
}));

let roots = [];
async function render(url, element = <Consulting />, path = '/consulting') {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[url]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path={path} element={element} />
          <Route path="/consulting" element={<Consulting />} />
        </Routes>
      </MemoryRouter>
    );
  });
  return el;
}
const setValue = async (input, value) => {
  const proto = input.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(input, value);
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
  });
};

beforeEach(() => { sent.length = 0; });
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
});

describe('Consulting (WO-4.76 B)', () => {
  it('shows Joseph\'s sentence right under the heading, then the Buy, Sell and Management sections (WO-4.80)', async () => {
    const el = await render('/consulting');
    const h1 = el.querySelector('h1');
    expect(h1.nextElementSibling.textContent).toBe('Buying or selling an aircraft? Penn Jets works with you from the first search or valuation through closing.');
    const sections = [...el.querySelectorAll('section[id]')];
    expect(sections.map((s) => [s.id, s.querySelector('h2').textContent])).toEqual([['buy', 'Buy'], ['sell', 'Sell'], ['management', 'Management']]);
    // The two former tile sentences, word for word (Penny's facts 8 and 9).
    expect(sections[0].querySelector('p').textContent).toBe("Tell us the mission and the budget, and we'll find the aircraft that fits both.");
    expect(sections[1].querySelector('p').textContent).toBe('We price your aircraft against the current market and run the sale through closing.');
    expect(sections[2].querySelector('p').textContent).toBe('Choosing a management company or operator for your aircraft: we compare the proposals and negotiate the agreement with you. The aircraft is managed and operated by a certificated operator, not by Penn Jets.');
  });

  it('?model= starts the request with "Aircraft of interest", and the lead carries it', async () => {
    const el = await render('/consulting?model=Hawker%20800XP');
    const box = el.querySelector('textarea');
    expect(box.value).toBe('Aircraft of interest: Hawker 800XP');
    await setValue(el.querySelector('input[autocomplete="name"]'), 'Test Buyer');
    await setValue(el.querySelector('input[autocomplete="email"]'), 'buyer@example.com');
    await act(async () => { el.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true })); });
    expect(sent).toEqual([{
      name: 'Test Buyer', email: 'buyer@example.com', phone: '', service: 'consulting',
      message: 'Consulting enquiry\nAircraft of interest: Hawker 800XP', blogPostSlug: undefined,
    }]);
  });

  it('without ?model= the box starts empty, as before', async () => {
    const el = await render('/consulting');
    expect(el.querySelector('textarea').value).toBe('');
  });

  it('a redirect that keeps the query string lands a /buy?model= link on Consulting, filled', async () => {
    function ToConsulting() {
      const { search, hash } = useLocation();
      return <Navigate to={{ pathname: '/consulting', search, hash }} replace />;
    }
    const el = await render('/buy?model=Citation%20II', <ToConsulting />, '/buy');
    expect(el.querySelector('h1').textContent).toBe('Aviation Consulting');
    expect(el.querySelector('textarea').value).toBe('Aircraft of interest: Citation II');
  });

  // WO-4.80 (2026-12-27): the "+" of the plus models survives the link.
  for (const model of ['Citation XLS+', 'Citation Sovereign+']) {
    it(`?model=${encodeURIComponent(model)} fills "${model}", the plus kept`, async () => {
      const el = await render(`/consulting?model=${encodeURIComponent(model)}`);
      expect(el.querySelector('textarea').value).toBe(`Aircraft of interest: ${model}`);
    });
    it(`/buy?model=${encodeURIComponent(model)} lands filled with "${model}"`, async () => {
      function ToConsulting() {
        const { search, hash } = useLocation();
        return <Navigate to={{ pathname: '/consulting', search, hash }} replace />;
      }
      const el = await render(`/buy?model=${encodeURIComponent(model)}`, <ToConsulting />, '/buy');
      expect(el.querySelector('textarea').value).toBe(`Aircraft of interest: ${model}`);
    });
  }
});
