// The airport index: fetched once, on first focus of an airport field or when
// the browser is idle, whichever is first. Null until then; the fields still
// take typing, and typed text is sent. Moved out of Charter.jsx in WO-4.76 C.

import { useEffect, useRef, useState } from "react";
import { loadAirports, loadAirportsWhenIdle } from "../services/airportData";

export default function useAirportIndex() {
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
