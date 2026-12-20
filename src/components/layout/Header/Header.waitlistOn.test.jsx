// @vitest-environment happy-dom
// WO-4.82: with SHOW_WAITLIST_LINKS set to true, the header's row and drawer
// carry Membership and Empty Legs again, where WO-4.76 C put them. The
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
  it('the desktop row and the drawer list Membership and Empty Legs after Charter', async () => {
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
    const seven = ['Charter', 'Membership', 'Empty Legs', 'PennShare', 'Consulting', 'About', 'Market Notes'];
    const desktop = el.querySelector('header .hidden.lg\\:flex');
    expect([...desktop.querySelectorAll('a')].map((a) => a.textContent.trim())).toEqual(seven);
    await act(async () => { el.querySelector('header .lg\\:hidden button').click(); });
    expect([...el.querySelectorAll('[data-mobile-menu] a')].map((a) => a.getAttribute('href'))).toEqual(
      ['/charter', '/membership', '/empty-legs', '/pennshare', '/consulting', '/about', '/blog', '/contact']
    );
  });
});
