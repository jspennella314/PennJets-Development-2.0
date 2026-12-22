// The /charter airport field: an ARIA 1.2 combobox over the airport search
// (WO-4.69, WO-4.75). Moved out of Charter.jsx unchanged in WO-4.76 C, so the
// Membership waitlist's home airport is the same field, not a second search.
// Typed text is kept when nothing is picked.
// `canada` (WO-4.83, /charter only) adds the twelve Canadian airports; the
// Membership waitlist leaves it off, so its home airport stays US only.

import React, { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { searchAirports, outsideLower48 } from "../../../services/airportSearch";
import foreignPlaces from "../../../data/airports/foreign-places.json";
import { places } from "../../../services/airportData";
import { QUICK_PICKS, emptyEnd, fieldText } from "../../pages/Charter/charterTrip";
import { NO_AIRPORT_LINE, OUTSIDE_LINE, inputClass, labelClass } from "./airportFieldText";

export default function AirportField({ label, value, onChange, index, tier, onWantData, quickPicks, canada = false }) {
  const id = useId();
  const listId = `${id}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const results = useMemo(
    () => (value.airport ? [] : searchAirports(index, value.text, { tier, places, canada })),
    [index, value, tier, canada]
  );
  const expanded = open && results.length > 0;
  // Outside the lower 48: the line, beneath any airports that match too.
  // Nothing matched: Joseph's words. Neither blocks sending what was typed.
  const outside = value.airport ? null : outsideLower48(foreignPlaces, value.text, { canada });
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
      // On an open list with airports, Enter takes the highlighted one, or the
      // first when none is highlighted, as a click would (Joseph, WO-4.77), and
      // never submits the form on the same keypress. With no airports listed
      // (the empty-state message, or only an outside-the-lower-48 line) the
      // typed text stays and is sent. Tab or a click outside keeps the text.
      if (expanded) {
        e.preventDefault();
        choose(results[active >= 0 ? active : 0]);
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
              {[r.city, r.state, r.country].filter(Boolean).join(", ")}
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
