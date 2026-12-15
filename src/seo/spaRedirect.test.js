// The GitHub Pages deep-link round trip (WO-4.63). 404.html sends an address
// with no file of its own to /spa.html, the bare shell, instead of to the
// home page's prerendered markup; index.html's decode script puts the real
// address back before the app starts. The utm_* a social caption carries
// must survive the trip (CLAUDE.md), and the old /?/ form must still decode.
//
// Both scripts are run as written, against a fake window.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(f), 'utf8');

// The shim is the only script in 404.html.
const SHIM = read('public/404.html').match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
// The decode script is the one that calls replaceState.
const DECODE = [...read('index.html').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
  .map((m) => m[1]).find((s) => s.includes('replaceState'));

function locationOf(url) {
  const u = new URL(url);
  return { protocol: u.protocol, hostname: u.hostname, port: u.port, pathname: u.pathname, search: u.search, hash: u.hash };
}

// Where the shim sends a visitor who asked for `url`.
function shim(url) {
  let target = null;
  const location = { ...locationOf(url), replace: (to) => { target = to; } };
  new Function('window', SHIM)({ location });
  return target;
}

// The address the app starts at when the browser lands on `url`.
function decode(url) {
  let state = null;
  const window = {
    location: locationOf(url),
    history: { replaceState: (_s, _t, to) => { state = to; } },
  };
  new Function('window', DECODE)(window);
  return state;
}

const ORIGIN = 'https://www.pennjets.com';

describe('404.html sends a deep link to the bare shell', () => {
  it('a missing page goes to /spa.html, not to the home page', () => {
    expect(shim(`${ORIGIN}/no-such-page`)).toBe(`${ORIGIN}/spa.html?/no-such-page`);
  });
  it('the query string and hash are carried, & encoded', () => {
    expect(shim(`${ORIGIN}/blog/new-note?utm_source=linkedin&utm_medium=social&utm_campaign=new-note#top`))
      .toBe(`${ORIGIN}/spa.html?/blog/new-note&utm_source=linkedin~and~utm_medium=social~and~utm_campaign=new-note#top`);
  });
});

describe('index.html puts the real address back', () => {
  for (const asked of [
    '/no-such-page',
    '/blog/new-note?utm_source=linkedin&utm_medium=social&utm_campaign=new-note',
    '/blog/new-note?utm_source=x&utm_campaign=a%26b#section',
  ]) {
    it(`round trip: ${asked}`, () => {
      const landed = shim(ORIGIN + asked);
      expect(decode(landed)).toBe(asked);
    });
  }
  it('the old /?/ form from a cached 404.html still decodes', () => {
    expect(decode(`${ORIGIN}/?/blog/new-note&utm_source=linkedin~and~utm_medium=social`))
      .toBe('/blog/new-note?utm_source=linkedin&utm_medium=social');
  });
  it('an ordinary page is left alone', () => {
    expect(decode(`${ORIGIN}/blog/a-note?utm_source=linkedin`)).toBe(null);
    expect(decode(`${ORIGIN}/`)).toBe(null);
  });
});
