// The Facebook and Instagram lead-form wording (WO-4.61). The text is
// Joseph's, approved 2026-11-14; a change here is a copy change.

import { describe, it, expect } from 'vitest';
import { SECTIONS, SHORT_VERSION } from './privacyPolicy.js';

describe('the privacy policy covers a Facebook or Instagram lead form', () => {
  it('has the lead-ads section directly after the site forms, two paragraphs', () => {
    const ids = SECTIONS.map((s) => s.id);
    expect(ids.indexOf('lead-ads')).toBe(ids.indexOf('forms') + 1);
    const s = SECTIONS.find((x) => x.id === 'lead-ads');
    expect(s.title).toBe('When you fill in one of our forms on Facebook or Instagram');
    expect(s.body).toEqual([
      'Some of our advertisements on Facebook and Instagram open a form inside the app instead of sending you to this site. If you submit one, Meta passes us what you entered: your name, email address and phone number, and your answers to the questions on the form, such as the airports, dates and number of passengers for a charter. It becomes a lead in our CRM, the same as a form on this site, and a broker reads it and replies to you.',
      'We use it to answer your request. Meta also holds what you entered under its own privacy policy. You can ask us to delete our copy at any time, as described below.',
    ]);
  });

  it('the site forms section says what a charter request holds (Joseph, approved 2026-12-16)', () => {
    const body = SECTIONS.find((x) => x.id === 'forms').body;
    expect(body[2]).toBe('A charter request also holds the trip you entered: the airports, the dates, the number of passengers, whether it is one way or a round trip, and the aircraft size you chose.');
    // WO-4.76 C: the waitlists' sentence, Joseph's, beside the charter one.
    expect(body[3]).toBe('A waitlist sign-up holds what you entered: your name, your email, your phone number if you gave one, and the routes you fly. A Membership sign-up also holds your home airport, the hours you fly in a year and the aircraft size you chose.');
    // WO-4.86: the Empty Legs form's sentence, after the waitlists'.
    expect(body[4]).toBe('The Empty Legs page asks for your name, email and phone, so that we can follow up with you about empty leg flights. Sending it creates a lead in our CRM like the other forms.');
    expect(body).toHaveLength(6);
  });

  it('makes no promise about advertising audiences or sending back to Meta (struck 2026-11-14)', () => {
    const text = SECTIONS.find((x) => x.id === 'lead-ads').body.join(' ');
    expect(text).not.toMatch(/advertising audiences|for nothing else|send it back to Meta/i);
  });

  it('lists Pushover and Make after Resend', () => {
    const list = SECTIONS.find((s) => s.id === 'sharing').list;
    const i = list.indexOf('Resend, which delivers our email.');
    // WO-4.79: Joseph's wording of 2026-12-18, exactly.
    expect(list[i + 1]).toBe("Pushover, which sends the broker's phone a notification when a new lead arrives or when a lead replies by text. The notification carries your name and a short summary of your request, such as the route and date of a charter trip.");
    expect(list.join(' ')).not.toMatch(/carries your name and email address/);
    expect(list[i + 2]).toBe('Make, which carries a Facebook or Instagram form to our CRM.');
  });

  it('the short version names both kinds of form on its fourth line', () => {
    expect(SHORT_VERSION[3]).toBe('If you send us a form, here or on Facebook or Instagram, it becomes a lead in our CRM and a broker reads it.');
  });
});
