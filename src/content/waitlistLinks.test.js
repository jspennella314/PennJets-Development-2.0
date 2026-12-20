// WO-4.82: one switch for the Membership and Empty Legs links. Off (as
// shipped): no link and no sitemap entry, the routes and their files still
// there. On: the links and the entries back.

import { describe, it, expect } from 'vitest';
import { SHOW_WAITLIST_LINKS, WAITLIST_PATHS, withWaitlistLinks } from './waitlistLinks';
import { ROUTES, STATIC_ROUTES, SITEMAP_ROUTES, sitemapRoutes } from '../seo/siteMeta';

const links = [
  { name: 'Charter', href: '/charter' },
  { name: 'Membership', href: '/membership' },
  { name: 'Empty Legs', href: '/empty-legs?from=home#form' },
  { name: 'PennShare', href: '/pennshare' },
];

describe('the waitlist links switch (WO-4.82)', () => {
  it('ships off, and names the two pages', () => {
    expect(SHOW_WAITLIST_LINKS).toBe(false);
    expect(WAITLIST_PATHS).toEqual(['/membership', '/empty-legs']);
  });

  it('off: the two links are dropped, a query or hash included; on: the list is unchanged', () => {
    expect(withWaitlistLinks(links, false).map((l) => l.name)).toEqual(['Charter', 'PennShare']);
    expect(withWaitlistLinks(links, true)).toBe(links);
    expect(withWaitlistLinks(links).map((l) => l.name)).toEqual(['Charter', 'PennShare']);
  });

  it('off: neither page is in the sitemap, and both routes keep their title (so their files are still written)', () => {
    for (const p of WAITLIST_PATHS) {
      expect(SITEMAP_ROUTES).not.toContain(p);
      expect(sitemapRoutes(false)).not.toContain(p);
      expect(STATIC_ROUTES).toContain(p);
      expect(ROUTES[p].title).toMatch(/Coming soon/);
      expect(ROUTES[p].noindex).toBeUndefined();
    }
    expect(SITEMAP_ROUTES).toEqual(STATIC_ROUTES.filter((r) => !WAITLIST_PATHS.includes(r)));
  });

  it('on: both pages are back in the sitemap', () => {
    expect(sitemapRoutes(true)).toEqual(STATIC_ROUTES);
    for (const p of WAITLIST_PATHS) expect(sitemapRoutes(true)).toContain(p);
  });
});
