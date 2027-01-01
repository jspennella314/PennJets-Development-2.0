// The newsletter opt-out wording (WO-4.65): the policy describes the opt-out
// as it works after WO-3.70. The text is Joseph's, approved 2026-12-15 with
// his change to the rights line; a change here is a copy change.
// WO-4.67: subscribing again is confirmed by email (WO-3.74); that sentence
// was approved by Joseph 2026-12-15 as written.

import { describe, it, expect } from 'vitest';
import { SECTIONS, LAST_UPDATED } from './privacyPolicy.js';

const body = (id) => SECTIONS.find((s) => s.id === id).body;

describe('the privacy policy describes the newsletter opt-out after WO-3.70', () => {
  it('names the list Monthly Market Notes and no longer Weekly Newsletter', () => {
    const all = SECTIONS.flatMap((s) => s.body || []).join(' ');
    expect(body('newsletter')[0]).toBe('Your email address is stored as a contact and added to our Monthly Market Notes list.');
    expect(all).not.toMatch(/Weekly Newsletter/);
  });

  it('keeps the measurement sentence unchanged: it stops with the messages', () => {
    expect(body('newsletter')[1]).toBe('Newsletter emails include an unsubscribe link, and they carry a tracking pixel that records whether the message was opened and whether a link in it was clicked. This is the one place we measure something against an individual rather than a session. Unsubscribing stops both the messages and the measurement.');
  });

  it('says one link removes you from every list, the mark is kept, and only a confirmed resubscribe clears it', () => {
    expect(body('newsletter')).toHaveLength(3);
    expect(body('newsletter')[2]).toBe('The unsubscribe link removes you from all of our mailing lists, not only this one. We keep your address marked as unsubscribed, so that it is never sent a campaign again. If you subscribe again, we email that address a link to confirm, and the mark is cleared only when the link is used.');
    expect(body('newsletter')[2]).not.toMatch(/If you subscribe again yourself, the mark is cleared\./);
  });

  it('keeps the delete route under "Asking for a copy"', () => {
    const rights = body('rights');
    expect(rights[0]).toMatch(/or delete it\./);
    expect(rights[1]).toBe('If you subscribed to the newsletter, the unsubscribe link in any message lets you remove yourself from all of our mailing lists in one step, without writing to anyone. Your address stays on record, marked as unsubscribed; ask us to delete it and we will remove the record entirely.');
  });

  it('carries the date of this change', () => {
    expect(LAST_UPDATED).toBe('1 January 2027'); // WO-4.86's merge date
  });
});
