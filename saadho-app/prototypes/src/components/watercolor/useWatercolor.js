import { createContext, useContext } from 'react';
import { WASHES } from './paintings.js';

/*
  The page's watercolour (WatercolorEdge), set for everything in the page with
  <WatercolorContext.Provider value={pageWatercolor(…)}>. Two kinds, both off by default, so
  every design stands as it is (the program study sets them from ?wash= and ?mountains=):
    wash:      every change of colour on the page as a gentle wash: a section's surface coming in
               and going out (Section), and a band of colour in a section (useWash)
    mountains: the designs, each named by its section kind ('prose', 'list'), that paint their
               bolder mountains instead, a moment or two on the page (useMountains)
*/

export const WatercolorContext = createContext(null);

/**
 * The value for WatercolorContext: `wash` on or off, and `mountains` a Set of the places that
 * paint theirs. Null with both off. Make a new one when either changes: it keeps which wash each
 * part of the page has taken (useWash).
 */
export function pageWatercolor({ wash = false, mountains = null }) {
  if (!wash && !mountains?.size) return null;
  return { wash, mountains: mountains ?? new Set(), taken: new Map() };
}

/** Whether the design for `place` (its section kind) paints its mountains. */
export function useMountains(place) {
  return Boolean(useContext(WatercolorContext)?.mountains.has(place));
}

/**
 * The wash, { top, foot }, for a colour of the page (a key of WASHES: 'sand', 'night', 'gold',
 * 'clay') at the part `id` (its section's id), or null with the page's wash off or for a colour
 * without one (the paper). Where a colour comes more than once, each part in page order takes
 * the next of its washes, and keeps it.
 */
export function useWash(colour, id) {
  const page = useContext(WatercolorContext);
  const washes = WASHES[colour];
  if (!page?.wash || !washes) return null;
  const parts = page.taken.get(colour) ?? [];
  if (!parts.includes(id)) page.taken.set(colour, [...parts, id]);
  return washes[page.taken.get(colour).indexOf(id) % washes.length];
}
