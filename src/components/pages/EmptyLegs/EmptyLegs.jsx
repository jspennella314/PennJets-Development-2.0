// /empty-legs (WO-4.86): heading, subline, the List/Map dropdown, Joseph's
// disclosure line, one partner frame, and a plain link to /charter. It
// replaces the "Coming soon" waitlist page; Membership's page is untouched.
//
// The frame mounts in the browser only, after load, and never while the build
// prerenders the page (window.__pjPrerendering): the prerendered HTML holds the
// words and an empty box of the frame's height. Only the chosen view's frame
// is ever in the page; switching removes the other, so a visitor who never
// opens Map never loads it. Nothing else on the site loads the partner.

import React, { useEffect, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HEADING, SUBLINE, DISCLOSURE_LINE, VIEWS, FRAMES, CHARTER_LINK, viewFrom } from '../../../content/emptyLegs';

const canMountFrame = () => typeof window !== 'undefined' && !window.__pjPrerendering;

export default function EmptyLegs() {
  const location = useLocation();
  const navigate = useNavigate();
  const view = viewFrom(location.search);
  const frame = FRAMES[view];
  const headingId = useId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { if (canMountFrame()) setMounted(true); }, []);

  // ?view=map is its own address, so it can be linked and Back works.
  const choose = (next) => {
    const params = new URLSearchParams(location.search);
    if (next === 'map') params.set('view', 'map');
    else params.delete('view');
    const q = params.toString();
    navigate({ pathname: location.pathname, search: q ? `?${q}` : '' });
  };

  return (
    <div className="bg-white pt-36 pb-16 sm:pt-40">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <h1 id={headingId} className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">{HEADING}</h1>
        <p className="mt-3 max-w-3xl text-gray-700">{SUBLINE}</p>

        {/* A real select, named by the heading: keyboard and screen-reader
            usable, 44 px tall. */}
        <select
          aria-labelledby={headingId}
          value={view}
          onChange={(e) => choose(e.target.value)}
          data-empty-legs-view
          className="mt-6 min-h-[44px] rounded-xl border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900"
        >
          {VIEWS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
        </select>

        <p className="mt-4 max-w-4xl text-sm text-gray-600" data-disclosure>{DISCLOSURE_LINE}</p>

        <div className={`mt-4 w-full ${frame.heightClass}`} data-frame-box={view}>
          {mounted && (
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
      </div>
    </div>
  );
}
