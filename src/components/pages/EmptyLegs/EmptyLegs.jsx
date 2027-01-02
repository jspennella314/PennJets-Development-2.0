// /empty-legs (WO-4.86): the Empty Legs page. It replaces the "Coming soon"
// waitlist page; Membership's page is untouched.
//
// Before the contact gate is passed (Joseph, 2027-01-01, sixth message): the
// heading, the subline, the disclosure line and a short form (Name, Email,
// Phone). No dropdown, no frame and no request to the partner until PennForce
// has answered success. After: the dropdown, one frame (List, or Map when the
// address says ?view=map), and a plain link to /charter, the disclosure line
// still above. While SHOW_FRAMES is off (Joseph: ship before the partner
// activates), "Coming soon." stands where the dropdown and frame would be.
//
// Since WO-4.87, with the frames off, the site's own feed comes first: when
// this build has flights, they are listed after the gate (LegsList.jsx) and
// the disclosure line is the one written for them. With none, the page is
// exactly as it was.
//
// The unlock lives in this component's state only: no cookie, no local or
// session storage. Switching List and Map does not ask again; a reload does.
// Nothing typed here goes to the partner or into the frame's address. The
// prerendered page holds the words and the form, never a frame (the gate
// cannot be passed while the build renders, and the frame also checks
// window.__pjPrerendering).

import React, { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { blogApi } from '../../../services/blogApi';
import { checkPhone, suggestEmail, emailSuggestionLine } from '../../../services/contactChecks';
import { inputClass, labelClass } from '../../common/AirportField/airportFieldText';
import { areaFrom, currentLegs, loadFeed } from '../../../services/emptyLegsFeed';
import { prerendered, record } from '../../../services/pageData';
import LegsList from './LegsList';
import { ERROR_LINE } from '../../../content/waitlists';
import {
  HEADING, SUBLINE, DISCLOSURE_LINE, VIEWS, FRAMES, CHARTER_LINK, viewFrom,
  GATE_LABELS, GATE_CONSENT, GATE_SUBMIT_PLACEHOLDER, GATE_SERVICE, gateMessage,
  SHOW_FRAMES, COMING_SOON, LEGS_DISCLOSURE_LINE,
} from '../../../content/emptyLegs';

const canMountFrame = () => typeof window !== 'undefined' && !window.__pjPrerendering;

function Gate({ view, onPassed }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  // The bot trap, as the other forms have it: filled, nothing is sent and
  // nothing opens.
  const [website, setWebsite] = useState('');
  const [phoneError, setPhoneError] = useState(null);
  const [emailLeft, setEmailLeft] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const phoneInput = useRef(null);
  const emailSuggestion = emailLeft ? suggestEmail(email) : null;

  const submit = async (e) => {
    e.preventDefault();
    if (website || sending) return;
    // WO-4.84's checks, reused: a phone without its country code does not send.
    const phoneCheck = checkPhone(phone);
    if (!phoneCheck.ok) {
      setPhoneError(phoneCheck.message);
      setEmailLeft(true);
      phoneInput.current?.focus();
      return;
    }
    setSending(true);
    setFailed(false);
    try {
      await blogApi.submitLead({ name, email, phone, service: GATE_SERVICE, message: gateMessage(view) });
      onPassed({ name, email, phone });
    } catch (err) {
      console.error('Empty legs contact form failed:', err);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-6 max-w-2xl rounded-2xl border bg-white p-6 shadow-sm" data-empty-legs-gate>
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
          {GATE_LABELS.name}
          <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} />
        </label>
        <div>
          <label className={labelClass}>
            {GATE_LABELS.email}
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setEmailLeft(true)} autoComplete="email" className={inputClass} />
          </label>
          <p aria-live="polite" className="mt-1 text-sm">
            {emailSuggestion && (
              <button type="button" data-email-suggestion onClick={() => setEmail(emailSuggestion)} className="text-left text-gray-700 underline decoration-gray-400 hover:text-gray-900">
                {emailSuggestionLine(emailSuggestion)}
              </button>
            )}
          </p>
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>
            {GATE_LABELS.phone}
            <input
              ref={phoneInput}
              required
              type="tel"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); if (phoneError && checkPhone(e.target.value).ok) setPhoneError(null); }}
              autoComplete="tel"
              aria-invalid={phoneError ? 'true' : undefined}
              aria-describedby={phoneError ? 'gate-phone-error' : undefined}
              className={inputClass}
            />
          </label>
          {phoneError && <p id="gate-phone-error" role="alert" className="mt-1 text-sm font-medium text-red-700">{phoneError}</p>}
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-500">{GATE_CONSENT}</p>
        <button
          type="submit"
          disabled={sending}
          className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl bg-gray-900 px-5 py-3 text-base font-semibold text-white enabled:hover:bg-black disabled:opacity-40"
        >
          {GATE_SUBMIT_PLACEHOLDER}
        </button>
      </div>
      {failed && <p className="mt-3 text-sm text-red-700" role="alert">{ERROR_LINE}</p>}
    </form>
  );
}

export default function EmptyLegs() {
  const location = useLocation();
  const navigate = useNavigate();
  const view = viewFrom(location.search);
  const frame = FRAMES[view];
  const headingId = useId();
  const [contact, setContact] = useState(null); // memory only: a reload asks again
  const unlocked = contact !== null;
  // null until the feed is read. The static page records only whether it had
  // flights, so its disclosure line is right before any script runs.
  const [legs, setLegs] = useState(null);
  const hadLegs = useRef(prerendered('emptyLegs') === true).current;
  const hasLegs = !SHOW_FRAMES && (legs ? legs.length > 0 : hadLegs);
  useEffect(() => {
    if (SHOW_FRAMES) return undefined;
    let live = true;
    loadFeed().then((feed) => { if (live) setLegs(currentLegs(feed)); });
    return () => { live = false; };
  }, []);
  useEffect(() => { record('emptyLegs', hasLegs); }, [hasLegs]);
  const [canFrame, setCanFrame] = useState(false);
  useEffect(() => { if (canMountFrame()) setCanFrame(true); }, []);

  // ?view=map is its own address, so it can be linked and Back works.
  const choose = (next) => {
    const params = new URLSearchParams(location.search);
    if (next === 'map') params.set('view', 'map');
    else params.delete('view');
    const q = params.toString();
    navigate({ pathname: location.pathname, search: q ? `?${q}` : '' });
  };

  // ?area=florida, the same way; the utm values stay in the address.
  const chooseArea = (next) => {
    const params = new URLSearchParams(location.search);
    if (next) params.set('area', next);
    else params.delete('area');
    const q = params.toString();
    navigate({ pathname: location.pathname, search: q ? `?${q}` : '' }, { replace: true });
  };

  return (
    <div className="bg-white pt-36 pb-16 sm:pt-40">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <h1 id={headingId} className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">{HEADING}</h1>
        <p className="mt-3 max-w-3xl text-gray-700">{SUBLINE}</p>
        <p className="mt-4 max-w-4xl text-sm text-gray-600" data-disclosure>{hasLegs ? LEGS_DISCLOSURE_LINE : DISCLOSURE_LINE}</p>

        {!unlocked ? (
          <Gate view={view} onPassed={setContact} />
        ) : !SHOW_FRAMES ? (
          // The frames are switched off (content/emptyLegs.js): Joseph's two
          // words where the dropdown and frame would be, and the /charter
          // link. Nothing of the partner's is in the page or requested.
          <>
            {legs?.length ? (
              <LegsList legs={legs} area={areaFrom(location.search)} onArea={chooseArea} contact={contact} />
            ) : (
              <p className="mt-6 text-lg font-medium text-gray-900" role="status" data-coming-soon>{COMING_SOON}</p>
            )}
            <p className="mt-6">
              <Link to={CHARTER_LINK.to} className="font-medium text-gray-900 underline decoration-gray-400 hover:decoration-gray-900">
                {CHARTER_LINK.label}
              </Link>
            </p>
          </>
        ) : (
          <>
            {/* A real select, named by the heading: keyboard and screen-reader usable, 44 px tall. */}
            <select
              aria-labelledby={headingId}
              value={view}
              onChange={(e) => choose(e.target.value)}
              data-empty-legs-view
              className="mt-6 min-h-[44px] rounded-xl border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900"
            >
              {VIEWS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>

            <div className={`mt-4 w-full ${frame.heightClass}`} data-frame-box={view}>
              {canFrame && (
                <iframe
                  key={view}
                  src={frame.src}
                  width="100%"
                  height="100%"
                  loading="lazy"
                  style={{ border: 0, maxWidth: '100%' }}
                  allow="clipboard-write"
                  title={frame.title}
                />
              )}
            </div>

            <p className="mt-6">
              <Link to={CHARTER_LINK.to} className="font-medium text-gray-900 underline decoration-gray-400 hover:decoration-gray-900">
                {CHARTER_LINK.label}
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
