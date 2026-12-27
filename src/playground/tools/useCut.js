import { useEffect, useState } from 'react';
import { ALL } from './look.js';

/** How often it is looked at after something has changed, and for how long (ms): what opens takes its time. */
const OFTEN = 60;
const LONG = 2600;
/** Round the thing, for its shadow and the keyboard's ring; round a small one, for its glow (px). */
const AIR = 10;
const GLOW = 34;
const SMALL = 200;

/** As it was when it last stood still, by what is said of it: its place is right before it is there again. */
const known = new Map();

/** What `shows` names in a frame (pieces.js), or nothing. */
export function thingsIn(win, { shows }, version) {
  const chosen = typeof shows === 'object' ? shows[version] : shows;
  return chosen ? [...win.document.querySelectorAll(chosen)] : [];
}

/** The room inside an element's padding, and of a page's container also what is over and under it: that is the page's. All of what can be
    seen or pressed itself. */
function contentOf(el, win) {
  const { left, right, top, bottom } = el.getBoundingClientRect();
  const css = win.getComputedStyle(el);
  if (el.matches('a, button') || css.backgroundColor !== 'rgba(0, 0, 0, 0)' || css.backgroundImage !== 'none') return { left, right, top, bottom };
  const [over, under] = el.matches('.container') ? [parseFloat(css.paddingTop), parseFloat(css.paddingBottom)] : [0, 0];
  return { left: left + parseFloat(css.paddingLeft), right: right - parseFloat(css.paddingRight), top: top + over, bottom: bottom - under };
}

/** Where it is now: [left, top, right, bottom], or null while there is nothing to be seen. */
function look(win, piece, version, isAll) {
  const { screen, tile } = piece;
  const doc = win.document;
  const own = isAll ? [] : thingsIn(win, piece, version);
  if (!own.length && screen && !isAll) return [0, tile?.from ?? 0, win.innerWidth, tile?.height ?? win.innerHeight];
  const all = own.length ? own.map((el) => el.getBoundingClientRect()) : [...doc.querySelectorAll(isAll ? '.stages' : '.stage__room > *, .alone__wrong')].map((el) => contentOf(el, win));
  const seen = all.filter(({ left, right, top, bottom }) => right > left && bottom > top);
  if (!seen.length) return null;
  // Of one among others only itself: its neighbours begin close by
  const left = Math.min(...seen.map((r) => r.left));
  const right = Math.max(...seen.map((r) => r.right));
  const air = own.length && piece.wide === 'page' ? 0 : right - left < SMALL ? GLOW : AIR;
  return [
    Math.max(0, left - air),
    Math.max(0, Math.min(...seen.map((r) => r.top)) - air),
    Math.min(win.innerWidth, right + air),
    Math.max(...seen.map((r) => r.bottom)) + air,
  ].map(Math.round);
}

/** Room for both; only for the second where it has gone elsewhere. */
const isApart = (a, b) => a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1];
const both = (a, b) => (a && !isApart(a, b) ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b);

/**
 * Where in its frame the thing itself is, { left, top, wide, tall }: what `shows` names (pieces.js), or all that is drawn. It is looked at
 * again once something was pressed in it, or it has gone to another state, and holds still; what it has once needed it keeps, so that
 * it isn't seen from nearer and farther as it opens and closes.
 * state: the one it is in, or is on its way to;  isGoing: it is on its way, or held there
 * Returns { cut, isKnown: it has been seen standing in that state }
 */
export function useCut({ frame, isReady, piece, version, state, on, width, isGoing }) {
  // Versions that differ only in how they move take the same room
  const place = [piece.name, piece.tile?.at ? '' : version, on, width].join();
  const id = `${place} ${state}`;
  const [seen, set] = useState({});
  useEffect(() => {
    if (!isReady) return undefined;
    const win = frame.current.contentWindow;
    let last = '';
    let until = 0;
    let timer = 0;
    const again = () => {
      const now = look(win, piece, version, state === ALL || on === ALL);
      // Not while it is on its way
      if (now && now.join() === last) {
        if (!isGoing && !known.has(id)) known.set(id, now);
        set((was) => {
          const isSame = was.place === place;
          const cut = both(isSame ? was.cut : known.get(id), now);
          return isSame && was.cut.join() === cut.join() ? was : { place, cut };
        });
      }
      last = now?.join() ?? '';
      if (performance.now() < until) return;
      clearInterval(timer);
      timer = 0;
    };
    const begin = () => {
      until = performance.now() + LONG;
      timer ||= setInterval(again, OFTEN);
    };
    begin();
    const acts = ['pointerup', 'keyup', 'transitionend', 'playground:again'];
    acts.forEach((act) => win.addEventListener(act, begin));
    return () => {
      clearInterval(timer);
      acts.forEach((act) => win.removeEventListener(act, begin));
    };
  }, [isReady, id, isGoing]); // eslint-disable-line react-hooks/exhaustive-deps
  const cut = (seen.place === place && seen.cut) || known.get(id) || seen.cut;
  return { cut: cut ? { left: cut[0], top: cut[1], wide: cut[2] - cut[0], tall: cut[3] - cut[1] } : null, isKnown: known.has(id) };
}
