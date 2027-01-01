// @vitest-environment happy-dom
// WO-4.82 and WO-4.80: with SHOW_WAITLIST_LINKS set to true, the header's row
// and drawer carry the Programs group (PennShare, Membership, Empty Legs). The
// switch-off lists are held in Header.test.jsx.

import { describe, it, expect, afterEach, vi } from 'vitest';
import * as React from 'react';
import * as TestUtils from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

vi.mock('../../../content/waitlistLinks', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    SHOW_WAITLIST_LINKS: true,
    withWaitlistLinks: (items, show = true, hrefOf) => actual.withWaitlistLinks(items, show, hrefOf),
  };
});

const act = React.act || TestUtils.act;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let root; let el;
afterEach(() => { act(() => root.unmount()); el.remove(); });

describe('Header with the waitlist links switched on (WO-4.82)', () => {
  it('the desktop row and the drawer carry Programs: PennShare, Membership, Empty Legs', async () => {
    el = document.createElement('div');
    document.body.appendChild(el);
    root = createRoot(el);
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Header />
        </MemoryRouter>
      );
    });
    // The menu in groups (WO-4.80) with the switch on: Programs as first built.
    const desktop = el.querySelector('header .hidden.lg\\:flex');
    expect([...desktop.querySelectorAll(':scope > a')].map((a) => a.textContent.trim())).toEqual(['Home', 'Charter']);
    const buttons = [...desktop.querySelectorAll('[data-nav-group] > button')];
    expect(buttons.map((b) => b.textContent.trim())).toEqual(['Programs', 'Consulting', 'About']);
    await act(async () => { buttons[0].click(); });
    const list = el.querySelector(`#${CSS.escape(buttons[0].getAttribute('aria-controls'))}`);
    expect([...list.querySelectorAll('a')].map((a) => [a.textContent.trim(), a.getAttribute('href')])).toEqual(
      [['PennShare', '/pennshare'], ['Membership', '/membership'], ['Empty Legs', '/empty-legs']]
    );
    await act(async () => { el.querySelector('header .lg\\:hidden button').click(); });
    const menu = el.querySelector('[data-mobile-menu]');
    const top = [...menu.querySelectorAll(':scope > div > a, :scope > div > div > button')];
    expect(top.map((n) => n.textContent.trim())).toEqual(['Home', 'Charter', 'Programs', 'Consulting', 'About', 'Contact Us']);
  });
});
