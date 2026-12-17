import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { blogApi } from "../../../services/blogApi";
import { sendConversion, SEND_TO_FORM, SEND_TO_CALL } from "../../../content/googleAds";
import useNarrowViewport from "../../../hooks/useNarrowViewport";
import { searchAirports, outsideLower48 } from "../../../services/airportSearch";
import foreignPlaces from "../../../data/airports/foreign-places.json";
import { loadAirports, loadAirportsWhenIdle, places } from "../../../services/airportData";
import {
  TIER_LABEL, MIN_PASSENGERS, MAX_PASSENGERS, QUICK_PICKS, emptyEnd, fieldText, shortRunway, shortRunwayText, buildMessage, buildTrip,
} from "./charterTrip";

// The new /charter, Version B: the booking bar. WO-4.70, launch 2026-12-16.
//
// Every visible line is Joseph's, from the launch section of WO-4.70
// (approved 2026-12-16), or a label the live page already had. Labels the
// new page needed that neither gives are the plainest noun, and are listed
// for Joseph in the WO-4.70 report. Do not add a line here without him.
//
// No price, range or hourly cost anywhere on this page (WO-4.70 item 8).

// 14 CFR 295.23 air charter broker disclosure. Wording approved by Joseph 2026-09-20.
const BROKER_DISCLOSURE =
  "Penn Jets LLC is an air charter broker, not a direct air carrier or direct foreign air carrier, and does not own, operate, or have operational control of any aircraft. All charter flights arranged by Penn Jets are operated by properly licensed direct air carriers or direct foreign air carriers, which have exclusive operational control of each flight.";

// Large jet is shown last but cannot be chosen (WO-4.70, 5:20 PM): no request
// carries it; the tier sent is light or midsize only. No description line.
const SELECTABLE_TIERS = ["light", "midsize"];
const TIERS = [
  { id: "light", label: TIER_LABEL.light, line: "Smaller cabin, shorter trips" },
  { id: "midsize", label: TIER_LABEL.midsize, line: "More room, more range" },
  { id: "large", label: "Large jet · Coming soon", line: null, disabled: true },
];

const HOW_IT_WORKS = [
  { lead: "Send your trip.", rest: "Where, when and how many." },
  { lead: "We source the options.", rest: "Quotes from FAA-certificated operators. The operator is named before you sign." },
  { lead: "You choose.", rest: "No obligation until you confirm." },
];

const MIN_PAX = MIN_PASSENGERS;
const MAX_PAX = MAX_PASSENGERS;

const Container = ({ children }) => (
  <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">{children}</div>
);

const inputClass =
  "mt-1 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900";
const labelClass = "block text-sm font-medium text-gray-700";

const todayIso = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

// The airport index: fetched once, on first focus of From/To or when the
// browser is idle, whichever is first. Null until then; the fields still
// take typing, and typed text is sent.
function useAirportIndex() {
  const [index, setIndex] = useState(null);
  const want = useRef(() => {});
  useEffect(() => {
    let live = true;
    const load = () => loadAirports().then((ix) => { if (live && ix) setIndex(ix); });
    want.current = load;
    const cancel = loadAirportsWhenIdle(typeof window === "undefined" ? undefined : window, load);
    return () => { live = false; cancel(); };
  }, []);
  return [index, () => want.current()];
}

// ---------- The airport field: an ARIA 1.2 combobox ----------

// The page's lines for a search outside the lower 48, and for one that
// matches nothing (WO-4.75; the words are Joseph's, used exactly).
// The international line is the page's existing one, also used below.
const INTERNATIONAL_LINE = "Have an international request? Reach out directly.";
const ALASKA_HAWAII_LINE = "Alaska or Hawaii? Reach out directly.";
const NO_AIRPORT_LINE = "No airport found. Try the airport name, its code or the nearest city. We'll still send what you typed.";
const OUTSIDE_LINE = { foreign: INTERNATIONAL_LINE, alaskaHawaii: ALASKA_HAWAII_LINE };

function AirportField({ label, value, onChange, index, tier, onWantData, quickPicks }) {
  const id = useId();
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const results = useMemo(
    () => (value.airport ? [] : searchAirports(index, value.text, { tier, places })),
    [index, value, tier]
  );
  const expanded = open && results.length > 0;
  // Outside the lower 48: the line, beneath any airports that match too.
  // Nothing matched: Joseph's words. Neither blocks sending what was typed.
  const outside = value.airport ? null : outsideLower48(foreignPlaces, value.text);
  const noMatch = !value.airport && !!index && !!value.text.trim() && !results.length && !outside;

  const choose = (a) => {
    onChange({ text: fieldText(a), airport: a });
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      if (!results.length) return;
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      if (!results.length) return;
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      if (expanded && active >= 0) {
        e.preventDefault();
        choose(results[active]);
      }
    } else if (e.key === "Escape") {
      if (expanded) {
        e.preventDefault();
        setOpen(false);
        setActive(-1);
      }
    }
  };

  return (
    <div className="relative">
      <label htmlFor={id} className={labelClass}>{label}</label>
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        required
        placeholder="Airport or city"
        value={value.text}
        onFocus={() => { onWantData(); setOpen(true); }}
        onBlur={() => { setOpen(false); setActive(-1); }}
        onChange={(e) => { onChange(emptyEnd(e.target.value)); setOpen(true); setActive(-1); }}
        onKeyDown={onKeyDown}
        className={inputClass}
      />
      {/* The list, and under it while it is open the outside-the-lower-48
          line (it would sit under the open list otherwise). WO-4.75. */}
      <div
        hidden={!expanded}
        className="absolute left-0 right-0 z-30 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white text-left text-gray-900 shadow-lg"
      >
      <ul
        id={listId}
        role="listbox"
        aria-label={label}
        hidden={!expanded}
        className="max-h-80 overflow-auto py-1"
      >
        {expanded && results.map((r, i) => (
          <li
            key={r.code}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            // mousedown, not click: the input's blur would close the list first.
            onMouseDown={(e) => { e.preventDefault(); choose(r); }}
            onMouseEnter={() => setActive(i)}
            className={`cursor-pointer px-3 py-2 ${i === active ? "bg-gray-100" : ""}`}
          >
            <span className="block text-sm">
              <span className="font-semibold">{r.code}</span> {r.name}
            </span>
            <span className="block text-xs text-gray-500">
              {[r.city, r.state].filter(Boolean).join(", ")}
              {r.place ? <>{" "}<span className="ml-1 rounded bg-gray-100 px-1.5 py-0.5 text-gray-700">{r.place}</span></> : null}
              {r.formerly ? <>{" "}<span className="ml-1 text-gray-500">formerly {r.formerly}</span></> : null}
            </span>
          </li>
        ))}
      </ul>
      {expanded && outside && (
        // mousedown kept off the input's blur, so the link's click lands.
        <p role="status" onMouseDown={(e) => e.preventDefault()} className="border-t border-gray-100 px-3 py-2 text-sm text-gray-700">
          <Link to="/contact" className="underline decoration-gray-400 hover:text-gray-900">{OUTSIDE_LINE[outside]}</Link>
        </p>
      )}
      </div>
      {!expanded && outside && (
        <p role="status" className="mt-1 text-sm text-gray-700">
          <Link to="/contact" className="underline decoration-gray-400 hover:text-gray-900">{OUTSIDE_LINE[outside]}</Link>
        </p>
      )}
      {noMatch && (
        <p role="status" className="mt-1 text-sm text-gray-600">{NO_AIRPORT_LINE}</p>
      )}
      {quickPicks && !value.text && (
        <div className="mt-2 flex gap-2">
          {QUICK_PICKS.map((a) => (
            <button
              key={a.code}
              type="button"
              aria-label={`${a.code} ${a.name}`}
              onClick={() => choose(a)}
              className="min-h-[36px] rounded-full border border-gray-300 px-3 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              {a.code}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- The booking bar ----------

function BookingBar() {
  const [searchParams] = useSearchParams();
  const prefilledModel = searchParams.get("model");
  const narrow = useNarrowViewport();
  const [index, wantData] = useAirportIndex();

  const [type, setType] = useState("round_trip");
  const [passengers, setPassengers] = useState(4);
  const [tier, setTier] = useState("midsize");
  const [from, setFrom] = useState(() => emptyEnd(searchParams.get("from") || ""));
  const [to, setTo] = useState(() => emptyEnd(searchParams.get("to") || ""));
  const [depart, setDepart] = useState("");
  const [ret, setRet] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState(prefilledModel ? `Aircraft of interest: ${prefilledModel}` : "");

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const sending = useRef(false);
  const [status, setStatus] = useState(null); // 'success' | 'error' | null
  const tripForm = useRef(null);
  const stepTwoHeading = useRef(null);

  const fromNotice = shortRunway(index, from, tier, places);
  const toNotice = shortRunway(index, to, tier, places);

  useEffect(() => {
    if (step === 2) stepTwoHeading.current?.focus();
  }, [step]);

  const swap = () => { setFrom(to); setTo(from); };

  // "Request a quote" only moves to step 2. It never fires the conversion.
  const toStepTwo = (e) => {
    e.preventDefault();
    if (tripForm.current && !tripForm.current.reportValidity()) return;
    setStatus(null);
    setStep(2);
  };

  const reset = () => {
    setType("round_trip"); setPassengers(4); setTier("midsize");
    setFrom(emptyEnd()); setTo(emptyEnd()); setDepart(""); setRet("");
    setName(""); setEmail(""); setPhone(""); setNotes("");
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending.current) return; // a double press sends once
    sending.current = true;
    setIsSubmitting(true);
    setStatus(null);
    const values = { from, to, depart, ret, type, passengers, tier: SELECTABLE_TIERS.includes(tier) ? tier : "midsize", notes, fromNotice, toNotice };
    try {
      await blogApi.submitLead({
        name, email, phone, service: "charter",
        message: buildMessage(values),
        trip: buildTrip(values),
      });
      // The Google Ads conversion: only here, once the webhook has accepted
      // the lead (submitLead throws on anything else). Never on "Request a
      // quote", Edit, the error path or mount. WO-4.56, WO-4.70 item 6.
      sendConversion(SEND_TO_FORM);
      setStatus("success");
      reset();
    } catch (err) {
      console.error("Charter quote submission failed:", err);
      setStatus("error");
    } finally {
      sending.current = false;
      setIsSubmitting(false);
    }
  };

  const endLabel = (end) => (end.airport ? end.airport.code : end.text.trim());

  return (
    <div className="mt-8 rounded-2xl bg-white p-4 text-gray-900 shadow-xl sm:p-6">
      {step === 1 ? (
        <form ref={tripForm} onSubmit={toStepTwo}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <fieldset className="flex rounded-full bg-gray-100 p-1">
              <legend className="sr-only">Trip</legend>
              {[["round_trip", "Round trip"], ["one_way", "One way"]].map(([v, l]) => (
                <label key={v} className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium focus-within:ring-2 focus-within:ring-gray-900 ${type === v ? "bg-white shadow-sm" : "text-gray-600"}`}>
                  <input type="radio" name="trip-type" value={v} checked={type === v} onChange={() => setType(v)} className="sr-only" />
                  {l}
                </label>
              ))}
            </fieldset>
            <div className="flex items-center gap-2" role="group" aria-labelledby="pax-label">
              <span id="pax-label" className="text-sm font-medium text-gray-700">Passengers</span>
              <button type="button" aria-label="Fewer passengers" disabled={passengers <= MIN_PAX} onClick={() => setPassengers((n) => Math.max(MIN_PAX, n - 1))} className="h-9 w-9 rounded-full border border-gray-300 text-lg leading-none disabled:opacity-40">−</button>
              <output aria-live="polite" className="w-6 text-center font-semibold">{passengers}</output>
              <button type="button" aria-label={passengers >= MAX_PAX ? `More passengers (${MAX_PAX} is the most)` : "More passengers"} disabled={passengers >= MAX_PAX} onClick={() => setPassengers((n) => Math.min(MAX_PAX, n + 1))} className="h-9 w-9 rounded-full border border-gray-300 text-lg leading-none disabled:opacity-40">+</button>
            </div>
          </div>

          {/* Under 640 px: Light and Midsize side by side, Large on its own slimmer row beneath; from 640 the row of three as before (WO-4.73). */}
          <fieldset className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            <legend className="sr-only">Aircraft</legend>
            {TIERS.map((t) => (
              <label key={t.id} className={`rounded-xl border ${t.disabled ? "col-span-2 px-3 py-2 sm:col-span-1 sm:p-3" : "p-3"} ${t.disabled ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-400" : `cursor-pointer focus-within:ring-2 focus-within:ring-gray-900 ${tier === t.id ? "border-gray-900 bg-gray-50" : "border-gray-300"}`}`}>
                <input type="radio" name="tier" value={t.id} checked={tier === t.id} disabled={t.disabled} aria-disabled={t.disabled ? "true" : undefined} onChange={() => { if (!t.disabled && SELECTABLE_TIERS.includes(t.id)) setTier(t.id); }} className="sr-only" />
                <span className="block text-sm font-semibold">{t.label}</span>
                {t.line && <span className="block text-xs text-gray-600">{t.line}</span>}
              </label>
            ))}
          </fieldset>

          <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto_1fr_10rem_10rem_auto] lg:items-start">
            <AirportField label="From" value={from} onChange={setFrom} index={index} tier={tier} onWantData={wantData} quickPicks={narrow} />
            <button
              type="button"
              onClick={swap}
              aria-label="Swap From and To"
              className="mx-auto -my-1 flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 lg:mt-7"
            >
              <span aria-hidden="true">⇅</span>
            </button>
            <AirportField label="To" value={to} onChange={setTo} index={index} tier={tier} onWantData={wantData} quickPicks={false} />
            {/* Stacked under 400 px, side by side from 400 (WO-4.73): iOS date fields need the room. */}
            <div className={type === "round_trip" ? "grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 lg:contents" : "lg:contents"}>
              <label className={`${labelClass} min-w-0`}>
                Depart
                <input required type="date" min={todayIso()} value={depart} data-empty={depart ? "false" : "true"} onChange={(e) => setDepart(e.target.value)} className={`${inputClass} pj-date`} />
              </label>
              {type === "round_trip" ? (
                <label className={`${labelClass} min-w-0`}>
                  Return
                  <input required type="date" min={depart || todayIso()} value={ret} data-empty={ret ? "false" : "true"} onChange={(e) => setRet(e.target.value)} className={`${inputClass} pj-date`} />
                </label>
              ) : <div className="hidden lg:block" aria-hidden="true" />}
            </div>
            <button
              type="submit"
              data-sticky-watch
              className="w-full rounded-xl bg-gray-900 px-5 py-3 text-base font-semibold text-white hover:bg-black focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 lg:mt-6 lg:w-auto"
            >
              Request a quote
            </button>
          </div>

          {[fromNotice, toNotice].filter(Boolean).map((n) => (
            <p key={n.airport.code} role="status" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
              {shortRunwayText(n)}
            </p>
          ))}

          {status === "success" && (
            <p className="mt-3 text-sm text-green-700" role="status">
              Thanks. Your request is in. We&apos;ll be in touch.
            </p>
          )}
        </form>
      ) : (
        <form onSubmit={handleSubmit}>
          <h2 ref={stepTwoHeading} tabIndex={-1} className="text-xl font-semibold tracking-tight focus:outline-none">
            Where should we send your options?
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-gray-600">
            <span>
              {endLabel(from)} <span aria-hidden="true">→</span><span className="sr-only">to</span> {endLabel(to)}
              {" · "}{depart}{type === "round_trip" && ret ? ` – ${ret}` : ""}
              {" · "}{passengers} {passengers === 1 ? "passenger" : "passengers"}
              {" · "}{TIER_LABEL[tier]}
            </span>
            <button type="button" onClick={() => setStep(1)} className="font-medium text-gray-900 underline">
              Edit
            </button>
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Name *
              <input required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} />
            </label>
            <label className={labelClass}>
              Email *
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputClass} />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Phone *
              <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={inputClass} />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Notes (pets, catering, ground, etc.)
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={inputClass} />
            </label>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-gray-500">
              By submitting you agree to be contacted about this request.{" "}
              <Link to="/privacy-policy" className="underline">Privacy Policy</Link>
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-gray-900 px-5 py-3 text-base font-semibold text-white enabled:hover:bg-black disabled:opacity-40"
            >
              {isSubmitting ? "Sending..." : "Send my request"}
            </button>
          </div>
          {status === "error" && (
            <p className="mt-3 text-sm text-red-700" role="alert">
              Sorry, that didn&apos;t go through. Please try again or call (201) 241‑2749.
            </p>
          )}
        </form>
      )}
    </div>
  );
}

// ---------- Page ----------

const Charter = () => (
  <main>
    {/* #quote is kept: the sticky bar, the home page and the aircraft
        listing link here. No photo (Joseph, 2026-12-15): the plain dark
        background from the site's tokens. */}
    <section id="quote" className="bg-gradient-to-br from-gray-950 via-gray-900 to-primary-900 pb-12 pt-28 text-white sm:pb-16 sm:pt-32">
      <Container>
        <div className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-wider text-white/70">
            {"Private jet charter · We'll get you there."}
          </p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">Where are you flying?</h1>
          <p className="mt-3 text-sm text-white/85 sm:text-base">
            Penn Jets arranges charter nationwide through a network of FAA-certificated operators.
          </p>
        </div>
        <BookingBar />
        <div className="mt-4 flex flex-col gap-2 text-sm text-white/80 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/contact" className="underline decoration-white/50 hover:text-white">
            {INTERNATIONAL_LINE}
          </Link>
          <a
            href="tel:+12012412749"
            onClick={() => sendConversion(SEND_TO_CALL)}
            className="inline-flex min-h-[44px] items-center font-medium text-white hover:underline"
          >
            Call (201) 241‑2749
          </a>
        </div>
      </Container>
    </section>

    <section className="py-14">
      <Container>
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <ol className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {HOW_IT_WORKS.map((s, i) => (
            <li key={s.lead} className="rounded-2xl border p-5 shadow-sm">
              <p className="text-sm text-gray-700">
                <span className="font-semibold text-gray-900">{i + 1}. {s.lead}</span> {s.rest}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-4xl text-xs text-gray-500">{BROKER_DISCLOSURE}</p>
      </Container>
    </section>
  </main>
);

export default Charter;
