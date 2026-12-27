import { useCallback, useState } from 'react';

// TODO(perf, mid): only the script waits. Astro links the CSS of whatever import() can reach in the head of the page, so the first drawing
// waits for it: FlowSheet 35 KB, SharePanel 9, UnfoldSheet 7, Found 7 (about 14 KB sent in all), none of it used as a page opens, and all four on
// programs too, by way of the talks' route (pages/[...slug].astro: do that first). For the talks' pages: import the sheet with `?url` and add
// its <link> here together with the script, drawing the part once both are there.
/**
 * A component whose code is fetched only once it may be wanted, and which is drawn the moment it is there.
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
