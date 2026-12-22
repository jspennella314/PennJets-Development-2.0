// Two checks for a form's phone and email (WO-4.84, Joseph 2026-12-21).
// Pure functions, no service, no dependency, so the other forms can take them
// later. Only /charter uses them in this order.
//
// The phone: a US number (10 digits, or 11 starting with 1, any punctuation,
// with or without an extension), or an international one that starts with
// +, 00 or 011 and has 8 to 15 digits after the prefix. Anything else is
// refused with Joseph's line. A limit to know: a foreign number of exactly
// ten digits without a prefix looks like a US number and passes.
//
// The email: a suggestion for a common misspelling of a common provider. It
// never blocks and never changes the address by itself. The list is short and
// explicit; a real domain close to a big one (ymail.com, mail.com, gmx.com, a
// company's own) is not on it and gets nothing.

// Joseph's words, used exactly.
export const PHONE_LINE = 'Please add your country code, for example +351 for Portugal.';
export const emailSuggestionLine = (address) => `Did you mean ${address}?`;

// A trailing extension: "ext 12", "ext. 12", "x12", "#12".
const EXTENSION = /\s*(?:ext\.?|extension|x|#)\s*\d{1,6}\s*$/i;

export function checkPhone(raw) {
  const text = String(raw ?? '').trim().replace(EXTENSION, '');
  // Only digits, spaces and the usual punctuation, with a leading + at most.
  if (!/^\+?[\d\s().\-/]+$/.test(text)) return { ok: false, message: PHONE_LINE };
  const digits = text.replace(/\D/g, '');
  let international = null;
  if (text.startsWith('+')) international = digits;
  else if (digits.startsWith('011')) international = digits.slice(3);
  else if (digits.startsWith('00')) international = digits.slice(2);
  if (international !== null) {
    return international.length >= 8 && international.length <= 15 ? { ok: true } : { ok: false, message: PHONE_LINE };
  }
  if (digits.length === 10 || (digits.length === 11 && digits.startsWith('1'))) return { ok: true };
  return { ok: false, message: PHONE_LINE };
}

// Misspelled domains, each to the provider it stands for. Short on purpose:
// only typos seen often for the biggest providers.
const DOMAIN_TYPOS = {
  'gymail.com': 'gmail.com', 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmaill.com': 'gmail.com',
  'gnail.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmali.com': 'gmail.com', 'gmal.com': 'gmail.com',
  'gmaik.com': 'gmail.com', 'gmsil.com': 'gmail.com', 'gmeil.com': 'gmail.com', 'gimail.com': 'gmail.com',
  'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.om': 'gmail.com',
  'gmail.comm': 'gmail.com', 'gmail.cpm': 'gmail.com', 'gmail.vom': 'gmail.com', 'gmail.xom': 'gmail.com',
  'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmil.com': 'hotmail.com',
  'hormail.com': 'hotmail.com', 'homail.com': 'hotmail.com', 'hotamil.com': 'hotmail.com', 'hotmaill.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmail.cm': 'hotmail.com',
  'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yhoo.com': 'yahoo.com', 'yahho.com': 'yahoo.com',
  'yaoo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'yahoo.cm': 'yahoo.com',
  'outlok.com': 'outlook.com', 'outloo.com': 'outlook.com', 'otlook.com': 'outlook.com', 'outlool.com': 'outlook.com',
  'outllok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'outlook.co': 'outlook.com',
  'iclod.com': 'icloud.com', 'icoud.com': 'icloud.com', 'iclud.com': 'icloud.com', 'icloud.con': 'icloud.com',
  'icloud.co': 'icloud.com', 'aol.con': 'aol.com', 'aoll.com': 'aol.com',
};

// The corrected whole address, or null when there is nothing to suggest.
export function suggestEmail(raw) {
  const email = String(raw ?? '').trim();
  const at = email.lastIndexOf('@');
  if (at < 1 || at === email.length - 1) return null;
  const domain = email.slice(at + 1).toLowerCase();
  const fixed = DOMAIN_TYPOS[domain];
  return fixed ? `${email.slice(0, at)}@${fixed}` : null;
}
