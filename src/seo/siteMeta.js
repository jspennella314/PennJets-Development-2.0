// Single source of page metadata. Used at runtime by <PageMeta> (react-helmet-async)
// and at build time by scripts/postbuild.mjs, which writes crawler-visible HTML
// per route so social previews and search snippets work without JavaScript.
// Plain ESM, no JSX, no import.meta: it must load in Node as well as the browser.

import { SHOW_WAITLIST_LINKS, WAITLIST_PATHS } from '../content/waitlistLinks.js';

export const SITE_URL = 'https://www.pennjets.com';
export const SITE_NAME = 'Penn Jets';
// The branded link-preview card: the mark in white on primary.600, 1200x630.
// WO-4.16, Joseph chose the logo alone over a logo-plus-wordmark lockup,
// because the mark is itself the word PennJets and the lockup said it twice.
export const DEFAULT_IMAGE = '/images/og-card.png';
export const DEFAULT_TITLE = 'Penn Jets | Private Jet Brokerage & Aviation Consulting';
export const DEFAULT_DESCRIPTION =
  'Independent aircraft brokerage and consulting from Teterboro and the New York metro area. Buy, sell, or charter with someone who shows you the numbers.';

// Titles stay under ~60 characters and descriptions under ~160 so they are not truncated.
// ROUTES (below) is this list with the waitlist switch applied.
const BASE_ROUTES = {
  '/': {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  '/charter': {
    // Title 50 characters, description 120, against the 60 and 160 a search
    // result shows. Joseph wrote this description himself on 2026-09-21,
    // rejecting all three options I costed: it carries the geography and the
    // broker status, and leaves the full 14 CFR 295.23 disclosure to the page
    // and the footer, where it appears in full. WO-4.22. Turboprop added to
    // both (Joseph, WO-4.78, 2026-12-18): title 56 characters, description 124.
    title: 'Private Jet and Turboprop Charter from NY/NJ | Penn Jets',
    description:
      'Private jet and turboprop charter from Teterboro, Westchester and Long Island, arranged by Penn Jets, an air charter broker.',
  },
  // WO-4.76 C: titles and descriptions from Joseph's page wording.
  '/membership': {
    title: 'Penn Jets Membership · Coming soon | Penn Jets',
    description:
      'A membership for people who charter often. We are building it now. Join the list and we will tell you when it opens.',
  },
  // Joseph's title and description (WO-4.86, 2027-01-01). No partner name.
  '/empty-legs': {
    title: 'Empty Leg Flights | Penn Jets',
    description:
      'Penn Jets brings you live empty leg flights, one-way trips on aircraft already positioned for a flight, at a fraction of the usual charter cost. Browse and book here, or ask Penn Jets to quote the trip directly.',
  },
  '/consulting': {
    title: 'Aviation Consulting | Penn Jets',
    description:
      'Cost of ownership, mission fit, ownership structure, or a second opinion on a deal in front of you.',
  },
  '/pennshare': {
    title: 'PennShare Fractional Ownership | Penn Jets',
    description:
      'Fractional aircraft shares structured by Penn Jets and flown by a licensed Part 135 operator. Share the costs, not the convenience.',
  },
  '/about': {
    title: 'About Penn Jets | Private Aviation Sales and Consulting',
    description:
      'Joseph Pennella, founder and principal broker of Penn Jets. Private aviation sales and consulting: sole ownership, fractional, charter brokerage, and advisory.',
  },
  '/contact': {
    title: 'Contact Penn Jets | Teterboro & New York Metro',
    description:
      'Talk to a broker about buying, selling, or chartering an aircraft from Teterboro and the New York metro area. Call (201) 241-2749 or send a message.',
  },
  '/blog': {
    title: 'Market Notes | Penn Jets',
    description:
      'Market notes, transaction insights, and aircraft overviews from Penn Jets.',
  },
  // Copy for Joseph's approval at the WO-4.52 report.
  '/aircraft': {
    // Joseph's words (WO-4.80, 2026-12-18): the page holds both groups.
    title: 'Aircraft | Penn Jets',
    description:
      'Aircraft Penn Jets has recently been asked about, and aircraft types we recommend. Not listings: tell us what you are looking for.',
  },
  '/privacy-policy': { title: 'Privacy Policy | Penn Jets', description: 'How Penn Jets collects, uses, and protects your information.' },
  '/terms-of-service': { title: 'Terms of Service | Penn Jets', description: 'Terms governing use of the Penn Jets website and services.' },
  '/cookie-policy': { title: 'Cookie Policy | Penn Jets', description: 'How the Penn Jets website uses cookies and similar technologies.' },
  '/compliance': { title: 'Compliance Statement | Penn Jets', description: 'Penn Jets compliance statement and air charter broker disclosure.' },
};

// The waitlist switch (WO-4.82, Joseph 2026-12-20): off, /membership (and
// until WO-4.86 /empty-legs) carries noindex, in the prerendered file (postbuild) and in the
// head the app sets (PageMeta), and so leave the sitemap; on, both are as
// written above. Their files are written either way.
export function routesFor(show = SHOW_WAITLIST_LINKS) {
  if (show) return BASE_ROUTES;
  const routes = { ...BASE_ROUTES };
  for (const p of WAITLIST_PATHS) routes[p] = { ...routes[p], noindex: true };
  return routes;
}
export const ROUTES = routesFor();

// Routes without noindex: the sitemap. Every key of ROUTES gets its static
// HTML file at build time (scripts/postbuild.mjs), noindex or not.
export function sitemapRoutes(show = SHOW_WAITLIST_LINKS) {
  const routes = routesFor(show);
  return Object.keys(routes).filter((r) => !routes[r].noindex);
}
export const STATIC_ROUTES = sitemapRoutes();

export function canonicalFor(pathname) {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return SITE_URL + clean;
}

export function absoluteImage(src) {
  if (!src) return SITE_URL + DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(src)) return src;
  return SITE_URL + (src.startsWith('/') ? src : '/' + src);
}

// Images are served from this site, or from the CRM's own image store. A note's
// featuredImage is set in the CRM and can point anywhere; hotlinking a third
// party's image ships something we hold no licence for, so the site refuses to
// render it. Relative paths are ours by definition.
//
// The third host is the CRM's Vercel Blob store, where an image uploaded from
// the CMS editor lives (WO-1.22). It is ours, not a third party's: the upload
// route is the CRM's, and the licence is recorded on upload in the note's four
// attribution fields. It is the one store, named exactly, confirmed by the
// lead from the store's stored URLs and the Blob token's store id. Not
// `*.vercel-storage.com` and no suffix match: another store on that domain is
// someone else's. WO-4.39.
const ALLOWED_IMAGE_HOSTS = new Set([
  'www.pennjets.com',
  'pennjets.com',
  'algxvqsvihyabn9r.public.blob.vercel-storage.com',
]);

export function isAllowedImage(src) {
  if (!src) return false;
  if (!/^https?:\/\//i.test(src)) return true;
  try {
    return ALLOWED_IMAGE_HOSTS.has(new URL(src).host.toLowerCase());
  } catch (e) {
    return false;
  }
}

// The image to render, or null when it is not one we serve.
export function safeImage(src) {
  return isAllowedImage(src) ? src : null;
}

export function metaForPath(pathname) {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (ROUTES[clean]) return { ...ROUTES[clean], type: 'website' };
  if (clean.startsWith('/blog/')) return { ...ROUTES['/blog'], type: 'article' };
  return { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, type: 'website' };
}

// Article metadata from a CRM post (GET /api/public/blog and /api/public/blog/{slug}).
export function articleMeta(post) {
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt || DEFAULT_DESCRIPTION;
  // The brand once: a title that already carries it, in either spelling, is
  // never suffixed again. Joseph's form is "Penn Jets" (2026-10-28). WO-4.54.
  return {
    title: /penn\s?jets/i.test(title) ? title : `${title} | Penn Jets Market Notes`,
    description,
    // The link-preview image prefers the CRM's 1200x630 social crop
    // (`featuredImageSocial`, WO-1.30: the social.webp stored beside every
    // editor upload; null for Gallery URLs and older uploads), then the
    // article image. Both go through the same host gate, so an off-host
    // social URL falls back to the article image, and both off-host falls
    // back to the default card. The article's own <img> keeps featuredImage;
    // the crop is for previews only. WO-4.44.
    image: absoluteImage(safeImage(post.featuredImageSocial) ?? safeImage(post.featuredImage)),
    url: `${SITE_URL}/blog/${post.slug}`,
    publishedAt: post.publishedAt,
    authorName: (post.author && post.author.name) || 'Penn Jets',
    type: 'article',
  };
}
