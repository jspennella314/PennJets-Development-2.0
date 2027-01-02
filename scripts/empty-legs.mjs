// Writes dist/data/empty-legs.json from Aviapages (WO-4.87). Runs after
// postbuild and before prerender.
//
// AVIAPAGES_TOKEN is a GitHub Actions secret. It is not a VITE_ variable, so
// it cannot reach the browser bundle, and it is never logged. Without it the
// file is written empty and the page reads as it did before: that is also the
// off switch. Nothing here can fail the build; the site matters more than the
// feed.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { AIRPORTS, FEED_PATH, REUSE_MS, cleanLeg, currentLegs } from '../src/services/emptyLegsFeed.js';

const API = 'https://api.aviapages.com/v3/empty_legs/';
// 20 records a page. The free tier allows 300 requests a month in this group;
// two reads a day at three pages is at most about 186.
const MAX_PAGES = 3;
const LIVE = `https://www.pennjets.com${FEED_PATH}`;
const airportsKey = AIRPORTS.join(',');

export async function fetchLegs(token, fetchImpl = fetch) {
  const legs = new Map();
  let received = 0;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = new URL(API);
    url.searchParams.set('dep_airport_code_in', airportsKey);
    url.searchParams.set('has_arrival_airport', 'true');
    url.searchParams.set('ordering', 'dep_date_utc');
    if (page > 1) url.searchParams.set('page', String(page));
    const res = await fetchImpl(url, {
      headers: { Authorization: `Token ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`Aviapages answered HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data.results)) throw new Error('Aviapages answered without a results list');
    received += data.results.length;
    for (const raw of data.results) {
      const leg = cleanLeg(raw);
      if (leg) legs.set(leg.id, leg);
    }
    if (!data.next) break;
  }
  return { legs: [...legs.values()], received };
}

export async function buildFeed({ token, fetchImpl = fetch, now = Date.now(), log = console.log }) {
  const empty = { fetchedAt: new Date(now).toISOString(), airports: airportsKey, legs: [] };
  if (!token) {
    log('[empty-legs] no AVIAPAGES_TOKEN: written empty, the page shows no flights.');
    return empty;
  }
  let live = null;
  try {
    const res = await fetchImpl(LIVE, { signal: AbortSignal.timeout(10000), cache: 'no-store' });
    if (res.ok) live = await res.json();
  } catch { /* the first build, or the site is unreachable: ask Aviapages */ }
  if (live?.airports !== airportsKey || live?.source !== 'aviapages') live = null;

  if (live && now - Date.parse(live.fetchedAt) < REUSE_MS) {
    log(`[empty-legs] the live file is under ${REUSE_MS / 3600000} hours old: used again, ${currentLegs(live, now).length} flight(s).`);
    return { ...live, legs: currentLegs(live, now) };
  }
  try {
    const { legs, received } = await fetchLegs(token, fetchImpl);
    const feed = { ...empty, source: 'aviapages', legs };
    feed.legs = currentLegs(feed, now);
    const counts = Object.entries(feed.legs.reduce((n, l) => ({ ...n, [l.from.icao]: (n[l.from.icao] || 0) + 1 }), {}));
    log(`[empty-legs] Aviapages sent ${received} record(s), ${feed.legs.length} can be shown${counts.length ? ': ' + counts.map(([k, n]) => `${k} ${n}`).join(', ') : ''}.`);
    return feed;
  } catch (err) {
    const kept = currentLegs(live, now);
    log(`::warning::[empty-legs] ${err.message}. ${kept.length ? `Kept the last ${kept.length} flight(s).` : 'No flights shown.'}`);
    return kept.length ? { ...live, legs: kept } : empty;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = path.join(path.resolve('dist'), FEED_PATH);
  const feed = await buildFeed({ token: (process.env.AVIAPAGES_TOKEN || '').trim() });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(feed));
}
