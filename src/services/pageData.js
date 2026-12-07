// The data a prerendered page was rendered from, carried in the page so the
// browser can hydrate the static HTML instead of throwing it away. WO-4.60.
//
// Two directions, one small contract with scripts/prerender.mjs:
//
//   record(key, value)   A component says what it rendered with (the note,
//                        the first ten cards, the banner's day count). The
//                        values collect on window.__pjRecord. The prerender
//                        reads that object after the page settles and writes
//                        it into the static page as
//                        <script id="__pj" type="application/json">.
//
//   prerendered(key)     During the hydration render, and only then, a
//                        component reads the same value back and starts from
//                        it, so its first render is the HTML already on the
//                        page. After mount it carries on with live data
//                        exactly as before.
//
// The rule that keeps hydration honest: any state that changes between mount
// and the prerender's snapshot (a fetch landing, a date being read, an
// observer firing) must be recorded and read back here. React does not repair
// an attribute that differs at hydration, so a component that skips this
// can keep a stale class for the life of the page.
//
// Plain ESM, no JSX, no import.meta: it loads in Node for the tests.

export const DATA_SCRIPT_ID = '__pj';
export const RECORD_GLOBAL = '__pjRecord';

let data = null;
let hydrating = false;

const cleanPath = (p) => (p === '/' ? '/' : String(p || '').replace(/\/+$/, '')) || '/';

/**
 * The page's data script, parsed. Null when there is none or it cannot be
 * read: a page without it is rendered from nothing, as before.
 */
export function readPageData(doc) {
  const d = doc || (typeof document !== 'undefined' ? document : null);
  const el = d?.getElementById?.(DATA_SCRIPT_ID);
  if (!el) return null;
  try {
    const parsed = JSON.parse(el.textContent || '');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    return null;
  }
}

/**
 * Whether to hydrate: #root already holds the prerendered page, the data
 * script is there, and it was written for this address. Anything else (the
 * 404 deep-link shim, a brand-new note, a route left out of hydration, a
 * page served for another path) renders from nothing with createRoot.
 */
export function shouldHydrate(container, pageData, pathname) {
  if (!container || !pageData) return false;
  if (!container.firstElementChild) return false;
  return cleanPath(pageData.path) === cleanPath(pathname);
}

export function beginHydration(pageData) { data = pageData || null; hydrating = !!pageData; }
export function endHydration() { hydrating = false; }
export function isHydrating() { return hydrating; }

/** The recorded value for `key` while hydrating; undefined at any other time. */
export function prerendered(key) {
  if (!hydrating || !data || !Object.prototype.hasOwnProperty.call(data, key)) return undefined;
  return data[key];
}

/** Say what this page rendered with, for the prerender to carry. */
export function record(key, value) {
  if (typeof window === 'undefined') return;
  const store = window[RECORD_GLOBAL] || (window[RECORD_GLOBAL] = {});
  if (value === undefined) delete store[key];
  else store[key] = value;
}

// JSON for an inline <script>: every "<" is escaped, so nothing in a note's
// body can close the element or open a comment. JSON.parse reads it back
// unchanged. Used by the prerender.
export function serializePageData(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
