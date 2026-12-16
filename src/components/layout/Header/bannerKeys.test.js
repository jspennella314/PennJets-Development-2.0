// The banner's two dismissals (WO-4.66), and index.html's pre-paint script
// held to the same rule: the script is run as written, with the clock and
// the stored keys set, for every day and every key that matters.

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { NEW_YEAR, COUNTDOWN, messageFor, dismissKey, hidingKeys, isDismissed } from './bannerKeys.js';

const store = (keys) => ({ getItem: (k) => (keys.includes(k) ? '1' : null) });

describe('bannerKeys', () => {
  it('1 January greets; every other day counts down, 31 December included', () => {
    expect(messageFor(new Date(2027, 0, 1, 0, 0))).toBe(NEW_YEAR);
    expect(messageFor(new Date(2027, 0, 1, 23, 59))).toBe(NEW_YEAR);
    expect(messageFor(new Date(2026, 11, 31, 12))).toBe(COUNTDOWN);
    expect(messageFor(new Date(2027, 0, 2, 0, 0))).toBe(COUNTDOWN);
  });
  it('one key per message and year; the old key hides the countdown only', () => {
    expect(dismissKey(2027, NEW_YEAR)).toBe('pj.banner.2027.newyear');
    expect(dismissKey(2027, COUNTDOWN)).toBe('pj.banner.2027.countdown');
    expect(hidingKeys(2027, NEW_YEAR)).toEqual(['pj.banner.2027.newyear']);
    expect(hidingKeys(2026, COUNTDOWN)).toEqual(['pj.banner.2026.countdown', 'pj.banner.2026.dismissed']);
  });
  it('closing the greeting does not hide the countdown, and closing the countdown does not hide the greeting', () => {
    expect(isDismissed(store(['pj.banner.2027.newyear']), 2027, COUNTDOWN)).toBe(false);
    expect(isDismissed(store(['pj.banner.2027.countdown']), 2027, NEW_YEAR)).toBe(false);
    expect(isDismissed(store(['pj.banner.2026.dismissed']), 2026, COUNTDOWN)).toBe(true);
  });
  it('storage that throws, or none, reads as not closed', () => {
    expect(isDismissed({ getItem: () => { throw new Error('denied'); } }, 2027, COUNTDOWN)).toBe(false);
    expect(isDismissed(null, 2027, COUNTDOWN)).toBe(false);
  });
});

// ---- index.html's pre-paint script ------------------------------------------
const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
const PRE_PAINT = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('pj-banner-dismissed'));

function prePaintHides(at, keys) {
  const classes = new Set();
  const document = {
    documentElement: {
      style: { removeProperty: () => {} },
      classList: { add: (c) => classes.add(c) },
    },
  };
  // A Date that always says `at`, as the browser's clock would.
  const FixedDate = function FixedDate() { return new Date(at.getTime()); };
  new Function('document', 'localStorage', 'Date', PRE_PAINT)(document, store(keys), FixedDate);
  return classes.has('pj-banner-dismissed');
}

describe("index.html's pre-paint rule matches bannerKeys.js", () => {
  const days = [
    ['30 Dec 2026', new Date(2026, 11, 30, 12)],
    ['31 Dec 2026', new Date(2026, 11, 31, 12)],
    ['1 Jan 2027', new Date(2027, 0, 1, 12)],
    ['2 Jan 2027', new Date(2027, 0, 2, 12)],
    ['3 Jan 2027', new Date(2027, 0, 3, 12)],
  ];
  const stored = [
    [],
    ['pj.banner.2026.countdown'], ['pj.banner.2026.dismissed'], ['pj.banner.2026.newyear'],
    ['pj.banner.2027.countdown'], ['pj.banner.2027.dismissed'], ['pj.banner.2027.newyear'],
    ['pj.banner.2027.newyear', 'pj.banner.2027.countdown'],
  ];
  for (const [label, at] of days) {
    for (const keys of stored) {
      const expected = isDismissed(store(keys), at.getFullYear(), messageFor(at));
      it(`${label}, stored [${keys.join(', ') || 'none'}]: ${expected ? 'hidden' : 'shown'}`, () => {
        expect(prePaintHides(at, keys)).toBe(expected);
      });
    }
  }
  it('the cases the order names', () => {
    expect(prePaintHides(new Date(2027, 0, 2, 9), ['pj.banner.2027.newyear'])).toBe(false); // greeting closed, the count is back
    expect(prePaintHides(new Date(2027, 0, 3, 9), ['pj.banner.2027.countdown'])).toBe(true); // count closed, stays closed
    expect(prePaintHides(new Date(2026, 11, 31, 9), ['pj.banner.2026.dismissed'])).toBe(true); // the old key is honoured
  });
});
