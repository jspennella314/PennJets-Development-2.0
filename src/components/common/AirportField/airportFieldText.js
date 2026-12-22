// The airport field's words and classes (WO-4.75 lines; moved out of
// Charter.jsx in WO-4.76 C so the Membership waitlist reuses the same field).

// The page's lines for a search outside the lower 48, and for one that
// matches nothing (WO-4.75; the words are Joseph's, used exactly).
// The international line is the page's existing one, also used below.
export const INTERNATIONAL_LINE = "Have an international request? Reach out directly.";
export const US_OUTSIDE_LINE = "Outside the lower 48 states? Reach out directly.";
export const NO_AIRPORT_LINE = "No airport found. Try the airport name, its code or the nearest city. We'll still send what you typed.";
export const OUTSIDE_LINE = { foreign: INTERNATIONAL_LINE, usOutsideLower48: US_OUTSIDE_LINE };

export const inputClass =
  "mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900";
export const labelClass = "block text-sm font-medium text-gray-700";
