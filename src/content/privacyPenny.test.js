// Penny in the privacy policy (WO-4.72). Title and paragraph are Joseph's,
// approved 2026-12-16; a change here is a copy change.

import { describe, it, expect } from 'vitest';
import { SECTIONS } from './privacyPolicy.js';
import { SECTIONS as COOKIES } from './cookiePolicy.js';

describe('the privacy policy covers Penny', () => {
  it('has Joseph\'s section after the two form sections', () => {
    const ids = SECTIONS.map((s) => s.id);
    expect(ids.indexOf('penny')).toBe(ids.indexOf('lead-ads') + 1);
    expect(ids.indexOf('lead-ads')).toBe(ids.indexOf('forms') + 1);
    const s = SECTIONS.find((x) => x.id === 'penny');
    expect(s.title).toBe('When you chat with Penny, our AI assistant');
    expect(s.body).toEqual([
      'Penny is an AI assistant on this site. What you type to her is sent to Anthropic, the company whose AI model writes her replies, through our CRM. We do not keep a conversation unless you send a request from it. If you do, the conversation is saved with your request as a lead in our CRM, the same as a form on this site. Penny cannot quote prices or confirm availability, and she can make mistakes.',
    ]);
  });

  it('lists Anthropic among the processors, with a link to its terms and nothing on retention', () => {
    const list = SECTIONS.find((s) => s.id === 'sharing').list;
    const a = list.find((i) => typeof i === 'object' && /^Anthropic/.test(i.text));
    expect(a.link.href).toBe('https://www.anthropic.com/legal/commercial-terms');
    expect(`${a.text} ${a.link.label}`).not.toMatch(/keep|retain|retention|days|delete/i);
    expect(list.indexOf(a)).toBe(list.indexOf('Make, which carries a Facebook or Instagram form to our CRM.') + 1);
  });

  it('the cookie policy names no Penny storage', () => {
    expect(JSON.stringify(COOKIES)).not.toMatch(/Penny|Anthropic/);
  });
});
