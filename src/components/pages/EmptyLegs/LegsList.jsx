// The flights on /empty-legs (WO-4.87), shown after the contact gate. Each
// one can be requested with a click: the request is a second lead with the
// contact details already given (held in memory by the page, never stored)
// and the flight in the message. No price, operator or tail number is shown:
// none is in the file.

import React, { useState } from 'react';
import { blogApi } from '../../../services/blogApi';
import { AREAS, areaOf, legDates } from '../../../services/emptyLegsFeed';
import { ERROR_LINE } from '../../../content/waitlists';
import { GATE_SERVICE, LEGS, legMessage } from '../../../content/emptyLegs';

function Place({ airport }) {
  return (
    <span className="min-w-0">
      <span className="block text-lg font-semibold text-gray-900">{airport.city || airport.name || airport.code}</span>
      <span className="block text-sm text-gray-600">{[airport.name, airport.code].filter(Boolean).join(', ')}</span>
    </span>
  );
}

function Leg({ leg, contact }) {
  const [state, setState] = useState('idle'); // idle | sending | sent | failed
  const request = async () => {
    if (state === 'sending' || state === 'sent') return;
    setState('sending');
    try {
      await blogApi.submitLead({ ...contact, service: GATE_SERVICE, message: legMessage(leg, legDates(leg)) });
      setState('sent');
    } catch (err) {
      console.error('Empty leg request failed:', err);
      setState('failed');
    }
  };
  const details = [leg.aircraft, leg.size, leg.seats && `Up to ${leg.seats} seats`].filter(Boolean);
  const route = `${leg.from.city || leg.from.code} to ${leg.to.city || leg.to.code}, ${legDates(leg)}`;
  return (
    <li className="flex flex-col rounded-2xl border bg-white p-5 shadow-sm" data-leg={leg.id}>
      <p className="text-sm font-medium text-gray-700">{legDates(leg)}</p>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-start gap-3">
        <Place airport={leg.from} />
        <span className="pt-0.5 text-gray-500"><span aria-hidden="true">→</span><span className="sr-only">to</span></span>
        <Place airport={leg.to} />
      </div>
      {details.length > 0 && <p className="mt-4 text-sm text-gray-700">{details.join(' · ')}</p>}
      <div className="mt-auto pt-5" aria-live="polite">
        {state === 'sent' ? (
          <p className="flex min-h-[44px] items-center text-sm font-medium text-gray-900">{LEGS.sent}</p>
        ) : (
          <button
            type="button"
            onClick={request}
            disabled={state === 'sending'}
            aria-label={`${LEGS.request}: ${route}`}
            className="min-h-[44px] w-full rounded-xl bg-gray-900 px-4 py-2.5 text-base font-semibold text-white enabled:hover:bg-black disabled:opacity-40"
          >
            {LEGS.request}
          </button>
        )}
        {state === 'failed' && <p className="mt-2 text-sm text-red-700" role="alert">{ERROR_LINE}</p>}
      </div>
    </li>
  );
}

export default function LegsList({ legs, area, onArea, contact }) {
  const shown = area ? legs.filter((l) => areaOf(l.from.icao)?.id === area) : legs;
  return (
    <section data-legs-list>
      <label className="mt-6 block text-sm font-medium text-gray-700">
        {LEGS.areaLabel}
        <select
          value={area}
          onChange={(e) => onArea(e.target.value)}
          className="mt-1 block min-h-[44px] w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 sm:w-auto sm:min-w-[18rem]"
        >
          <option value="">{LEGS.allAreas}</option>
          {AREAS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </label>
      {shown.length ? (
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((l) => <Leg key={l.id} leg={l} contact={contact} />)}
        </ul>
      ) : (
        <p className="mt-6 text-gray-900" role="status" data-no-legs>{LEGS.none}</p>
      )}
    </section>
  );
}
