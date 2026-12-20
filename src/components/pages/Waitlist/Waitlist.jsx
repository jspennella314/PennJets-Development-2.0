// /membership and /empty-legs: "Coming soon" holding pages, each with a short
// waitlist (WO-4.76 part C). Joseph's words only (content/waitlists.js); no
// price, no benefits, no legs, no dates. The waitlist posts to the existing
// lead webhook through blogApi.submitLead: the payload's shape is unchanged,
// `service` names the list, and `message` carries labelled lines. No
// conversion is sent for a sign-up.

import React, { useState } from 'react';
import { blogApi } from '../../../services/blogApi';
import AirportField from '../../common/AirportField/AirportField';
import { inputClass, labelClass } from '../../common/AirportField/airportFieldText';
import useAirportIndex from '../../../hooks/useAirportIndex';
import { emptyEnd } from '../Charter/charterTrip';
import {
  MEMBERSHIP, EMPTY_LEGS, FIELD_LABELS, SELECT_PROMPT, HOURS_OPTIONS, SIZE_OPTIONS,
  ROUTES_MAX, CONSENT_LINE, ERROR_LINE, membershipMessage, emptyLegsMessage,
} from '../../../content/waitlists';

// The home airport's search ranks by the size chosen: Turboprop ranks by the
// turboprop rule (the lead, WO-4.78), Light jet by the light rule, anything
// else (Midsize, Large, nothing chosen) by the midsize rule.
const tierFor = (size) => (size === 'Turboprop' ? 'turboprop' : size === 'Light jet' ? 'light' : 'midsize');

function WaitlistForm({ page, membership }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [homeAirport, setHomeAirport] = useState(emptyEnd());
  const [hours, setHours] = useState('');
  const [size, setSize] = useState('');
  const [routes, setRoutes] = useState('');
  // A bot trap, as the newsletter forms have: a field people never see. When
  // it is filled nothing is sent (and no new key goes in the payload).
  const [website, setWebsite] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [index, wantData] = useAirportIndex();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (website) return;
    setIsSubmitting(true);
    setStatus(null);
    const message = membership
      ? membershipMessage({ homeAirport, hours, size, routes })
      : emptyLegsMessage({ routes });
    try {
      await blogApi.submitLead({ name, email, phone, service: page.service, message });
      setStatus('success');
      setName(''); setEmail(''); setPhone(''); setHomeAirport(emptyEnd()); setHours(''); setSize(''); setRoutes('');
    } catch (err) {
      console.error('Waitlist sign-up failed:', err);
      setStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border bg-white p-6 shadow-sm" data-waitlist={page.service}>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        style={{ position: 'absolute', left: '-9999px' }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          {FIELD_LABELS.name}
          <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} />
        </label>
        <label className={labelClass}>
          {FIELD_LABELS.email}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputClass} />
        </label>
        <label className={`${labelClass} sm:col-span-2`}>
          {FIELD_LABELS.phone}
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={inputClass} />
        </label>
        {membership && (
          <>
            <div className="sm:col-span-2">
              <AirportField
                label={FIELD_LABELS.homeAirport}
                value={homeAirport}
                onChange={setHomeAirport}
                index={index}
                tier={tierFor(size)}
                onWantData={wantData}
                quickPicks={false}
              />
            </div>
            <label className={labelClass}>
              {FIELD_LABELS.hours}
              <select required value={hours} onChange={(e) => setHours(e.target.value)} className={inputClass}>
                <option value="">{SELECT_PROMPT}</option>
                {HOURS_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className={labelClass}>
              {FIELD_LABELS.size}
              <select required value={size} onChange={(e) => setSize(e.target.value)} className={inputClass}>
                <option value="">{SELECT_PROMPT}</option>
                {SIZE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          </>
        )}
        <label className={`${labelClass} sm:col-span-2`}>
          {membership ? FIELD_LABELS.routesOptional : FIELD_LABELS.routes}
          <textarea
            required={!membership}
            rows={3}
            maxLength={ROUTES_MAX}
            value={routes}
            onChange={(e) => setRoutes(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-500">{CONSENT_LINE}</p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-gray-900 px-5 py-3 text-base font-semibold text-white enabled:hover:bg-black disabled:opacity-40"
        >
          {page.button}
        </button>
      </div>
      {status === 'success' && <p className="mt-3 text-sm text-green-700" role="status">{page.thanks}</p>}
      {status === 'error' && <p className="mt-3 text-sm text-red-700" role="alert">{ERROR_LINE}</p>}
    </form>
  );
}

function WaitlistPage({ page, membership = false }) {
  return (
    <div className="bg-white pt-36 pb-16 sm:pt-40">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{page.label}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{page.headline}</h1>
        <p className="mt-3 text-gray-600">{page.line}</p>
        <WaitlistForm page={page} membership={membership} />
      </div>
    </div>
  );
}

export const Membership = () => <WaitlistPage page={MEMBERSHIP} membership />;
export const EmptyLegs = () => <WaitlistPage page={EMPTY_LEGS} />;
