import React from 'react';
import { Link } from 'react-router-dom';
import Inventory from '../Home/Inventory';
import { OFF_MARKET_TYPES, LEAD_LINE, PICKS, PICKS_LEAD_LINE, inquiryHref } from '../../../content/recentInquiries';

// /aircraft: "Recent Inquiries" (Joseph, 2026-10-21). WO-4.52.
//
// Two blocks that never mix:
//   1. Inventory: the CRM's LISTED aircraft, under its own "Inventory"
//      heading, the same component and fetch as before. It renders nothing
//      while the inventory is empty, in flight, or failed.
//   2. The representative types that left the home page (four since
//      WO-4.76 B): the same WebP cutouts, no price, no badge, each card a
//      link to the Consulting form.
//
// The page is reached from the footer ("See recent inquiries"); the menu keeps no
// Aircraft item (Round 7 decision 2, WO-4.49). /aircraft/:id redirects to
// /consulting (Buy removed, WO-4.76 B).
// The filters and the price ceiling of "Aircraft for Sale" (WO-4.43) went
// with that page.

function InquiryCard({ t }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="relative aspect-[3/2] w-full bg-white">
        <img
          src={t.image}
          alt={`${t.model} silhouette`}
          loading="lazy"
          width={900}
          height={600}
          className="h-full w-full object-contain p-4"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
        <div
          className="absolute inset-0 items-center justify-center text-sm font-medium text-gray-400"
          style={{ display: 'none' }}
        >
          {t.model}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-semibold">{t.model}</h3>
        <ul className="mt-2 space-y-1 text-sm text-gray-600">
          <li>{t.category}</li>
          <li>Typically {t.seats} seats</li>
          <li>Typical range ~{t.rangeNm.toLocaleString('en-US')} nm</li>
        </ul>
        <Link
          to={inquiryHref(t)}
          className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
        >
          Tell us what you&apos;re looking for
        </Link>
      </div>
    </article>
  );
}

// A Pick: built like an inquiry card, without a picture, with Joseph's line.
function PickCard({ t }) {
  return (
    <article className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm">
      <h3 className="text-lg font-semibold">{t.model}</h3>
      <ul className="mt-2 space-y-1 text-sm text-gray-600">
        <li>{t.category}</li>
        <li>Up to {t.maxPassengers} passengers</li>
        <li>Range up to {t.rangeNm.toLocaleString('en-US')} nm</li>
      </ul>
      <p className="mt-3 flex-1 text-gray-800">{t.line}</p>
      <Link
        to={inquiryHref(t)}
        className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
      >
        Tell us what you&apos;re looking for
      </Link>
    </article>
  );
}

// Two groups under two headings (Joseph, WO-4.80): Recent Inquiries, its
// lead line unchanged and kept to its own section, then Penn Jets Picks with
// its own lead line, so "availability and pricing are confirmed at inquiry"
// never reads as applying to the Picks.
const AircraftListing = () => (
  <div className="bg-white pt-36 pb-16 sm:pt-40">
    <div className="mx-auto w-full max-w-6xl px-6">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Aircraft</h1>
      </header>
    </div>

    {/* Real listings first, under their own heading; nothing while empty. */}
    <Inventory />

    {/* Four cards since the Premier 1A came off (WO-4.76 B): one column on
        phones, two by two from 640 px, so no card sits alone on a row (four
        across wrapped the button text at 1280). Was three from 1024 px. */}
    <section aria-label="Recent inquiries" className="mt-8">
      <div className="mx-auto w-full max-w-6xl px-6">
        <h2 id="recent-inquiries" className="text-2xl font-semibold">Recent Inquiries</h2>
        <p className="mt-2 max-w-3xl text-gray-600">{LEAD_LINE}</p>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {OFF_MARKET_TYPES.map((t) => (
            <InquiryCard key={t.id} t={t} />
          ))}
        </div>
      </div>
    </section>

    {/* Three Picks: one column below 1024 px, one row of three from 1024. */}
    <section aria-labelledby="picks" className="mt-14">
      <div className="mx-auto w-full max-w-6xl px-6">
        <h2 id="picks" className="text-2xl font-semibold">Penn Jets Picks</h2>
        <p className="mt-2 max-w-3xl text-gray-600">{PICKS_LEAD_LINE}</p>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PICKS.map((t) => (
            <PickCard key={t.id} t={t} />
          ))}
        </div>
      </div>
    </section>
  </div>
);

export default AircraftListing;
