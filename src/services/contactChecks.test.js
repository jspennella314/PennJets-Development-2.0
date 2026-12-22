// WO-4.84: the phone and email checks. Made-up digits only.

import { describe, it, expect } from 'vitest';
import { checkPhone, suggestEmail, PHONE_LINE, emailSuggestionLine } from './contactChecks';

// The table in the report is these two lists.
export const PHONES_ACCEPTED = [
  '2015550100', '201-555-0100', '(201) 555-0100', '201.555.0100', '1 201 555 0100', '+1 201 555 0100',
  '201-555-0100 ext. 12', '(201) 555-0100 x12', '+351 912 345 678', '00351 912 345 678', '011 351 912 345 678',
  '+44 20 7946 0000', '+33 1 23 45 67 89', '+86 138 0013 8000',
];
export const PHONES_REFUSED = [
  '912345678', // the real case: a Portuguese mobile without +351 (made-up digits)
  '555-0100', '201555010', '22015550100', '+351 1234', '+1234567890123456', '00 1234567', 'call me', '201-555-01OO', '',
];

describe('checkPhone (WO-4.84)', () => {
  it('accepts US numbers in any punctuation, with an extension, and international numbers with +, 00 or 011', () => {
    for (const p of PHONES_ACCEPTED) expect(checkPhone(p), p).toEqual({ ok: true });
  });

  it('refuses anything else, with Joseph\'s words', () => {
    for (const p of PHONES_REFUSED) expect(checkPhone(p), p).toEqual({ ok: false, message: PHONE_LINE });
    expect(PHONE_LINE).toBe('Please add your country code, for example +351 for Portugal.');
  });

  it('the known limit: a foreign number of exactly ten digits without a prefix passes as a US number', () => {
    expect(checkPhone('6123456789')).toEqual({ ok: true });
  });
});

export const EMAILS_SUGGESTED = [
  ['ana@gymail.com', 'ana@gmail.com'], // the real case, with a made-up name
  ['ana@gmial.com', 'ana@gmail.com'], ['ana@gmail.con', 'ana@gmail.com'], ['Ana.Silva@GMAIL.CO', 'Ana.Silva@gmail.com'],
  ['ana@hotmial.com', 'ana@hotmail.com'], ['ana@yaho.com', 'ana@yahoo.com'], ['ana@outlok.com', 'ana@outlook.com'],
  ['ana@icloud.con', 'ana@icloud.com'],
];
export const EMAILS_LEFT_ALONE = [
  'ana@gmail.com', 'ana@ymail.com', 'ana@mail.com', 'ana@gmx.com', 'ana@gmx.net', 'ana@pennjets.com', 'ana@hotmail.co.uk',
  'ana@yahoo.co.jp', 'ana@company.co', 'ana', 'ana@', '@gmail.com', '',
];

describe('suggestEmail (WO-4.84)', () => {
  it('suggests the corrected address for a common misspelling of a common provider, keeping the name as typed', () => {
    for (const [typed, fixed] of EMAILS_SUGGESTED) expect(suggestEmail(typed), typed).toBe(fixed);
  });

  it('suggests nothing for a real domain, a near one that is real (ymail, mail, gmx), a company\'s own, or no domain', () => {
    for (const e of EMAILS_LEFT_ALONE) expect(suggestEmail(e), e).toBeNull();
  });

  it('the line is Joseph\'s, with the corrected address in place', () => {
    expect(emailSuggestionLine('ana@gmail.com')).toBe('Did you mean ana@gmail.com?');
  });
});
