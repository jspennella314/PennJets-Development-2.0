// Penny's loading line (WO-4.72).

import { describe, it, expect, vi, afterEach } from 'vitest';
import { pennyConfig, addPenny, loadPennyWhenIdle, isCharterPath, PENNY_DEFAULT_SRC } from './penny.js';

const ON = { on: true, src: 'https://example.test/widget.js', webhook: 'hook-test' };

function fakeWin(pathname = '/', extra = {}) {
  const listeners = {};
  return {
    location: { pathname },
    addEventListener: (t, f) => { listeners[t] = f; },
    removeEventListener: (t) => { delete listeners[t]; },
    fire: (t) => listeners[t] && listeners[t](),
    requestIdleCallback: (f) => { fakeWin.idle = f; return 1; },
    cancelIdleCallback: vi.fn(),
    setTimeout: (f) => { fakeWin.timeout = f; return 2; },
    clearTimeout: vi.fn(),
    ...extra,
  };
}
// A plain document: happy-dom would fetch the script and fire its error event.
function makeDoc(readyState = 'complete') {
  const body = [];
  return {
    readyState,
    body: { appendChild: (el) => { el.parent = body; body.push(el); } },
    createElement: (tag) => {
      const el = { tag, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; },
        remove() { const i = this.parent.indexOf(this); if (i >= 0) this.parent.splice(i, 1); } };
      return el;
    },
    querySelector: (q) => (q === 'script[data-penny]' ? body.find((e) => e.tag === 'script' && 'data-penny' in e.attrs) || null : null),
    nodes: body,
  };
}
let document = makeDoc();
const scripts = () => document.nodes.filter((e) => e.tag === 'script');

afterEach(() => { document = makeDoc(); fakeWin.idle = null; fakeWin.timeout = null; });

describe('pennyConfig', () => {
  it('is on only for VITE_PENNY=on, with PennForce\'s address by default', () => {
    expect(pennyConfig({ VITE_PENNY: 'on', VITE_CONTACT_WEBHOOK_ID: 'h' })).toEqual({ on: true, src: PENNY_DEFAULT_SRC, webhook: 'h' });
    expect(PENNY_DEFAULT_SRC).toBe('https://www.pennforce.pennjets.com/api/public/penny/widget.js');
    expect(pennyConfig({ VITE_PENNY: 'off' }).on).toBe(false);
    expect(pennyConfig({}).on).toBe(false);
    expect(pennyConfig({ VITE_PENNY: 'on', VITE_PENNY_SRC: '/api/public/penny/widget.js' }).src).toBe('/api/public/penny/widget.js');
  });
});

describe('addPenny', () => {
  it('adds one async script with data-webhook, once', () => {
    expect(addPenny(fakeWin('/'), document, ON)).toBe(true);
    expect(addPenny(fakeWin('/buy'), document, ON)).toBe(false);
    const [s] = scripts();
    expect(scripts()).toHaveLength(1);
    expect(s.src).toBe(ON.src);
    expect(s.async).toBe(true);
    expect(s.getAttribute('data-webhook')).toBe('hook-test');
  });

  it('fetches the script without credentials, so no PennForce cookie is stored', () => {
    addPenny(fakeWin('/'), document, ON);
    expect(scripts()[0].crossOrigin).toBe('anonymous');
  });

  it('adds nothing on /charter, when off, without a webhook, or during the prerender', () => {
    for (const p of ['/charter', '/charter/', '/charter.html']) expect(addPenny(fakeWin(p), document, ON)).toBe(false);
    expect(addPenny(fakeWin('/'), document, { ...ON, on: false })).toBe(false);
    expect(addPenny(fakeWin('/'), document, { ...ON, webhook: '' })).toBe(false);
    expect(addPenny(fakeWin('/', { __pjPrerendering: true }), document, ON)).toBe(false);
    expect(scripts()).toHaveLength(0);
    expect(isCharterPath('/charters')).toBe(false);
  });

  it('removes the script if it fails to load, and throws nothing', () => {
    addPenny(fakeWin('/'), document, ON);
    const [s] = scripts();
    expect(() => s.onerror({ type: 'error' })).not.toThrow();
    expect(scripts()).toHaveLength(0);
  });
});

describe('loadPennyWhenIdle', () => {
  it('waits for load, then idle, then adds the script', () => {
    const win = fakeWin('/');
    const doc = makeDoc('loading'); document = doc;
    loadPennyWhenIdle(win, doc, ON);
    expect(scripts()).toHaveLength(0);
    win.fire('load');
    expect(scripts()).toHaveLength(0);
    fakeWin.idle();
    expect(scripts()).toHaveLength(1);
  });

  it('falls back to a timeout without requestIdleCallback', () => {
    const win = fakeWin('/', { requestIdleCallback: undefined });
    const doc = makeDoc('complete'); document = doc;
    loadPennyWhenIdle(win, doc, ON);
    fakeWin.timeout();
    expect(scripts()).toHaveLength(1);
  });

  it('schedules nothing when off, on /charter or during the prerender; cancel stops it', () => {
    const doc = makeDoc('complete'); document = doc;
    loadPennyWhenIdle(fakeWin('/'), doc, { ...ON, on: false });
    loadPennyWhenIdle(fakeWin('/charter'), doc, ON);
    loadPennyWhenIdle(fakeWin('/', { __pjPrerendering: true }), doc, ON);
    expect(fakeWin.idle).toBeNull();
    const cancel = loadPennyWhenIdle(fakeWin('/'), doc, ON);
    cancel();
    fakeWin.idle();
    expect(scripts()).toHaveLength(0);
  });
});
