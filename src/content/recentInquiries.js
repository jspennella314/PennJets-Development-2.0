// Representative aircraft types Penn Jets has recently sourced, evaluated or
// been asked about. Typical seats and range only: no year, serial, hours,
// price or badge. Images: white-tail cutouts in /public/images/aircraft/
// (WebP, one per type). Moved from the home page's Off-Market section to
// /aircraft, "Recent Inquiries" (Joseph, 2026-10-21). WO-4.52.
//
// `inquiry: 'charter'` would send a card to the charter form instead of
// Consulting. No card uses it since the Premier 1A came off (WO-4.76 B,
// Joseph, 2026-12-18); the four left go to Consulting.
export const OFF_MARKET_TYPES = [
  { id: 'falcon-900',  model: 'Falcon 900',   category: 'Large cabin', seats: 12, rangeNm: 4000, image: '/images/aircraft/falcon-900.webp' },
  { id: 'hawker-800xp', model: 'Hawker 800XP', category: 'Midsize',    seats: 8,  rangeNm: 2500, image: '/images/aircraft/hawker-800xp.webp' },
  { id: 'hawker-400xp', model: 'Hawker 400XP', category: 'Light jet',  seats: 7,  rangeNm: 1500, image: '/images/aircraft/hawker-400xp.webp' },
  { id: 'citation-ii', model: 'Citation II',  category: 'Light jet',   seats: 7,  rangeNm: 1700, image: '/images/aircraft/citation-ii.webp' },
];

// The page's lead line. Copy for Joseph's approval at the WO-4.52 report.
export const LEAD_LINE =
  'Aircraft Penn Jets has recently sourced, evaluated or been asked about. These are not exclusive listings; availability and pricing are confirmed at inquiry.';

// Penn Jets Picks (Joseph, WO-4.80, 2026-12-18): his editorial picks of
// aircraft types. Not listings, not for sale, not charter availability. Each
// line is Joseph's, approved; do not reword. No picture (the lead's default:
// no one's photograph is taken). The models and figures are Joseph's
// (2026-12-27): the "plus" versions, shown as "up to". Source, read by the
// lead 2026-12-27: Textron 2020 Fact Book,
// https://www.textron.com/assets/FB/2020/aviation.html, "Std/Max Seating
// Capacity (including pilots)" and "Maximum Range (nm) (IFR w/NBAA reserves)":
// XLS+ 11/14 and 2,100; Sovereign+ 11/14 and 3,200; Latitude 11 and 2,700.
// Passengers are the standard cabin, less two pilots: 9 on all three (the
// maximum less two pilots would be 12 on the XLS+ and the Sovereign+).
export const PICKS_LEAD_LINE =
  'Aircraft types we recommend looking at. These are suggestions, not listings. Tell us the mission and we will say whether one fits.';
export const PICKS = [
  { id: 'citation-xls-plus', model: 'Citation XLS+', category: 'Midsize jet', maxPassengers: 9, rangeNm: 2100,
    line: 'A dependable midsize jet for regional trips with a small group. A good first step up from a light jet.' },
  { id: 'citation-sovereign-plus', model: 'Citation Sovereign+', category: 'Midsize jet', maxPassengers: 9, rangeNm: 3200,
    line: 'More cabin and more range than most midsize jets, and it handles shorter runways well for its size.' },
  { id: 'citation-latitude', model: 'Citation Latitude', category: 'Midsize jet', maxPassengers: 9, rangeNm: 2700,
    line: 'A flat floor and a stand-up cabin in a midsize jet. Comfortable on longer trips.' },
];

export const inquiryHref = (t) => (t.inquiry === 'charter'
  ? `/charter?model=${encodeURIComponent(t.model)}#quote`
  : `/consulting?model=${encodeURIComponent(t.model)}`);
