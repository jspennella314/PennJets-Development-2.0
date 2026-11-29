import { useEffect, useState } from 'react';
import { prerendered, record } from '../services/pageData';

// useState for a value that changes between mount and the prerender's
// snapshot: a date read from the clock, a list a fetch brings, an observer's
// verdict. On a hydrated page it starts from the value the prerender
// recorded, so the first render is the HTML already there; everywhere else
// it starts from `initial`, as plain useState would. Whatever it holds is
// recorded under `key` for the prerender to carry. WO-4.60.
export default function usePrerenderedState(key, initial) {
  const [value, setValue] = useState(() => {
    const shipped = prerendered(key);
    if (shipped !== undefined) return shipped;
    return typeof initial === 'function' ? initial() : initial;
  });

  useEffect(() => { record(key, value); }, [key, value]);

  return [value, setValue];
}
