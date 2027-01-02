// The Empty Legs page (WO-4.86, Joseph 2027-01-01): a List and a Map, each a
// partner booking frame, one at a time. Every visible line here is Joseph's,
// used exactly. The two frame addresses and their keys live here and nowhere
// else (Joseph confirmed both keys in writing, 2027-01-01, third message).
//
// His rule: the partner's name appears only in the disclosure line (and in
// the policy sentences that have to name it). Not in the menu, the home page,
// the title, the description, the heading or the frames' titles.

export const HEADING = 'Empty Legs';
export const SUBLINE = 'One-way flights on aircraft already positioned for a trip, at a fraction of the charter price.';

// Joseph's final disclosure line (2027-01-01, fifth message: "approved, no
// counsel review"). Above the frame, on both views.
export const DISCLOSURE_LINE =
  'Penn Jets sources these empty legs through its booking partner, SkyAccess, which quotes, contracts and arranges each trip with FAA-certificated operators. Penn Jets earns a broker fee from SkyAccess when a flight is flown. Penn Jets LLC is an air charter broker under 14 CFR Part 295 and does not own or operate aircraft. Not seeing your route or dates? Penn Jets arranges charter nationwide for any trip not on this list.';

// The switch on the frames (Joseph, 2027-01-01, seventh message: "Ship it
// now, before SkyAccess activates"). Off: the form and its lead as built, and
// after it the page shows COMING_SOON and the /charter link; no dropdown, no
// frame, and no request to the partner on any path. On: the dropdown and the
// frames as built. To switch on, set this one line to true (its own branch,
// with the frame's policy sentences and the framed re-measurement).
export const SHOW_FRAMES = false;
// Joseph's words, exactly, with the full stop.
export const COMING_SOON = 'Coming soon.';

// The dropdown's two choices; List is the default, Map is ?view=map.
export const VIEWS = [
  { id: 'list', label: 'List' },
  { id: 'map', label: 'Map' },
];

// The embed codes as Joseph gave them, with two changes only: the titles he
// chose, and the height the measurement called for (WO-4.86 item 5; the
// report has the numbers). The list draws as one long page, so its box is as
// tall as its twelve cards at each width (measured 4,555 px at 390, about
// 2,550 px from 640 to 1023, 1,779 px from 1024, rounded up); the map fills
// its box and scrolls its own list inside, so 650 px is enough.
export const FRAMES = {
  list: {
    src: 'https://widget.skyaccess.com/widget/v1/embed?widgetKey=bwgt_cmx0swc1_2466e4ce050d',
    title: 'Empty legs list',
    heightClass: 'h-[4640px] sm:h-[2620px] lg:h-[1840px]',
  },
  map: {
    src: 'https://widget.skyaccess.com/widget/v1/embed?widgetKey=bwgt_cmx0swc1_af5f06dbe32a',
    title: 'Empty legs map',
    heightClass: 'h-[650px]',
  },
};

// The plain link to /charter under the frame. Its words are the site's
// existing charter button ("Request a Charter Quote", the home page hero and
// the sticky bar): the order gives the link, not new words for it.
export const CHARTER_LINK = { to: '/charter', label: 'Request a Charter Quote' };

// The contact gate (Joseph, 2027-01-01, sixth message): Name, Email and
// Phone, all required, before either frame loads. The labels are the existing
// forms'; the consent line is his, exactly.
export const GATE_LABELS = { name: 'Name', email: 'Email', phone: 'Phone' };
export const GATE_CONSENT = 'By submitting, you agree to be contacted by Penn Jets about empty leg flights.';
// PLACEHOLDER, waiting for Joseph's words (the lead suggested these). Not to
// be merged until he has written the button.
export const GATE_SUBMIT_PLACEHOLDER = 'Show empty legs';
// The lead, as the order gives it: service 'empty-legs' and one fixed line.
export const GATE_SERVICE = 'empty-legs';
export const gateMessage = (view) => `Empty legs: asked to see ${view === 'map' ? 'the map' : 'the list'}.`;

// The flights from the site's own feed (WO-4.87, src/services/emptyLegsFeed.js),
// shown in place of COMING_SOON whenever the build has any.
//
// FOR JOSEPH, NOT TO BE MERGED UNTIL HE HAS READ THEM: the lines below are
// drafts. In the disclosure line, the first two sentences are new and the
// rest is his approved line (2027-01-01) without the SkyAccess sentences,
// which are not true of these flights.
export const LEGS_DISCLOSURE_LINE =
  'These empty legs come from a charter marketplace and can change or sell at any time. Penn Jets confirms availability, the price and the operator with you before you book. Penn Jets LLC is an air charter broker under 14 CFR Part 295 and does not own or operate aircraft. Not seeing your route or dates? Penn Jets arranges charter nationwide for any trip not on this list.';
export const LEGS = {
  areaLabel: 'Departing from',
  allAreas: 'All areas',
  request: 'Request this flight',
  sent: 'Requested. Penn Jets will contact you about this flight.',
  none: 'No empty legs are listed from this area right now.',
};
export const legMessage = (leg, dates) =>
  `Empty legs: requested ${leg.from.icao} to ${leg.to.icao}, ${dates}${leg.aircraft ? `, ${leg.aircraft}` : ''} (Aviapages empty leg ${leg.id}).`;

export const viewFrom = (search) => (new URLSearchParams(search).get('view') === 'map' ? 'map' : 'list');
