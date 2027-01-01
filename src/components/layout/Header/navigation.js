// The menu in groups (Joseph, WO-4.80, 2026-12-18). Home is back; Consulting
// and About are groups, and so is Programs while the waitlist links are on. A
// group's name only opens it; Consulting's page is its group's first row
// (Joseph: yes). Buy, Sell and Management are sections of the Consulting page,
// not pages. The number and the "Contact Us" button stay where they were.
// History: Round 7 (WO-4.49), Buy and Sell out (WO-4.76 B), Home and Contact
// out and Membership and Empty Legs in (WO-4.76 B and C).
//
// The waitlist switch (WO-4.82; WO-4.80's last section, Joseph agreed
// 2026-12-20): off, Membership and Empty Legs leave Programs, and a group of
// one is not a group, so PennShare is a plain top-level link. On, Programs
// (PennShare, Membership, Empty Legs) as first built.

import { SHOW_WAITLIST_LINKS, withWaitlistLinks } from '../../../content/waitlistLinks';

const GROUPS = [
  { name: 'Home', href: '/' },
  { name: 'Charter', href: '/charter' },
  { name: 'Programs', items: [
    { name: 'PennShare', href: '/pennshare' },
    { name: 'Membership', href: '/membership' },
    { name: 'Empty Legs', href: '/empty-legs' },
  ] },
  { name: 'Consulting', items: [
    { name: 'Consulting', href: '/consulting' },
    { name: 'Buy', href: '/consulting#buy' },
    { name: 'Sell', href: '/consulting#sell' },
    { name: 'Management', href: '/consulting#management' },
    { name: 'Aircraft', href: '/aircraft' },
  ] },
  { name: 'About', items: [
    { name: 'About', href: '/about' },
    { name: 'Market Notes', href: '/blog' },
    { name: 'Contact', href: '/contact' },
  ] },
];

export function navigationFor(show = SHOW_WAITLIST_LINKS) {
  return GROUPS.map((item) => {
    if (!item.items) return item;
    const items = withWaitlistLinks(item.items, show);
    return items.length === 1 ? items[0] : { ...item, items };
  });
}

export const NAVIGATION = navigationFor();
