// @vitest-environment happy-dom
// PennShare after WO-4.76 B (Joseph, 2026-12-18): the Premier 1A off the page,
// one button to Consulting in place of three.

import { describe, it, expect, afterEach } from 'vitest';
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import PennShare from './PennShare';

const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function Where() { return <p data-where>{useLocation().pathname}</p>; }
let roots = [];
async function render() {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  roots.push({ root, el });
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/pennshare']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/pennshare" element={<PennShare />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    );
  });
  return el;
}
afterEach(async () => {
  for (const { root, el } of roots) { await act(async () => root.unmount()); el.remove(); }
  roots = [];
});

describe('PennShare (WO-4.76 B)', () => {
  it('names no Premier 1A: no heading, no picture, no description', async () => {
    const el = await render();
    expect(el.textContent).not.toMatch(/premier/i);
    expect(el.querySelector('img[src*="PREMIER"]')).toBeNull();
    expect([...el.querySelectorAll('img')].map((i) => i.getAttribute('alt')).join(' ')).not.toMatch(/premier/i);
  });

  it('one "Talk to us about PennShare" button, to Consulting; the three old ones gone', async () => {
    const el = await render();
    const labels = [...el.querySelectorAll('button')].map((b) => b.textContent.trim());
    for (const old of ['View Available Shares', 'View Aircraft Details', 'View Complete Details']) expect(labels).not.toContain(old);
    const talk = [...el.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Talk to us about PennShare');
    expect(talk).toHaveLength(1);
    await act(async () => { talk[0].click(); });
    expect(el.querySelector('[data-where]').textContent).toBe('/consulting');
  });
});
