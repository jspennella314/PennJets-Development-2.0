import { useEffect, useState } from 'react';
import { prerendered, record } from '../../../services/pageData';
import { inventoryApi } from '../../../services/inventoryApi';

// The CRM's LISTED aircraft: null until the fetch answers, [] on failure.
// `initialListings` is for tests; the pages pass nothing. Shared by
// Inventory and FeaturedListing, so both read the route the same way.
// WO-4.42, WO-4.52.
export function useListings(initialListings) {
  // On a hydrated page: the listings the prerender rendered, so the home
  // page's first render is the HTML already there. WO-4.60.
  const [listings, setListings] = useState(() => initialListings ?? prerendered('listings') ?? null);
  useEffect(() => { if (!initialListings) record('listings', listings); }, [initialListings, listings]);

  useEffect(() => {
    if (initialListings) return undefined;
    let cancelled = false;
    inventoryApi
      .getListings()
      .then((list) => { if (!cancelled) setListings(list); })
      .catch(() => { if (!cancelled) setListings([]); });
    return () => { cancelled = true; };
  }, [initialListings]);

  return listings;
}
