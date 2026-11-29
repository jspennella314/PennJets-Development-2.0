// A Market Note as it travels inside its own prerendered page (WO-4.60), and
// the comparison the background refresh uses. Plain ESM; the tests run it in
// Node.

// For most notes `content` and `contentHtml` are the same string. Shipping
// both would put the body in the page three times (the HTML and twice in the
// data), so an identical `content` is left out and put back on arrival.
export function packNote(note) {
  if (!note) return note;
  if (note.content !== undefined && note.content === note.contentHtml) {
    const { content, ...rest } = note; // eslint-disable-line no-unused-vars
    return { ...rest, contentIsHtml: true };
  }
  return note;
}

export function unpackNote(packed) {
  if (!packed || typeof packed !== 'object') return null;
  if (packed.contentIsHtml) {
    const { contentIsHtml, ...rest } = packed; // eslint-disable-line no-unused-vars
    return { ...rest, content: rest.contentHtml };
  }
  return packed;
}

// JSON with object keys in a fixed order, so two notes built in a different
// key order still compare equal. undefined is dropped, as JSON drops it.
function stable(value) {
  if (Array.isArray(value)) return `[${value.map((v) => stable(v === undefined ? null : v)).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).filter((k) => value[k] !== undefined).sort()
      .map((k) => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

// Whether the note on the page and the note the CRM just returned are the
// same in every field. If so the page is left alone.
export function sameNote(a, b) {
  if (!a || !b) return false;
  return stable(a) === stable(b);
}
