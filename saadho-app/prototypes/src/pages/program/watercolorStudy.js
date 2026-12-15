/* Prototype: the page's watercolour (components/watercolor/), turned on from the address. Two
   kinds, apart (pageWatercolor):
     ?wash=1         every change of colour on the page as a gentle wash
     ?mountains=…    the bolder mountains, in the designs it names: any of MOUNTAIN_PLACES,
                     comma separated (?mountains=prose), or 1 for all of them
   Absent, or 0, off: the page as it is. Deleted with the rest of the study once the client
   has chosen. */
import { pageWatercolor } from '../../components/watercolor/useWatercolor.js';

// The designs with mountains: the prose's clay band (ProseBand) and the list's night (ListWords)
export const MOUNTAIN_PLACES = ['prose', 'list'];

/** Whether ?wash= (URLSearchParams `params`) turns the washes on. */
export function washOf(params) {
  return params.get('wash') === '1';
}

/** The places ?mountains= turns on, as a Set (empty for none). */
export function mountainsOf(params) {
  const asked = params.get('mountains');
  if (!asked || asked === '0') return new Set();
  if (asked === '1') return new Set(MOUNTAIN_PLACES);
  return new Set(asked.split(',').filter((p) => MOUNTAIN_PLACES.includes(p)));
}

/** The value of ?mountains= that turns on `places` (a Set): '0' for none. */
export function mountainsParam(places) {
  const on = MOUNTAIN_PLACES.filter((p) => places.has(p));
  if (on.length === 0) return '0';
  return on.length === MOUNTAIN_PLACES.length ? '1' : on.join(',');
}

/** The page's watercolour as the address asks, for WatercolorContext. */
export function watercolorOf(params) {
  return pageWatercolor({ wash: washOf(params), mountains: mountainsOf(params) });
}
