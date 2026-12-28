import { useCallback, useState } from 'react';

/**
 * A component whose code is fetched only once it may be wanted, and which is drawn the moment it is there.
 * Only its script waits: its CSS comes with the page's own, for Astro links whatever import() can reach in the page's head.
 * React's own lazy() in a <Suspense> can hold its first drawing back for 300ms: felt, where a press opens it.
 * load: () => import('./Part.jsx'), outside the component that uses it
 * Returns [Part, fetchPart]: Part is null until it is there; fetchPart() may be called as often as one likes.
 */
export function useFetched(load) {
  const [Part, setPart] = useState(null);
  const fetchPart = useCallback(() => {
    load().then((module) => setPart(() => module.default), () => {});
  }, [load]);
  return [Part, fetchPart];
}
