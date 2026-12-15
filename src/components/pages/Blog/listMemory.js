// What the Market Notes list remembers about one history entry: how many
// cards were shown and where the page was scrolled. It lives in that entry's
// own history.state, next to React Router's fields, so it comes back only
// when the reader returns to that entry (Back from a note) and a fresh visit,
// or a chip, which pushes a new entry, starts at the top with ten. WO-4.64.
//
// Plain ESM, no JSX: ScrollToTop reads it too.

export const MEMORY_KEY = 'pjNotes';

/** The memory on the current history entry, or null. */
export function readListMemory() {
  if (typeof window === 'undefined') return null;
  try {
    const m = window.history.state && window.history.state[MEMORY_KEY];
    if (!m || !Number.isInteger(m.count) || m.count < 1 || typeof m.scrollY !== 'number') return null;
    return { count: m.count, scrollY: Math.max(0, m.scrollY) };
  } catch (e) {
    return null;
  }
}

/** Keep the count and scroll on the current entry, leaving the router's fields alone. */
export function writeListMemory({ count, scrollY }) {
  if (typeof window === 'undefined') return;
  try {
    const state = window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
    window.history.replaceState({ ...state, [MEMORY_KEY]: { count, scrollY: Math.round(scrollY) } }, '');
  } catch (e) {
    /* a browser that refuses replaceState: the list simply starts at ten */
  }
}
