// WO-4.82: one switch for the Membership link (Empty Legs left it with
// WO-4.86: /empty-legs is the partner booking page, in the menu and sitemap). Off (as
// shipped): no link, no sitemap entry and noindex on both pages, the routes
// and their files still there. On: the links, the entries back, no noindex.

import { describe, it, expect } from 'vitest';
import { SHOW_WAITLIST_LINKS, WAITLIST_PATHS, withWaitlistLinks } from './waitlistLinks';
import { ROUTES, STATIC_ROUTES, sitemapRoutes, routesFor } from '../seo/siteMeta';

const links = [
  { name: 'Charter', href: '/charter' },
  { name: 'Membership', href: '/membership' },
  { name: 'Empty Legs', href: '/empty-legs?from=home#form' },
  { name: 'PennShare', href: '/pennshare' },
];

describe('the waitlist links switch (WO-4.82)', () => {
  it('ships off, and names Membership only (WO-4.86)', () => {
    expect(SHOW_WAITLIST_LINKS).toBe(false);
    expect(WAITLIST_PATHS).toEqual(['/membership']);
  });

  it('off: the Membership link is dropped, a query or hash included; Empty Legs stays; on: the list is unchanged', () => {
    const withQuery = [...links, { name: 'Membership again', href: '/membership?from=home#form' }];
    expect(withWaitlistLinks(withQuery, false).map((l) => l.name)).toEqual(['Charter', 'Empty Legs', 'PennShare']);
    expect(withWaitlistLinks(links, true)).toBe(links);
    expect(withWaitlistLinks(links).map((l) => l.name)).toEqual(['Charter', 'Empty Legs', 'PennShare']);
  });

  it('WO-4.86: /empty-legs is indexable and in the sitemap, with Joseph\'s title', () => {
    expect(ROUTES['/empty-legs'].noindex).toBeUndefined();
    expect(STATIC_ROUTES).toContain('/empty-legs');
    expect(ROUTES['/empty-legs'].title).toBe('Empty Leg Flights | Penn Jets');
  });

  it('off: both pages carry noindex and leave the sitemap, and both are still routes with a title (so their files are still written)', () => {
    for (const p of WAITLIST_PATHS) {
      expect(ROUTES[p].noindex).toBe(true);
      expect(ROUTES[p].title).toMatch(/Coming soon/);
      expect(STATIC_ROUTES).not.toContain(p);
      expect(sitemapRoutes(false)).not.toContain(p);
    }
  });

  it('off: no other page gains noindex', () => {
    const on = routesFor(true);
    for (const r of Object.keys(ROUTES)) {
      if (WAITLIST_PATHS.includes(r)) continue;
      expect(!!ROUTES[r].noindex).toBe(!!on[r].noindex);
    }
    expect(STATIC_ROUTES).toEqual(sitemapRoutes(true).filter((r) => !WAITLIST_PATHS.includes(r)));
  });

  it('on: noindex is gone and both pages are back in the sitemap', () => {
    const on = routesFor(true);
    for (const p of WAITLIST_PATHS) {
      expect(on[p].noindex).toBeUndefined();
      expect(sitemapRoutes(true)).toContain(p);
    }
  });
});
