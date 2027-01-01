// Post-build step for GitHub Pages. Runs after `vite build`.
//
// Social crawlers and search engines do not run the SPA's JavaScript, so this
// writes a static HTML file per route with the right <title>, description,
// canonical, Open Graph, and Twitter tags baked in:
//
//   dist/index.html            (/)
//   dist/<route>.html          (/about, /charter, ... ; Pages serves /about from about.html)
//   dist/blog/<slug>.html      (one per published Market Note, fetched from the CRM)
//   dist/sitemap.xml
//
// Tags carry data-rh="true" so react-helmet-async adopts and replaces them on
// the client. The <body> of each file is filled in afterwards by
// scripts/prerender.mjs (WO-4.23); this stage owns the <head> and that one
// stays authoritative, because it is the only stage that can check whether a
// note's featured image is a file this repository actually ships.
//
// A CRM fetch failure falls back to scripts/crm-posts.cache.json and says so
// loudly. With no cache either, the build fails rather than quietly publishing
// a site with no Market Notes.

import fs from 'node:fs';
import path from 'node:path';
import {
  SITE_URL, SITE_NAME, DEFAULT_IMAGE, DEFAULT_TITLE, DEFAULT_DESCRIPTION, STATIC_ROUTES, ROUTES,
  canonicalFor, absoluteImage, articleMeta, isAllowedImage,
} from '../src/seo/siteMeta.js';
import { fetchAllPosts } from '../src/services/blogPaging.js';
import { redirectStubs, servicesStubHtml, galleryStubHtml, consultingStubHtml } from '../src/seo/redirectStub.js';

const DIST = path.resolve('dist');
const CRM = (process.env.VITE_CRM_API_URL || 'https://www.pennforce.pennjets.com').replace(/\/$/, '');
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function headTags({ title, description, url, image, type, noindex, extra = '' }) {
  return [
    `<title data-rh="true">${esc(title)}</title>`,
    `<meta data-rh="true" name="description" content="${esc(description)}">`,
    `<link data-rh="true" rel="canonical" href="${esc(url)}">`,
    `<meta data-rh="true" property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta data-rh="true" property="og:type" content="${esc(type || 'website')}">`,
    `<meta data-rh="true" property="og:title" content="${esc(title)}">`,
    `<meta data-rh="true" property="og:description" content="${esc(description)}">`,
    `<meta data-rh="true" property="og:url" content="${esc(url)}">`,
    `<meta data-rh="true" property="og:image" content="${esc(image)}">`,
    `<meta data-rh="true" name="twitter:card" content="summary_large_image">`,
    `<meta data-rh="true" name="twitter:title" content="${esc(title)}">`,
    `<meta data-rh="true" name="twitter:description" content="${esc(description)}">`,
    `<meta data-rh="true" name="twitter:image" content="${esc(image)}">`,
    noindex ? `<meta data-rh="true" name="robots" content="noindex">` : '',
    extra,
  ].filter(Boolean).join('\n    ');
}

function renderShell(meta, bodyExtra = '') {
  let html = template
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '');
  html = html.replace('</head>', `    ${headTags(meta)}\n  </head>`);
  if (bodyExtra) html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${bodyExtra}`);
  return html;
}

function writeFile(rel, content) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

// ---- static routes -------------------------------------------------------
const written = [];
for (const route of Object.keys(ROUTES)) {
  const m = ROUTES[route];
  const meta = {
    title: m.title, description: m.description, url: canonicalFor(route),
    image: absoluteImage(m.image || DEFAULT_IMAGE), type: 'website', noindex: !!m.noindex,
  };
  const rel = route === '/' ? 'index.html' : `${route.replace(/^\//, '')}.html`;
  writeFile(rel, renderShell(meta));
  written.push(rel);
}

// ---- the deep-link landing page -------------------------------------------
// 404.html sends an address with no file of its own here (/spa.html?/path),
// and index.html's decode script puts the real path back before the app
// starts. It is the shell with no prerendered body, so a 404 or a note newer
// than this build no longer lands on the home page's markup and starts its
// hero video and pictures. noindex; not a route, never in the sitemap, and
// prerender leaves it alone. WO-4.63.
writeFile('spa.html', renderShell({
  title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, url: canonicalFor('/'),
  image: absoluteImage(DEFAULT_IMAGE), type: 'website', noindex: true,
}));

// ---- Market Notes from the CRM -------------------------------------------
//
// The pager is the browser bundle's (src/services/blogPaging.js): limit=50,
// offset += limit while pagination.hasMore, a hard stop that warns. The old
// loop here paged with ?page=, which the route ignores, and stopped after
// one page because the response has no totalPages; limit=50 hid that until
// the 51st note. WO-4.40.

// The last set of posts a build saw, committed so a fresh CI checkout has one.
//
// Before this, a build with the CRM unreachable warned, exited 0, and shipped
// a site with no Market Note pages at all: no per-route head, no og cards, and
// a sitemap missing every note, because the sitemap is built from this same
// array. The warning scrolled past and the deploy succeeded. WO-4.23.
const POSTS_CACHE = path.resolve('scripts/crm-posts.cache.json');

let posts = [];
let usingCache = false;
try {
  posts = await fetchAllPosts({ baseUrl: CRM, warn: (m) => console.warn(`[postbuild] ${m}`) });
  // viewCount and leadCount move on their own as readers arrive, and nothing
  // here reads them. Storing them made the cache dirty after every build and
  // put traffic numbers into the repository's history. Dropped.
  const cacheable = posts.map(({ viewCount, leadCount, ...rest }) => rest);
  fs.writeFileSync(POSTS_CACHE, JSON.stringify(cacheable, null, 2) + '\n');
} catch (err) {
  if (!fs.existsSync(POSTS_CACHE)) {
    console.error(`[postbuild] CRM fetch failed (${err.message}) and there is no cache to fall back on.`);
    console.error('[postbuild] Refusing to publish a site with no Market Notes. Fix the CRM or restore scripts/crm-posts.cache.json.');
    process.exit(1);
  }
  posts = JSON.parse(fs.readFileSync(POSTS_CACHE, 'utf8'));
  usingCache = true;
  console.warn('='.repeat(72));
  console.warn(`[postbuild] CRM UNREACHABLE (${err.message}).`);
  console.warn(`[postbuild] Falling back to ${posts.length} cached post(s) from scripts/crm-posts.cache.json.`);
  console.warn('[postbuild] Market Note pages will be as of the last successful build, not current.');
  console.warn('='.repeat(72));
}

// ---- the build's list, shipped with the site -------------------------------
//
// dist/data/market-notes.json: every published note this build knows, in the
// list route's { posts, pagination } shape, so the running app can show it
// when the CRM is down, short or stale (src/services/blogIndex.js). Only what
// the index, the home card and the related-notes block read: no bodies, no
// meta title/description, no raw image-credit fields (imageAttribution is the
// composed credit the pages use), no viewCount/leadCount. WO-4.48.
const INDEX_FIELDS = [
  'id', 'title', 'slug', 'excerpt', 'featuredImage', 'featuredImageSocial',
  'imageAttribution', 'keywords', 'publishedAt', 'updatedAt', 'author',
  // A note's former slugs (T1's WO-1.37), so the app knows an old address.
  // WO-4.54.
  'previousSlugs',
];
const INDEX_MAX_BYTES = 200 * 1024;
{
  const indexPosts = posts.map((p) => Object.fromEntries(INDEX_FIELDS.filter((k) => p[k] !== undefined).map((k) => [k, p[k]])));
  const body = JSON.stringify({
    posts: indexPosts,
    pagination: { total: indexPosts.length, limit: indexPosts.length, offset: 0, hasMore: false },
    builtAt: new Date().toISOString(),
    fromCache: usingCache,
  });
  const bytes = Buffer.byteLength(body);
  writeFile('data/market-notes.json', body);
  console.log(`[postbuild] wrote data/market-notes.json: ${indexPosts.length} note(s), ${bytes.toLocaleString()} bytes${usingCache ? ', FROM CACHE' : ''}`);
  if (bytes > INDEX_MAX_BYTES) {
    console.warn(`[postbuild] data/market-notes.json is ${bytes.toLocaleString()} bytes, over the ${INDEX_MAX_BYTES.toLocaleString()} the index is meant to carry; trim INDEX_FIELDS or page it.`);
  }
}

// ---- inventory: the CRM's LISTED aircraft, for the home page ---------------
//
// GET /api/public/inventory (docs/integration/PENNJETS-SITE.md §5, WO-0.10):
// { listings: [...] }, LISTED rows only, no parameters, no pagination, and
// it writes nothing. Cached here so scripts/prerender.mjs can answer the home
// page's read from this build's list, the way notes are mirrored (WO-4.37).
//
// A successful read replaces the cache whole, so a listing the route stopped
// sending leaves the cache at the next build (the Pages build runs daily).
// A failed read keeps the cache and says so: until T3's WO-3.39 is live the
// route answers 404, and the committed cache is []. WO-4.42.
const INVENTORY_CACHE = path.resolve('scripts/crm-inventory.cache.json');
let inventory = [];
let inventoryFrom = 'the CRM';
try {
  const res = await fetch(`${CRM}/api/public/inventory`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  inventory = Array.isArray(data.listings) ? data.listings : [];
  fs.writeFileSync(INVENTORY_CACHE, JSON.stringify(inventory, null, 2) + '\n');
} catch (err) {
  if (fs.existsSync(INVENTORY_CACHE)) {
    try {
      inventory = JSON.parse(fs.readFileSync(INVENTORY_CACHE, 'utf8'));
      if (!Array.isArray(inventory)) inventory = [];
    } catch {
      inventory = [];
    }
    inventoryFrom = `the committed cache (inventory route: ${err.message})`;
  } else {
    inventoryFrom = `nowhere (inventory route: ${err.message}; no cache)`;
  }
}
console.log(`[postbuild] inventory: ${inventory.length} listing(s) from ${inventoryFrom}`);

// ---- article bodies, so the prerenderer never calls the CRM ---------------
//
// GET /api/public/blog/{slug} writes a ContentAnalytics row on every request.
// The prerender browser loads all nine Market Notes, so every build was adding
// nine rows for ever: 173 of 212 rows in that table were builds, not readers.
// WO-4.25.
//
// The list endpoint above writes nothing, but it carries no article body, no
// author email and no updatedAt, so it cannot answer the page's own fetch.
// The bodies are cached here instead and scripts/prerender.mjs serves them to
// the browser, which makes a steady-state build cost zero rows.
//
// A body is refetched when the list says something about the post changed,
// when it has never been cached, or when it is older than MAX_AGE.
//
// The list carries updatedAt since WO-1.17, and it means "edited": the view
// counter no longer bumps it. It is part of the fingerprint below, so an
// edit that touches only the body is detected on the next build. MAX_AGE is
// the backstop, not the mechanism: it covers a note changed by some path
// that does not move updatedAt, of which there is none today. Before
// WO-4.32 the list was believed to have no updatedAt and staleness was
// bounded by time alone; Joseph's 2026-09-22 body edit to the Falcon note
// sat unseen behind that for a day. WO-4.25, WO-4.32.
const ARTICLES_CACHE = path.resolve('scripts/crm-articles.cache.json');
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const FORCE_REFRESH = process.env.CRM_REFRESH_ARTICLES === '1';

// Everything about a post that the list can see. If none of it moved, assume
// the body did not either.
const fingerprint = (p) => JSON.stringify([
  p.title, p.excerpt, p.metaTitle, p.metaDescription,
  p.featuredImage, p.publishedAt, p.keywords, p.author && p.author.name,
  // The four raw attribution fields (WO-1.18). The list carries them, and an
  // edit to any one changes the composed `imageAttribution` the cached body
  // holds, so that body is refetched now rather than after MAX_AGE. WO-4.27.
  p.imageCredit, p.imageSourceUrl, p.imageLicense, p.imageModified,
  // The edit timestamp, so a change to the body alone is seen too. WO-4.32.
  p.updatedAt,
]);

let articles = {};
if (fs.existsSync(ARTICLES_CACHE)) {
  try {
    articles = JSON.parse(fs.readFileSync(ARTICLES_CACHE, 'utf8'));
  } catch {
    console.warn('[postbuild] article cache unreadable; refetching all bodies.');
    articles = {};
  }
}

const articleStats = { reused: 0, fetched: 0, failed: 0 };
if (!usingCache) {
  for (const post of posts) {
    if (!post.slug) continue;
    const have = articles[post.slug];
    const fresh = have
      && have.fingerprint === fingerprint(post)
      && Date.now() - Date.parse(have.fetchedAt || 0) < MAX_AGE_MS;
    if (fresh && !FORCE_REFRESH) { articleStats.reused += 1; continue; }
    try {
      const res = await fetch(`${CRM}/api/public/blog/${post.slug}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // viewCount and leadCount are dropped for the same reason they are
      // dropped from the posts cache: nothing in the site renders them, they
      // move on their own, and storing them writes the site's traffic figures
      // into the repository's permanent history.
      const { viewCount, leadCount, ...body } = await res.json();
      articles[post.slug] = {
        fetchedAt: new Date().toISOString(),
        fingerprint: fingerprint(post),
        body,
      };
      articleStats.fetched += 1;
    } catch (e) {
      articleStats.failed += 1;
      console.warn(`[postbuild] could not fetch body for ${post.slug} (${e.message});` +
        (have ? ' keeping the cached one.' : ' the prerenderer will fetch it itself.'));
    }
  }
  // Drop bodies for posts the CRM no longer lists.
  const live = new Set(posts.map((p) => p.slug));
  for (const slug of Object.keys(articles)) if (!live.has(slug)) delete articles[slug];
  fs.writeFileSync(ARTICLES_CACHE, JSON.stringify(articles, null, 2) + '\n');
}

console.log(`[postbuild] article bodies: ${articleStats.reused} from cache, ` +
  `${articleStats.fetched} fetched${articleStats.failed ? `, ${articleStats.failed} failed` : ''}` +
  ` (each fetch writes one ContentAnalytics row; reuse writes none)`);

// A note's featuredImage is set in the CRM and can point at a file this repo no
// longer ships (an image pulled for a visible tail number, say). A dead og:image
// means a blank social preview, so fall back to the default and say so in the log.
const missingImages = [];
const blockedImages = [];
function resolvePreviewImage(url) {
  if (!url || !url.startsWith(SITE_URL + '/')) return url || SITE_URL + DEFAULT_IMAGE;
  const local = path.join('public', url.slice(SITE_URL.length + 1));
  if (fs.existsSync(local)) return url;
  missingImages.push(url.slice(SITE_URL.length));
  return SITE_URL + DEFAULT_IMAGE;
}

for (const post of posts) {
  if (!post.slug) continue;
  if (post.featuredImage && !isAllowedImage(post.featuredImage)) {
    blockedImages.push(`${post.slug}: ${post.featuredImage}`);
  }
  const a = articleMeta(post);
  a.image = resolvePreviewImage(a.image);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: a.description,
    image: a.image,
    datePublished: a.publishedAt,
    author: { '@type': 'Person', name: a.authorName },
    publisher: {
      '@type': 'Organization', name: SITE_NAME,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/PennJets-Website-Logo.png` },
    },
    mainEntityOfPage: a.url,
  };
  const meta = {
    ...a,
    extra: [
      `<meta data-rh="true" property="article:published_time" content="${esc(a.publishedAt)}">`,
      `<meta data-rh="true" property="article:author" content="${esc(a.authorName)}">`,
      `<script data-rh="true" type="application/ld+json">${JSON.stringify(jsonLd).replace(/<\//g, '<\\/')}</script>`,
    ].join('\n    '),
  };
  const noscript = `<noscript><article><h1>${esc(post.title)}</h1><p>${esc(a.description)}</p><p><a href="${esc(a.url)}">${esc(a.url)}</a></p></article></noscript>`;
  writeFile(`blog/${post.slug}.html`, renderShell(meta, noscript));
  written.push(`blog/${post.slug}.html`);
}

// ---- redirect stubs at former note URLs (src/seo/redirectStub.js) ----------
// One per previousSlugs entry; not counted in `written`, never in the sitemap.
// WO-4.54.
{
  const { stubs, skipped } = redirectStubs(posts);
  for (const s of stubs) writeFile(`blog/${s.from}.html`, s.html);
  console.log(`[postbuild] wrote ${stubs.length} redirect stub(s)${stubs.length ? ': ' + stubs.map((s) => `/blog/${s.from} -> /blog/${s.to}`).join(', ') : ''}`);
  for (const why of skipped) console.warn(`[postbuild] redirect stub skipped, ${why}`);
  // The retired /services page (WO-4.53) to the home page's paths, noindex.
  writeFile('services.html', servicesStubHtml());
  console.log('[postbuild] wrote the /services stub -> /#paths');
  // The removed /gallery page (WO-4.63) to the home page, noindex.
  writeFile('gallery.html', galleryStubHtml());
  console.log('[postbuild] wrote the /gallery stub -> /');
  // The removed /buy and /sell pages (WO-4.76 B) to Consulting, noindex.
  writeFile('buy.html', consultingStubHtml('#buy'));
  writeFile('sell.html', consultingStubHtml('#sell'));
  console.log('[postbuild] wrote the /buy and /sell stubs -> /consulting');
}

// ---- sitemap ---------------------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
const urls = [
  ...STATIC_ROUTES.map((r) => ({ loc: canonicalFor(r), lastmod: today, priority: r === '/' ? '1.0' : r.startsWith('/blog') ? '0.8' : '0.7' })),
  ...posts.filter((p) => p.slug).map((p) => ({ loc: `${SITE_URL}/blog/${p.slug}`, lastmod: String(p.updatedAt || p.publishedAt || today).slice(0, 10), priority: '0.8' })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
  .map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`)
  .join('\n')}\n</urlset>\n`;
writeFile('sitemap.xml', sitemap);

console.log(`[postbuild] wrote ${written.length} HTML files (${posts.length} Market Notes${usingCache ? ', FROM CACHE' : ''}) and sitemap.xml with ${urls.length} URLs`);
if (blockedImages.length) {
  console.warn(`[postbuild] ${blockedImages.length} note image(s) hotlinked from another site and were not used:`);
  for (const u of blockedImages) console.warn(`  ${u}`);
}
if (missingImages.length) {
  console.warn(`[postbuild] ${missingImages.length} note image(s) not in this repo; social preview fell back to the default:`);
  for (const u of [...new Set(missingImages)]) console.warn(`  ${u}`);
}
