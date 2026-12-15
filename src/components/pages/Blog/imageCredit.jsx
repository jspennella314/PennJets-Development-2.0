import React from 'react';

// The credit under the featured image, built from the object the CRM's public
// API composes (lib/blog/imageAttribution.ts there), not from its `line`
// string, so the credit and the license are real links. The rules mirror that
// helper's, so the site prints what every caption prints: a Creative Commons
// license is named and linked, "Modified from original." follows it when the
// CRM says so, licensed stock names the credit alone, and null (an own photo,
// or nothing recorded) renders nothing at all. WO-4.27.
//
// An object with an empty credit and a `line` is a shape the CRM produces: a
// public-domain image credited by its source alone (WO-1.34), and an AI
// illustration. Its sentence is printed as text, with no "Photo:" and no link.
//
// An AI illustration is named, not left to that fallback: when `license` is
// AI_GENERATED the CRM's `line` ("Illustration (AI-generated)." or
// "Illustration (AI-generated): {text}.") is the whole label, whatever
// `credit` holds, so it can never print as "Photo: ...". `license` is the
// stored value and is permanent; `licenseLabel` is not, so it is not the
// test. WO-4.62.
//
// Moved here unchanged from BlogArticle.jsx so the home page's newest-note
// card prints the same credit (WO-4.37).
export const AI_GENERATED = 'AI_GENERATED';

export function imageCreditContent(attribution) {
  if (!attribution) return null;
  const { credit, sourceUrl, license, licenseLabel, licenseUrl, modified, line } = attribution;
  if (license === AI_GENERATED) return line || null;
  if (!credit) return line || null;
  // Each link is a 44 px target: 14 px above and below a 16 px line
  // (WO-4.63, S7).
  const linkClass = 'inline-block py-[14px] underline decoration-gray-300 underline-offset-2 hover:text-gray-700';
  const licensed = Boolean(licenseUrl && licenseLabel);
  return (
    <>
      {'Photo: '}
      {sourceUrl ? (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {credit}
        </a>
      ) : credit}
      {licensed && (
        <>
          {', '}
          <a href={licenseUrl} target="_blank" rel="license noopener noreferrer" className={linkClass}>
            {licenseLabel}
          </a>
        </>
      )}
      {'.'}
      {licensed && modified ? ' Modified from original.' : null}
    </>
  );
}
