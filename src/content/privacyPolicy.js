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
// WO-4.79, 2026-12-19: the Pushover item says what the phone notification
// carries (Joseph's wording, 2026-12-18). LAST_UPDATED takes the merge date
// the lead gives.
export const LAST_UPDATED = '19 December 2026';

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
// WO-4.76 C, 2026-12-18: the waitlists' sentence, Joseph's, used exactly.
export const WAITLIST_SENTENCE =
  'A waitlist sign-up holds what you entered: your name, your email, your phone number if you gave one, and the routes you fly. A Membership sign-up also holds your home airport, the hours you fly in a year and the aircraft size you chose.';
// WO-4.86 (2027-01-01): the Empty Legs page's form. T4's drafts from the
// order, with Joseph for his yes; only the form is described while the
// booking frames are switched off (no sentence may say a frame loads).
export const EMPTY_LEGS_FORM_SENTENCE =
  'The Empty Legs page asks for your name, email and phone, so that we can follow up with you about empty leg flights. Sending it creates a lead in our CRM like the other forms.';
export const EMPTY_LEGS_NOTHING_KEPT_SENTENCE =
  'The Empty Legs page\'s form remembers nothing in your browser: reload the page and it asks again.';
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
      WAITLIST_SENTENCE,
      EMPTY_LEGS_FORM_SENTENCE,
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
      EMPTY_LEGS_NOTHING_KEPT_SENTENCE,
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
      // WO-4.79: what the notification carries, Joseph's wording of 2026-12-18,
      // both sentences replaced. It ships with the CRM's WO-3.95 (the text alert).
      'Pushover, which sends the broker\'s phone a notification when a new lead arrives or when a lead replies by text. The notification carries your name and a short summary of your request, such as the route and date of a charter trip.',
      'Make, which carries a Facebook or Instagram form to our CRM.',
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
