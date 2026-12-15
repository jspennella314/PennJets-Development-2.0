// The credit line under a note's image, one test per shape the CRM's public
// API sends as `imageAttribution`. The output is pinned as static markup, so
// a change to any credit's words, links or punctuation fails here.
//
// An AI illustration (`license: 'AI_GENERATED'`) prints the CRM's `line` and
// nothing else: no "Photo:", no link, whatever `credit` holds. WO-4.62.
//
// The Creative Commons and public-domain objects are copied from
// scripts/crm-articles.cache.json as read on 2026-12-07. The licensed-stock
// object is the shape imageCredit.jsx's comment describes (a credit, no
// licence URL); the cache holds no note with one, and its `license` and
// `licenseLabel` values here are stand-ins the code does not read.

import { describe, it, expect } from 'vitest';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AI_GENERATED, imageCreditContent } from './imageCredit';
import { LatestNoteCard } from '../Home/LatestNote';

const html = (attribution) => renderToStaticMarkup(<>{imageCreditContent(attribution)}</>);

// inline-block py-[14px]: each credit link is a 44 px target (WO-4.63, S7).
// The text, the links and their order are unchanged.
const LINK = 'class="inline-block py-[14px] underline decoration-gray-300 underline-offset-2 hover:text-gray-700"';

// WO-4.62's object, as WO-1.43 sends it.
const AI = {
  license: 'AI_GENERATED',
  licenseLabel: 'AI-generated illustration',
  licenseUrl: null,
  credit: '',
  shortCredit: '',
  sourceUrl: null,
  modified: false,
  line: 'Illustration (AI-generated).',
};

const CC_MODIFIED = {
  credit: 'Tomás Del Coro',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:N996QS_2002_CESSNA_750_Citation_X_s-n_750-0196_(16173881710).jpg',
  license: 'CC_BY_SA_2_0',
  licenseLabel: 'CC BY-SA 2.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
  modified: true,
  line: 'Photo: Tomás Del Coro, CC BY-SA 2.0 (https://creativecommons.org/licenses/by-sa/2.0/). Modified from original.',
};

const CC_UNMODIFIED = {
  credit: 'RyanAirAlaska',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Pilatus_PC-12.jpg',
  license: 'CC_BY_SA_4_0',
  licenseLabel: 'CC BY-SA 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  modified: false,
  line: 'Photo: RyanAirAlaska, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).',
};

const CC_NO_SOURCE = {
  credit: 'ImagePerson',
  sourceUrl: null,
  license: 'CC_BY_4_0',
  licenseLabel: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  modified: false,
  line: 'Photo: ImagePerson, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).',
};

const PUBLIC_DOMAIN = {
  credit: 'Alf van Beem',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:N264C_DASSAULT_AVIATION_FALCON_900EX_owned_by_INTERNATIONAL_AVIATION_HOLDINGS_INC_at_Schiphol_Oost_pic2.JPG',
  license: 'PUBLIC_DOMAIN',
  licenseLabel: 'Public domain',
  licenseUrl: null,
  modified: true,
  line: 'Image: Alf van Beem, public domain.',
};

const PUBLIC_DOMAIN_BY_SOURCE = {
  credit: '',
  sourceUrl: 'https://www.faa.gov/',
  license: 'PUBLIC_DOMAIN',
  licenseLabel: 'Public domain',
  licenseUrl: null,
  modified: false,
  line: 'Image: Federal Aviation Administration, public domain.',
};

const STOCK = {
  credit: 'Example Stock / A. Photographer',
  sourceUrl: null,
  license: 'LICENSED',
  licenseLabel: 'Licensed',
  licenseUrl: null,
  modified: false,
  line: 'Photo: Example Stock / A. Photographer.',
};

describe('an AI illustration is labelled by name (WO-4.62)', () => {
  it('the constant is the CRM\'s stored value', () => {
    expect(AI_GENERATED).toBe('AI_GENERATED');
  });

  it('the object as sent renders exactly "Illustration (AI-generated)." with no link and no "Photo:"', () => {
    expect(imageCreditContent(AI)).toBe('Illustration (AI-generated).');
    expect(html(AI)).toBe('Illustration (AI-generated).');
    expect(html(AI)).not.toContain('<a');
    expect(html(AI)).not.toContain('Photo:');
  });

  it('a changed credit: the line renders whole', () => {
    const changed = { ...AI, line: 'Illustration (AI-generated): made for Penn Jets.' };
    expect(html(changed)).toBe('Illustration (AI-generated): made for Penn Jets.');
  });

  it('a stray non-empty credit still renders the line, never "Photo: {credit}."', () => {
    const stray = { ...AI, credit: 'Some Model', shortCredit: 'Some Model' };
    expect(html(stray)).toBe('Illustration (AI-generated).');
    expect(html(stray)).not.toContain('Photo:');
    expect(html(stray)).not.toContain('Some Model');
  });

  it('a stray credit, source URL and licence URL together still render the line as text', () => {
    const stray = {
      ...AI, credit: 'Some Model', sourceUrl: 'https://example.com/x', licenseUrl: 'https://example.com/licence',
    };
    expect(html(stray)).toBe('Illustration (AI-generated).');
  });

  it('the label is decided by `license`, not by `licenseLabel`', () => {
    expect(html({ ...AI, licenseLabel: 'Renamed later' })).toBe('Illustration (AI-generated).');
    // Without the licence value, a stray credit goes down the photo branch:
    // this is what naming the value prevents.
    expect(html({ ...AI, license: 'OTHER', credit: 'Some Model' })).toBe('Photo: Some Model.');
  });

  it('no line (the CRM never sends this for the licence): nothing, not "Photo:"', () => {
    expect(imageCreditContent({ ...AI, line: null, credit: 'Some Model' })).toBe(null);
  });
});

describe('every other credit renders as before (pinned, unchanged)', () => {
  it('null renders nothing', () => {
    expect(imageCreditContent(null)).toBe(null);
    expect(imageCreditContent(undefined)).toBe(null);
    expect(html(null)).toBe('');
  });

  it('Creative Commons, modified: credit linked to the source, licence linked, "Modified from original."', () => {
    expect(html(CC_MODIFIED)).toBe(
      `Photo: <a href="${CC_MODIFIED.sourceUrl}" target="_blank" rel="noopener noreferrer" ${LINK}>Tomás Del Coro</a>`
      + `, <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="license noopener noreferrer" ${LINK}>CC BY-SA 2.0</a>`
      + '. Modified from original.',
    );
  });

  it('Creative Commons, not modified: no "Modified from original."', () => {
    expect(html(CC_UNMODIFIED)).toBe(
      `Photo: <a href="https://commons.wikimedia.org/wiki/File:Pilatus_PC-12.jpg" target="_blank" rel="noopener noreferrer" ${LINK}>RyanAirAlaska</a>`
      + `, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="license noopener noreferrer" ${LINK}>CC BY-SA 4.0</a>`
      + '.',
    );
  });

  it('Creative Commons with no source URL: the credit is text, the licence a link', () => {
    expect(html(CC_NO_SOURCE)).toBe(
      `Photo: ImagePerson, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="license noopener noreferrer" ${LINK}>CC BY 4.0</a>.`,
    );
  });

  it('licensed stock: the credit alone', () => {
    expect(html(STOCK)).toBe('Photo: Example Stock / A. Photographer.');
  });

  it('public domain with a credit: the credit linked, no licence, no "Modified from original."', () => {
    expect(html(PUBLIC_DOMAIN)).toBe(
      `Photo: <a href="${PUBLIC_DOMAIN.sourceUrl}" target="_blank" rel="noopener noreferrer" ${LINK}>Alf van Beem</a>.`,
    );
  });

  it('public domain by its source alone (empty credit): the line as text', () => {
    expect(html(PUBLIC_DOMAIN_BY_SOURCE)).toBe('Image: Federal Aviation Administration, public domain.');
  });

  it('an empty credit and no line: nothing', () => {
    expect(imageCreditContent({ ...PUBLIC_DOMAIN_BY_SOURCE, line: null })).toBe(null);
  });
});

describe('the home card shows the same line (LatestNoteCard)', () => {
  const IMG = 'https://algxvqsvihyabn9r.public.blob.vercel-storage.com/blog/x/y/featured.webp';
  const note = (imageAttribution, featuredImage = IMG) => ({
    id: 'n1', slug: 'a-note', title: 'A note', excerpt: 'x', publishedAt: '2026-12-07T15:00:00.000Z',
    keywords: ['category:market-notes'], featuredImage, imageAttribution,
    author: { id: 'a1', name: 'Joseph Pennella' },
  });
  const card = (n) => renderToStaticMarkup(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <LatestNoteCard note={n} />
    </MemoryRouter>,
  );
  const creditOf = (markup) => (markup.match(/<p class="image-credit[^"]*">(.*?)<\/p>/) || [])[1];

  it('an AI illustration: "Illustration (AI-generated)." in the credit line, outside the card\'s link', () => {
    const markup = card(note(AI));
    expect(creditOf(markup)).toBe('Illustration (AI-generated).');
    expect(markup).not.toContain('Photo:');
    expect(markup.indexOf('</a>')).toBeLessThan(markup.indexOf('image-credit'));
    expect(markup).toContain('<p class="image-credit px-3 pb-2 text-[11px] text-gray-500 md:px-4 md:pb-3 md:text-xs">');
  });

  it('the same element and classes as a photo credit', () => {
    const ai = card(note(AI)).match(/<p class="(image-credit[^"]*)">/)[1];
    const cc = card(note(CC_UNMODIFIED)).match(/<p class="(image-credit[^"]*)">/)[1];
    expect(ai).toBe(cc);
  });

  it('a Creative Commons credit on the card is the article\'s credit', () => {
    expect(creditOf(card(note(CC_UNMODIFIED)))).toBe(html(CC_UNMODIFIED));
  });

  it('no attribution: no credit element', () => {
    expect(card(note(null))).not.toContain('image-credit');
  });

  it('no image on the card: no label either (the label belongs to the picture)', () => {
    expect(card(note(AI, null))).not.toContain('image-credit');
  });
});
