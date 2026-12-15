// Render every built route in a real browser and write the result back over
// the HTML that postbuild.mjs produced.
//
// Why a browser rather than react-dom/server: a Market Note's body arrives in
// a useEffect, which renderToString never runs, and NoteBody parses that body
// with DOMParser to promote pull quotes and sourced statistics. A browser has
// both. See docs/drafts/t4/wo-4.23-prerender-proposal.md. WO-4.23.
//
// This stage owns <body>. postbuild.mjs owns <head> (WO-4.7), and that is
// enforced by construction: the head written here is postbuild's, with only
// the tags a page adds that postbuild never wrote.

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';
import { DATA_SCRIPT_ID, RECORD_GLOBAL, serializePageData } from '../src/services/pageData.js';

const DIST = path.resolve('dist');
const PORT = Number(process.env.PRERENDER_PORT || 4318);

// One page at a time, deliberately.
//
// Rendering four pages at once in a shared browser context produced head tags
// belonging to a different route: a Market Note came back carrying the Market
// Notes index title and the default og card. Body text was correct on every
// page, so whatever crosses over is in the head only. The cause is not
// established, and a build step that is sometimes wrong is worse than one that
// is slow, so this renders serially: 35s rather than 15s for 25 routes.
// Raising it is a decision that needs the cause found first.
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY || 1);

// 404.html is the SPA deep-link shim. Its body is a redirect script, not a
// page, and overwriting it would break every deep link on the site. spa.html
// is where it sends them: the bare shell, which must stay bare (WO-4.63).
const NEVER_PRERENDER = new Set(['404.html', 'spa.html']);

// Hydration (WO-4.60). Each rendered page carries the data it was rendered
// from, in <script id="__pj" type="application/json">, and the app hydrates
// a page that has it instead of rendering again from nothing. The data is
// whatever the page's own components recorded on window.__pjRecord (see
// src/services/pageData.js), plus the route, so it is by construction what
// produced this HTML.
//
// A route listed here gets no data script and so stays on createRoot:
//   /charter  the quote form splits into steps below 640 px, decided from
//             the viewport at first render (useNarrowViewport). The static
//             page is rendered at 1280, so a phone's first render differs
//             from it, and hydrating would need a change to the form, which
//             is under the hold.
// (/gallery was here until the page was removed, WO-4.63.)
const NO_HYDRATE = new Set(['/charter']);
const HYDRATE = { written: [], bytes: 0, skipped: [] };

function withPageData(html, route, recordObject) {
  if (NO_HYDRATE.has(route)) { HYDRATE.skipped.push(route); return html; }
  const json = serializePageData({ path: route, ...(recordObject || {}) });
  const tag = `<script id="${DATA_SCRIPT_ID}" type="application/json">${json}</script>`;
  const at = html.lastIndexOf('</body>');
  if (at < 0) return html;
  HYDRATE.written.push(route);
  HYDRATE.bytes += Buffer.byteLength(tag);
  return html.slice(0, at) + tag + '\n' + html.slice(at);
}

// A redirect stub (a former Market Note URL, WO-4.54) is a meta refresh to the
// note's current URL. Rendered, the browser follows the refresh and the stub
// would be overwritten with the note itself at the old address.
const isRedirectStub = (file) => /<meta\s+http-equiv="refresh"/i.test(fs.readFileSync(file, 'utf8'));

// Article bodies, written by postbuild.mjs, served to the browser below so the
// page never calls the CRM for one. Missing or unreadable means every note
// fetches for itself: correct pages, and one ContentAnalytics row each, which
// the summary reports rather than hides. WO-4.25.
const ARTICLES_CACHE = path.resolve('scripts/crm-articles.cache.json');
let ARTICLES = {};
try {
  ARTICLES = JSON.parse(fs.readFileSync(ARTICLES_CACHE, 'utf8'));
} catch {
  console.warn('[prerender] no readable article cache; notes will fetch their own bodies.');
}

// The note list, also written by postbuild.mjs moments earlier from the CRM's
// list route. The home page's newest-note card (WO-4.37), the index and each
// note's related notes read the list; answering it here means the prerendered
// HTML is the list this build fetched, not a second live read that could
// differ. The answer mirrors the CRM route (app/api/public/blog/route.ts):
// publishedAt descending, `limit` default 10, `offset` default 0, and the
// same { posts, pagination } shape. A filtered request (?category=,
// ?keyword=) is let through, because the CRM's filter is not reproduced here.
const POSTS_CACHE = path.resolve('scripts/crm-posts.cache.json');
let POSTS = null;
try {
  POSTS = JSON.parse(fs.readFileSync(POSTS_CACHE, 'utf8'));
} catch {
  console.warn('[prerender] no readable posts cache; list reads will reach the CRM.');
}
const LIST = { hits: 0, misses: [] };

// The inventory, also written by postbuild.mjs moments earlier from the
// CRM's GET /api/public/inventory (or kept from the last build when the
// route failed). The home page's Inventory section reads it; answering it
// here means the prerendered home page carries this build's listings, and
// the build never needs the live route. The shape is the route's:
// { listings: [...] }. WO-4.42.
const INVENTORY_CACHE = path.resolve('scripts/crm-inventory.cache.json');
let INVENTORY = null;
try {
  INVENTORY = JSON.parse(fs.readFileSync(INVENTORY_CACHE, 'utf8'));
  if (!Array.isArray(INVENTORY)) INVENTORY = null;
} catch {
  console.warn('[prerender] no readable inventory cache; inventory reads will reach the CRM.');
}
const INV = { hits: 0, misses: 0 };

// Requests to Google Ads hosts, aborted in every render (WO-4.56).
const GOOGLE = { blocked: 0 };

function listFromCache(url) {
  const limit = parseInt(url.searchParams.get('limit') || '10', 10);
  const offset = parseInt(url.searchParams.get('offset') || '0', 10);
  const sorted = [...POSTS].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  return {
    posts: sorted.slice(offset, offset + limit),
    pagination: { total: sorted.length, limit, offset, hasMore: offset + limit < sorted.length },
  };
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain',
};

// ---- the routes, taken from what postbuild actually wrote ------------------
function htmlFiles(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) htmlFiles(p, acc);
    else if (e.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

function routeFor(file) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  return '/' + rel.replace(/\.html$/, '');
}

// The text a crawler reads out of the rendered app.
//
// <noscript> is stripped deliberately. The stub postbuild writes survives in
// the DOM through the render, so counting it meant a Market Note that had
// failed to load still "contained" its own headline, and the tombstone check
// below passed on a page reading "Note Not Found". Compare app content with
// app content.
function bodyText(html) {
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return (m ? m[1] : '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript>[\s\S]*?<\/noscript>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// The headline postbuild wrote into a Market Note's noscript stub, straight
// from the CRM. Static routes have no stub and return null, which means the
// headline check does not apply to them.
function headlineOf(html) {
  const m = html.match(/<noscript><article><h1>([\s\S]*?)<\/h1>/i);
  if (!m) return null;
  return m[1]
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

// ---- heads -----------------------------------------------------------------
const headOf = (html) => (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || ['', ''])[1];

// A tag's slot, so that postbuild's <meta name="x"/> and the DOM serializer's
// <meta name="x" data-rh="true"> are recognised as the same thing.
function slotOf(tag) {
  if (/^<title/i.test(tag)) return 'title';
  if (/^<meta/i.test(tag)) {
    const k = (tag.match(/(?:name|property|charset)="?([^"\s>/]+)/i) || [])[1];
    return k ? 'meta:' + k.toLowerCase() : null;
  }
  if (/^<link/i.test(tag)) {
    const rel = (tag.match(/rel="([^"]+)"/i) || [])[1];
    if (!rel) return null;
    const sizes = (tag.match(/sizes="([^"]*)"/i) || [])[1];
    return 'link:' + rel.toLowerCase() + (sizes ? ':' + sizes : '');
  }
  // Structured data, one slot per schema type: the home page's Organization
  // (set by Helmet at render) was dropped here before WO-4.58, so the static
  // page carried no schema at all. postbuild's Article on a note still wins.
  if (/^<script/i.test(tag)) {
    const body = tag.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '');
    try {
      const type = JSON.parse(body)['@type'];
      return 'ld:' + (typeof type === 'string' ? type.toLowerCase() : 'unknown');
    } catch {
      return null;
    }
  }
  return null;
}

function headTagList(html) {
  const head = headOf(html);
  const tags = head.match(/<title[^>]*>[\s\S]*?<\/title>|<meta\b[^>]*?\/?>|<link\b[^>]*?\/?>|<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi) || [];
  return tags.map((t) => ({ tag: t, slot: slotOf(t) })).filter((t) => t.slot);
}

// postbuild's head wins every slot it filled. A page that adds a tag postbuild
// never wrote (a Market Note's author, say) keeps it.
//
// This is not tidiness. postbuild checks whether a note's featured image is a
// file this repository actually ships and falls back to the default og card
// when it is not (WO-4.16). The running app cannot check that, so it sets
// og:image to a path that 404s. Taking the rendered head wholesale would
// republish exactly the broken social previews that fallback exists to stop.
function mergeHead(builtHtml, renderedHtml) {
  const built = headTagList(builtHtml);
  const builtSlots = new Set(built.map((t) => t.slot));
  const added = headTagList(renderedHtml).filter((t) => !builtSlots.has(t.slot));
  const builtHead = headOf(builtHtml);
  const extra = added.length ? '\n    ' + added.map((t) => t.tag).join('\n    ') + '\n  ' : '';
  return {
    html: renderedHtml.replace(/<head[^>]*>[\s\S]*?<\/head>/i,
      (m) => m.replace(headOf(renderedHtml), builtHead + extra)),
    added: added.map((t) => t.slot),
  };
}

function duplicateSlots(html) {
  const seen = new Map();
  for (const { slot } of headTagList(html)) seen.set(slot, (seen.get(slot) || 0) + 1);
  return [...seen.entries()].filter(([, n]) => n > 1).map(([k, n]) => `${k} x${n}`);
}

function headRegressions(builtHtml, finalHtml) {
  const final = new Map(headTagList(finalHtml).map((t) => [t.slot, t.tag]));
  const lost = [];
  for (const { slot, tag } of headTagList(builtHtml)) {
    if (!final.has(slot)) lost.push(`${slot} disappeared`);
    else if (final.get(slot) !== tag) lost.push(`${slot} altered`);
  }
  return lost;
}

// ---- a static server that maps /charter to dist/charter.html ---------------
function serve() {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = path.join(DIST, url === '/' ? 'index.html' : url);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      const asHtml = path.join(DIST, (url === '/' ? 'index' : url.replace(/^\//, '')) + '.html');
      file = fs.existsSync(asHtml) ? asHtml : path.join(DIST, '404.html');
    }
    if (!path.resolve(file).startsWith(DIST)) { res.writeHead(403).end(); return; }
    if (!fs.existsSync(file)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(PORT, () => resolve(server)));
}

// ---- rendering one route ---------------------------------------------------
async function renderRoute(browser, route) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  // Tells the page it is being prerendered, before any of its code runs. The
  // Market Notes list reveals nothing more here, so the static index keeps
  // its first ten cards (WO-4.64).
  await context.addInitScript(() => { window.__pjPrerendering = true; });
  const page = await context.newPage();
  const beaconAttempts = [];
  const articleHits = [];
  const articleMisses = [];
  const consoleErrors = [];

  // The Google Ads tag (WO-4.56) never loads here. Rendered, gtag.js would
  // count a visit to every page on every build, and anything it put in the
  // body (an iframe, a script) would be written into the static page. The
  // inline bootstrap in index.html only defines dataLayer and gtag(); without
  // gtag.js nothing is sent and nothing is added.
  await page.route(
    (url) => /(^|\.)(googletagmanager\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com)$/.test(url.hostname)
      || (/(^|\.)google\.com$/.test(url.hostname) && url.pathname.startsWith('/pagead')),
    (r) => { GOOGLE.blocked += 1; return r.abort(); },
  );

  // The article fetch, answered from the cache postbuild.mjs filled.
  //
  // GET /api/public/blog/{slug} writes a ContentAnalytics row on every
  // request, so a browser loading nine Market Notes added nine rows to the
  // CRM on every build, for ever. The beacon was already intercepted; this is
  // the other call the page makes, and it was not. WO-4.25.
  //
  // A slug with no cached body is let through rather than faked. One
  // analytics row is a smaller problem than an article that renders empty,
  // and the miss is reported so it cannot pass unnoticed.
  await page.route(
    (url) => /\/api\/public\/blog\/[^/?]+$/.test(url.pathname),
    (r) => {
      const slug = new URL(r.request().url()).pathname.split('/').pop();
      const cached = ARTICLES[slug];
      if (!cached || !cached.body) {
        articleMisses.push(slug);
        return r.continue();
      }
      articleHits.push(slug);
      return r.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(cached.body),
      });
    },
  );

  // The list read, answered from the posts cache (see listFromCache).
  await page.route(
    (url) => /\/api\/public\/blog\/?$/.test(url.pathname),
    (r) => {
      const url = new URL(r.request().url());
      if (!POSTS || url.searchParams.has('category') || url.searchParams.has('keyword')) {
        LIST.misses.push(url.search || '(no cache)');
        return r.continue();
      }
      LIST.hits += 1;
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(listFromCache(url)) });
    },
  );

  // The inventory read, answered from the inventory cache (see INVENTORY).
  await page.route(
    (url) => /\/api\/public\/inventory\/?$/.test(url.pathname),
    (r) => {
      if (!INVENTORY) {
        INV.misses += 1;
        return r.continue();
      }
      INV.hits += 1;
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ listings: INVENTORY }) });
    },
  );

  // The view beacon must never fire from a build. It is stopped here rather
  // than left to the CRM's CORS allow-list, which lives in another repository
  // and would admit build-time hits the moment a prerender ran from an allowed
  // origin. Otherwise every deploy adds one phantom view per note to the
  // numbers Joseph uses to decide what to write next.
  await page.route('**/api/public/blog/*/view', (r) => {
    beaconAttempts.push(r.request().url());
    return r.fulfill({ status: 204, body: '' });
  });

  page.on('console', (m) => {
    if (m.type() === 'error' || /hydrat/i.test(m.text())) consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));

  try {
    await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle', timeout: 45000 });
    // Wait for the page to stop changing, not for a fixed time. The network
    // going idle only says the answers have arrived; on a busy machine the
    // app can take longer than the old fixed 300 ms to render them, and the
    // snapshot then lacked whatever came last (seen 2026-11-29: the home
    // page without its newest-note card, eight notes without their related
    // notes). Three equal samples 150 ms apart is the same 300 ms when
    // nothing is moving; the cap keeps a page that never settles from
    // hanging the build. WO-4.60.
    await page.evaluate(async () => {
      const root = document.getElementById('root');
      const size = () => (root ? root.innerHTML.length : 0);
      let last = size();
      let same = 0;
      const started = Date.now();
      while (same < 3 && Date.now() - started < 8000) {
        await new Promise((r) => setTimeout(r, 150));
        const now = size();
        same = now === last ? same + 1 : 0;
        last = now;
      }
    });
    // The HTML and what the page recorded, read in one step so they are
    // the same moment.
    //
    // Adjacent text nodes get the separator React's own server renderer
    // writes between them (<!-- -->). JSX such as `© {year} Penn Jets` is
    // three text nodes in the live DOM; serialised and parsed again they
    // would be one, and hydration reports that as a text mismatch and
    // renders the whole page again. Markup set through innerHTML (a note's
    // body) never has adjacent text nodes, so it is not touched.
    //
    // A route left on createRoot is serialised exactly as before: no
    // separators, no attribute added.
    const { outer, recorded } = await page.evaluate(({ key, forHydration }) => {
      const root = document.getElementById('root');
      if (root && forHydration) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const firsts = [];
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (n.nextSibling && n.nextSibling.nodeType === Node.TEXT_NODE) firsts.push(n);
        }
        for (const t of firsts) t.parentNode.insertBefore(document.createComment(' '), t.nextSibling);
        // React sets `muted` as a property, so it is not in the serialised
        // HTML, and hydration does not set it again. Without the attribute
        // the home page's hero video would arrive unmuted and the browser
        // would refuse to autoplay it.
        for (const v of root.querySelectorAll('video')) if (v.muted) v.setAttribute('muted', '');
      }
      return {
        outer: document.documentElement.outerHTML,
        recorded: JSON.parse(JSON.stringify(window[key] || {})),
      };
    }, { key: RECORD_GLOBAL, forHydration: !NO_HYDRATE.has(route) });
    const html = '<!DOCTYPE html>\n' + outer + '\n';
    return { html, recorded, beaconAttempts, articleHits, articleMisses, consoleErrors };
  } finally {
    await context.close();
  }
}

// ---- main ------------------------------------------------------------------
const started = Date.now();
const allHtml = htmlFiles(DIST);
const stubs = allHtml.filter(isRedirectStub);
if (stubs.length) console.log(`[prerender] ${stubs.length} redirect stub(s) left as written: ${stubs.map(routeFor).join(', ')}`);
const jobs = allHtml
  .filter((f) => !NEVER_PRERENDER.has(path.relative(DIST, f).split(path.sep).join('/')))
  .filter((f) => !stubs.includes(f))
  .map((file) => ({ file, route: routeFor(file) }))
  .sort((a, b) => a.route.localeCompare(b.route));

const server = await serve();
const browser = await chromium.launch();

const results = [];
let cursor = 0;
async function worker() {
  for (;;) {
    const i = cursor++;
    if (i >= jobs.length) return;
    const { file, route } = jobs[i];
    const built = fs.readFileSync(file, 'utf8');
    try {
      const { html, recorded, beaconAttempts, articleHits, articleMisses, consoleErrors } = await renderRoute(browser, route);

      const beforeText = bodyText(built);
      const afterText = bodyText(html);

      // Never trade content for less content. If the render came back thinner
      // than what postbuild wrote, something failed and the built page wins.
      if (afterText.length <= beforeText.length) {
        results.push({ route, skipped: true, beaconAttempts, articleHits, articleMisses, consoleErrors,
          reason: `rendered body (${afterText.length}) not longer than built (${beforeText.length})` });
        continue;
      }

      // Length alone is not enough. With the CRM unreachable, every Market
      // Note rendered "Note Not Found. That Market Note doesn't exist or has
      // been removed." at 1,153 characters, which is longer than the stub it
      // would have replaced. Nine articles would have published as tombstones.
      //
      // postbuild wrote the real headline into the noscript stub from CRM
      // data. If the rendered page does not contain it, this is not that page.
      const expected = headlineOf(built);
      if (expected && !afterText.includes(expected)) {
        results.push({ route, skipped: true, beaconAttempts, articleHits, articleMisses, consoleErrors,
          reason: `rendered page does not contain its headline "${expected}"` });
        continue;
      }

      const { html: merged, added } = mergeHead(built, html);

      // With a real body in #root, the noscript stub is a second copy of the
      // headline for anyone with scripting off. It was a stand-in for this.
      const out = merged.replace(/\s*<noscript><article>[\s\S]*?<\/article><\/noscript>/, '');

      const lostHead = headRegressions(built, out);
      const dupes = duplicateSlots(out);
      if (lostHead.length || dupes.length) {
        results.push({ route, skipped: true, lostHead, dupes, beaconAttempts, articleHits, articleMisses, consoleErrors,
          reason: 'head check failed, nothing written' });
        continue;
      }

      fs.writeFileSync(file, withPageData(out, route, recorded));
      results.push({ route, skipped: false, before: beforeText.length, after: afterText.length,
        added, beaconAttempts, articleHits, articleMisses, consoleErrors, bytes: Buffer.byteLength(out), lostHead: [], dupes: [] });
    } catch (err) {
      results.push({ route, skipped: true, reason: err.message, beaconAttempts: [], articleHits: [], articleMisses: [], consoleErrors: [] });
    }
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, jobs.length) }, worker));

await browser.close();
server.close();

// ---- report ----------------------------------------------------------------
results.sort((a, b) => a.route.localeCompare(b.route));
const written = results.filter((r) => !r.skipped);
const skipped = results.filter((r) => r.skipped);
const grew = written.reduce((n, r) => n + (r.after - r.before), 0);
const beacons = results.flatMap((r) => r.beaconAttempts || []);
const articleHits = results.flatMap((r) => r.articleHits || []);
const articleMisses = results.flatMap((r) => r.articleMisses || []);
const errors = results.filter((r) => (r.consoleErrors || []).length);

console.log(`[prerender] ${written.length} of ${jobs.length} routes rendered in ` +
  `${((Date.now() - started) / 1000).toFixed(1)}s, ${grew.toLocaleString()} characters of body text added`);
for (const r of written) {
  const add = r.added.length ? `  +head ${r.added.join(' ')}` : '';
  console.log(`  ${r.route.padEnd(56)} ${String(r.before).padStart(5)} -> ${String(r.after).padStart(6)} chars${add}`);
}

if (beacons.length) {
  console.log(`[prerender] ${beacons.length} view beacon(s) intercepted; none reached the CRM.`);
}
if (articleHits.length) {
  console.log(`[prerender] ${articleHits.length} article fetch(es) answered from cache; ` +
    'none reached the CRM, so none wrote a ContentAnalytics row.');
}
if (LIST.hits) {
  console.log(`[prerender] ${LIST.hits} note-list read(s) answered from scripts/crm-posts.cache.json; none reached the CRM.`);
}
if (LIST.misses.length) {
  console.warn(`[prerender] ${LIST.misses.length} note-list read(s) allowed through to the CRM: ${LIST.misses.join(', ')}`);
}
console.log(`[prerender] ${GOOGLE.blocked} Google Ads tag request(s) blocked; none reached Google.`);
console.log(`[prerender] ${HYDRATE.written.length} page(s) carry their data for hydration (${HYDRATE.bytes.toLocaleString()} bytes in all); ` +
  `left on createRoot: ${HYDRATE.skipped.length ? HYDRATE.skipped.join(', ') : 'none'}.`);
if (INV.hits) {
  console.log(`[prerender] ${INV.hits} inventory read(s) answered from scripts/crm-inventory.cache.json ` +
    `(${INVENTORY.length} listing(s)); none reached the CRM.`);
}
if (INV.misses) {
  console.warn(`[prerender] ${INV.misses} inventory read(s) allowed through to the CRM (no cache).`);
}
if (articleMisses.length) {
  console.warn(`[prerender] ${articleMisses.length} article fetch(es) NOT cached and allowed ` +
    'through; each one writes a ContentAnalytics row:');
  for (const slug of articleMisses) console.warn(`  ${slug}`);
}
if (errors.length) {
  console.warn('[prerender] console errors during render:');
  for (const r of errors) for (const e of r.consoleErrors) console.warn(`  ${r.route}: ${e}`);
}

let failed = false;
if (skipped.length) {
  console.error(`[prerender] FAILED: ${skipped.length} route(s) left as postbuild wrote them:`);
  for (const r of skipped) {
    console.error(`  ${r.route}: ${r.reason}`);
    for (const l of r.lostHead || []) console.error(`      head: ${l}`);
    for (const d of r.dupes || []) console.error(`      duplicate: ${d}`);
  }
  failed = true;
}

if (failed) process.exit(1);
