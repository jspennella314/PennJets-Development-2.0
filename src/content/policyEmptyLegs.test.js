// WO-4.86, shipped with the frames switched off: the policies describe the
// Empty Legs form only. No sentence may say a frame loads, or name the
// partner, its storage or its hosts, until the switch-on branch.

import { describe, it, expect } from 'vitest';
import * as privacy from './privacyPolicy.js';
import * as cookie from './cookiePolicy.js';
import { SHOW_FRAMES } from './emptyLegs.js';

const all = (m) => JSON.stringify(m);

describe('the policies and the Empty Legs page (WO-4.86)', () => {
  it('the form sentences are in: what is asked and why, a lead like the other forms, nothing remembered', () => {
    const forms = privacy.SECTIONS.find((x) => x.id === 'forms').body;
    expect(forms).toContain('The Empty Legs page asks for your name, email and phone, so that we can follow up with you about empty leg flights. Sending it creates a lead in our CRM like the other forms.');
    const cookies = privacy.SECTIONS.find((x) => x.id === 'cookies').body;
    expect(cookies).toContain("The Empty Legs page's form remembers nothing in your browser: reload the page and it asks again.");
    expect(cookie.SECTIONS.find((x) => x.id === 'the-one-thing').body).toContain('The form on the Empty Legs page stores nothing in your browser: reload the page and it asks again.');
  });

  it('while the frames are off, neither policy says a frame loads or names the partner, its storage or its hosts', () => {
    expect(SHOW_FRAMES).toBe(false);
    for (const m of [privacy, cookie]) {
      expect(all(m)).not.toMatch(/skyaccess|mapbox|sentry|nextauth|booking frame|iframe|amazonaws/i);
    }
  });
});

describe('the policies\' dates (WO-4.86 merge date)', () => {
  it('both say 1 January 2027', () => {
    expect(privacy.LAST_UPDATED).toBe('1 January 2027');
    expect(cookie.LAST_UPDATED).toBe('1 January 2027');
    // The cookie inventory was not measured again: its date stays the day it was.
    expect(cookie.MEASURED_ON).toBe('29 October 2026');
  });
});
