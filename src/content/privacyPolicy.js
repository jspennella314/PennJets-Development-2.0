// Privacy policy copy, WO-4.10.
//
// APPROVED AS WRITTEN by Joseph, 2026-09-20. Written from the lead
// engineer's verification of the CRM schema and production on 2026-09-20, plus
// what this site was measured doing on production the same day, and from
// nothing else.
//
// Nothing in this file is a claim Joseph has not already made or the lead has
// not verified, so the page renders cleanly and truthfully even if it ships
// before he has read it. Decisions he still owes are NOT in this file; they are
// queued in docs/drafts/t4/for-joseph-WO-4.10.md.
//
// This module is the single source for both the rendered page and the draft in
// docs/drafts/t4/privacy-policy.md, so the two cannot drift apart.

// A statement of fact about this document, not a legal effective date. Joseph
// sets the effective date when he approves the wording.
// WO-4.56, 2026-10-29: the Google Ads tag; the short version, the cookies
// section and the sharing paragraph changed in the same commit as the tag.
// WO-4.58, 2026-11-02: the contact block's address and phone (the move to
// the New York metro).
// WO-4.61, 2026-11-29: the Facebook and Instagram lead forms (a new section
// and the short version's fourth line) and two processors, Pushover and Make.
// Wording approved by Joseph 2026-11-14. The Make line comes out in the same
// change that turns the bridge off.
// WO-4.65, 2026-12-15: the newsletter's opt-out as it works after WO-3.70 (the
// list's name, one link removes you from every list, the kept unsubscribed
// mark). Wording approved by Joseph 2026-12-15, with his change to the
// rights line ("lets you remove yourself ... in one step").
// WO-4.67, 2026-12-15: subscribing again after an unsubscribe is confirmed by
// email (WO-3.74). The sentence is Joseph's, approved 2026-12-15 as written.
export const LAST_UPDATED = '16 December 2026';

// Until real aliases exist, every published address on this site is
// joe@pennjets.com. privacy@, compliance@, info@ and inquiries@ were all dead
// mailboxes: mail to them vanished with no bounce and no record. Joseph
// confirmed all four, 2026-09-20 (WO-4.20). When the aliases are created,
// this is one of the places to split back out.
export const PRIVACY_EMAIL = 'joe@pennjets.com';

export const INTRO =
  'This page describes what happens to information when you use pennjets.com. It is written from what this site and the system behind it actually do, not from a template. If anything here is unclear, ask us and we will answer plainly.';

export const SHORT_VERSION = [
  'We use one advertising tag, Google Ads, to count charter enquiries that came from our ads. No remarketing, no profiling, no third-party analytics.',
  'Google\'s tag sets one cookie. We set none of our own.',
  'Reading an article is recorded against a session, not against you.',
  'If you send us a form, here or on Facebook or Instagram, it becomes a lead in our CRM and a broker reads it.',
  'We do not sell your information.',
];

// WO-4.70: the sentence on the trip a /charter request holds. Joseph's words,
// approved 2026-12-16 (4:20 PM). Do not reword.
export const CHARTER_TRIP_SENTENCE =
  'A charter request also holds the trip you entered: the airports, the dates, the number of passengers, whether it is one way or a round trip, and the aircraft size you chose.';

export const SECTIONS = [
  {
    id: 'reading',
    title: 'When you read a Market Note',
    body: [
      'Each time an article is viewed, our own system records one row about that view. It is recorded against a session, not against you.',
    ],
    table: {
      head: ['What is recorded', 'Where it comes from'],
      rows: [
        ['A session id', 'Generated for the view. It lets a repeated signal update the same row instead of adding another one.'],
        ['Campaign source, medium and campaign name', 'The utm_ parameters on the link you arrived from, usually a social post.'],
        ['Referrer', 'The page your browser reports you came from.'],
        ['Device, browser and operating system', 'Read from your browser user agent.'],
        ['Country and city', "Our host's geolocation headers. City level. Your IP address itself is not stored."],
        ['Time on the page and how far you scrolled', 'Timing signals sent by the page.'],
        ['Which path recorded the view', 'Whether the row came from the page being fetched or from your browser reporting the view.'],
      ],
    },
    after: [
      'There is no name, no email address, no account and no identifier that follows you to other websites. A view cannot be connected to a person unless that person later submits a form.',
    ],
  },
  {
    id: 'forms',
    title: 'When you send us a form',
    body: [
      'The site has forms for charter, buying, selling, consulting, fractional shares, general contact, and a message form on each Market Note. Sending one creates a lead in our CRM and notifies a broker, who will reply to you.',
      'A lead holds your name and email address, along with whichever of phone, company and message you typed. It also records which service you chose, which Market Note you came from if you came from one, the campaign parameters on your link, and the address of the page you submitted from.',
      ...(CHARTER_TRIP_SENTENCE ? [CHARTER_TRIP_SENTENCE] : []),
      'We use this to answer you and to do the work you asked about. Nothing more.',
    ],
  },
  {
    id: 'lead-ads',
    title: 'When you fill in one of our forms on Facebook or Instagram',
    body: [
      'Some of our advertisements on Facebook and Instagram open a form inside the app instead of sending you to this site. If you submit one, Meta passes us what you entered: your name, email address and phone number, and your answers to the questions on the form, such as the airports, dates and number of passengers for a charter. It becomes a lead in our CRM, the same as a form on this site, and a broker reads it and replies to you.',
      'We use it to answer your request. Meta also holds what you entered under its own privacy policy. You can ask us to delete our copy at any time, as described below.',
    ],
  },
  // WO-4.72: Penny. Title and paragraph are Joseph's, approved 2026-12-16
  // (12:30 PM); do not reword. After the two form sections, so the
  // Facebook and Instagram forms stay directly after the site's forms.
  {
    id: 'penny',
    title: 'When you chat with Penny, our AI assistant',
    body: [
      'Penny is an AI assistant on this site. What you type to her is sent to Anthropic, the company whose AI model writes her replies, through our CRM. We do not keep a conversation unless you send a request from it. If you do, the conversation is saved with your request as a lead in our CRM, the same as a form on this site. Penny cannot quote prices or confirm availability, and she can make mistakes.',
    ],
  },
  {
    id: 'newsletter',
    title: 'When you subscribe to the newsletter',
    body: [
      'Your email address is stored as a contact and added to our Monthly Market Notes list.',
      'Newsletter emails include an unsubscribe link, and they carry a tracking pixel that records whether the message was opened and whether a link in it was clicked. This is the one place we measure something against an individual rather than a session. Unsubscribing stops both the messages and the measurement.',
      'The unsubscribe link removes you from all of our mailing lists, not only this one. We keep your address marked as unsubscribed, so that it is never sent a campaign again. If you subscribe again, we email that address a link to confirm, and the mark is cleared only when the link is used.',
    ],
  },
  {
    id: 'security',
    title: 'Keeping the site working',
    body: [
      'We count requests per IP address for a short period to stop abuse of the public forms and endpoints. These are counters, not profiles, and they are not used to build a picture of anyone.',
    ],
  },
  {
    id: 'cookies',
    title: 'Cookies and browser storage',
    body: [
      'We set no cookies of our own. Google\'s advertising tag sets one, _gcl_au, for 90 days, and keeps a related value in local storage, so that a charter quote request or a call can be matched to the Google ad that led to it. The cookie policy lists exactly what is stored and for how long.',
      'One value is kept in your browser session storage, an anonymous session id used by the view counting described above. It is cleared when you close the tab and it identifies a visit rather than a person.',
      'There is no cookie banner. The cookie policy explains what the one cookie does and how to block it.',
    ],
  },
  {
    id: 'sharing',
    title: 'Who else sees it',
    body: [
      'We do not sell your information, and we do not share it with data brokers or analytics companies. The one advertising company involved in this site is Google, listed below.',
      'The companies that run our infrastructure and measure our advertising process it on our behalf:',
    ],
    list: [
      'Google, which measures our Google Ads for us: which visits came from an ad, and whether a charter quote request or a call followed. It receives the page address, your IP address and the identifiers described under Cookies, never what you type into a form.',
      'Vercel, which hosts the CRM, serves it and stores the Market Note pictures.',
      'Neon, which holds the database.',
      'Upstash, which holds the short-lived rate limiting counters.',
      'Resend, which delivers our email.',
      'Pushover, which sends the broker\'s phone a notification when a new lead arrives. The notification carries your name and email address.',
      'Make, which carries a Facebook or Instagram form to our CRM.',
      // WO-4.72. An item may be { text, link: { href, label } }: the text, then the link.
      { text: 'Anthropic, whose AI model writes Penny\'s replies from what you type to her. Its terms: ', link: { href: 'https://www.anthropic.com/legal/commercial-terms', label: 'Anthropic\'s commercial terms' } },
      'The social platforms we publish posts to, for the posts themselves.',
    ],
    after: [
      'We may also disclose information where the law requires it.',
    ],
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    body: [
      'Leads and contacts stay in our CRM. We do not delete them automatically. If you want yours removed, ask and we will remove it.',
    ],
  },
  {
    id: 'rights',
    title: 'Asking for a copy, or asking us to delete it',
    body: [
      `Write to ${PRIVACY_EMAIL} and tell us what you want. We will tell you what we hold about you, correct it, or delete it. You do not need to give a reason, and you do not need to be a customer.`,
      'If you subscribed to the newsletter, the unsubscribe link in any message lets you remove yourself from all of our mailing lists in one step, without writing to anyone. Your address stays on record, marked as unsubscribed; ask us to delete it and we will remove the record entirely.',
    ],
  },
];

export const CONTACT = {
  name: 'Penn Jets LLC',
  // No street address: meetings are at the client's FBO (WO-4.58).
  address: 'Clifton, New Jersey',
  email: PRIVACY_EMAIL,
  phone: '(201) 241-2749',
  phoneHref: 'tel:+12012412749',
};
