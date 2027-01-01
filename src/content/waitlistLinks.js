// The one switch for the Membership and Empty Legs links (WO-4.82, Joseph,
// 2026-12-19: "Neither offer is defined yet, and I don't want visitors landing
// on two 'coming soon' pages from the main menu"). Off: no link to either page
// anywhere on the site, neither page in the sitemap, and both carry noindex
// (Joseph, 2026-12-20; src/seo/siteMeta.js routesFor); both pages still open
// by their address, with their forms. To bring the links back, set this one
// line to true and nothing else.
//
// Plain ESM with no imports: scripts/postbuild.mjs reads it through
// src/seo/siteMeta.js in Node, which cannot load waitlists.js (it imports the
// airport data). waitlists.js re-exports it.
export const SHOW_WAITLIST_LINKS = false;

// /empty-legs left the list with WO-4.86: it is the partner booking page,
// in the menu (Programs), indexable and in the sitemap. Membership stays
// behind the switch.
export const WAITLIST_PATHS = ['/membership'];

const isWaitlistPath = (href) => WAITLIST_PATHS.includes(String(href).split(/[?#]/)[0]);

// Drops the entries that link to a waitlist page while the switch is off.
// Every list of links that could hold one goes through this.
export function withWaitlistLinks(items, show = SHOW_WAITLIST_LINKS, hrefOf = (item) => item.href) {
  return show ? items : items.filter((item) => !isWaitlistPath(hrefOf(item)));
}
