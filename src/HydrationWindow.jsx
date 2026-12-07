import { useEffect } from 'react';
import { endHydration } from './services/pageData';

// Ends the hydration window. A parent's effect runs after every child's, so
// by the time this fires each component has taken its recorded starting
// value; whatever mounts later starts from live data. WO-4.60.
export default function HydrationWindow({ children }) {
  useEffect(() => { endHydration(); }, []);
  return children;
}
