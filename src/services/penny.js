// Penny, the AI assistant (WO-4.72). The site only loads her: her button,
// her window and her replies are PennForce's (WO-3.81), in one script that
// hides itself on an in-page move to /charter.
//
// - One switch, VITE_PENNY=on, read at build time: any other value and the
//   site adds nothing.
// - The script's address is VITE_PENNY_SRC, default PennForce's.
// - Added after the page has loaded, when the browser is idle; never during
//   the prerender (window.__pjPrerendering), so a prerendered page carries
//   no Penny markup and makes no call for her.
// - Not added when the page opens on /charter.
// - If the script fails to load, it is removed and nothing else happens.

export const PENNY_DEFAULT_SRC = 'https://www.pennforce.pennjets.com/api/public/penny/widget.js';

export function pennyConfig(env = import.meta.env) {
  return {
    on: env.VITE_PENNY === 'on',
    src: env.VITE_PENNY_SRC || PENNY_DEFAULT_SRC,
    webhook: env.VITE_CONTACT_WEBHOOK_ID || '',
  };
}

export const isCharterPath = (pathname) => /^\/charter(\/|\.html)?$/.test(pathname || '');

// Adds the script now. True when it was added.
export function addPenny(win, doc, cfg) {
  if (!cfg.on || !cfg.webhook || win.__pjPrerendering) return false;
  if (isCharterPath(win.location.pathname)) return false;
  if (doc.querySelector('script[data-penny]')) return false;
  const s = doc.createElement('script');
  s.src = cfg.src;
  s.async = true;
  s.setAttribute('data-penny', '');
  s.setAttribute('data-webhook', cfg.webhook);
  s.onerror = () => s.remove();
  doc.body.appendChild(s);
  return true;
}

// After `load`, when idle (4 s at most), else 1.5 s later. Returns a cancel.
export function loadPennyWhenIdle(win = window, doc = document, cfg = pennyConfig()) {
  if (!cfg.on || win.__pjPrerendering || isCharterPath(win.location.pathname)) return () => {};
  let cancelled = false;
  let idle = null;
  let timer = null;
  const run = () => { if (!cancelled) addPenny(win, doc, cfg); };
  const schedule = () => {
    if (typeof win.requestIdleCallback === 'function') idle = win.requestIdleCallback(run, { timeout: 4000 });
    else timer = win.setTimeout(run, 1500);
  };
  if (doc.readyState === 'complete') schedule();
  else win.addEventListener('load', schedule, { once: true });
  return () => {
    cancelled = true;
    win.removeEventListener('load', schedule);
    if (idle !== null && typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(idle);
    if (timer !== null) win.clearTimeout(timer);
  };
}
