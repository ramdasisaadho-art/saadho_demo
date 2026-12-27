import { useEffect, useState } from 'react';
import { ALL } from './look.js';

/** How often it is looked at after something has changed, and for how long (ms): what opens takes its time. */
const OFTEN = 60;
const LONG = 2600;
/** Round the thing, for its shadow and the keyboard's ring (px). */
const AIR = 10;

/** As it was when it was last seen, by what is said of it: its place is right before it is there again. */
const known = new Map();

/** The room inside an element's padding, for a container's margins are the page's; all of what can be seen or pressed itself. */
function contentOf(el, win) {
  const { left, right, top, bottom } = el.getBoundingClientRect();
  const css = win.getComputedStyle(el);
  if (el.matches('a, button') || css.backgroundColor !== 'rgba(0, 0, 0, 0)' || css.backgroundImage !== 'none') return { left, right, top, bottom };
  return { left: left + parseFloat(css.paddingLeft), right: right - parseFloat(css.paddingRight), top, bottom };
}

function look(win, { shows, version, screen, tile, isAll }) {
  const doc = win.document;
  const chosen = typeof shows === 'object' ? shows[version] : shows;
  const own = chosen && !isAll ? [...doc.querySelectorAll(chosen)] : [];
  if (!own.length && screen && !isAll) {
    const from = tile?.from ?? 0;
    return [0, from, win.innerWidth, (tile?.height ?? win.innerHeight) - from];
  }
  const all = own.length ? own.map((el) => el.getBoundingClientRect()) : [...doc.querySelectorAll(isAll ? '.stages' : '.stage__room > *, .alone__wrong')].map((el) => contentOf(el, win));
  const seen = all.filter(({ left, right, top, bottom }) => right > left && bottom > top);
  if (!seen.length) return null;
  // Of one among others only itself: its neighbours begin close by
  const air = own.length ? 0 : AIR;
  const left = Math.max(0, Math.min(...seen.map((r) => r.left)) - air);
  const top = Math.max(0, Math.min(...seen.map((r) => r.top)) - air);
  const right = Math.min(win.innerWidth, Math.max(...seen.map((r) => r.right)) + air);
  return [left, top, right - left, Math.max(...seen.map((r) => r.bottom)) + air - top].map(Math.round);
}

/**
 * Where in its frame the thing itself is, [left, top, width, height]: what `shows` names (pieces.js), or all that is drawn. It is looked at
 * again once something was pressed in it, or it has gone to another state, and holds still.
 */
export function useCut({ frame, isReady, piece, version, state, on, width }) {
  const id = [piece.name, version, state, on, width].join();
  const [cut, set] = useState(null);
  useEffect(() => {
    if (!isReady) return undefined;
    const win = frame.current.contentWindow;
    const what = { ...piece, version, isAll: state === ALL || on === ALL };
    let last = '';
    let until = 0;
    let timer = 0;
    let isOwn = true;
    const again = () => {
      const now = look(win, what);
      // Not while it is on its way
      if (now && now.join() === last) {
        set((was) => (was?.join() === last ? was : now));
        if (isOwn) known.set(id, now);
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
    const used = () => {
      isOwn = false;
      begin();
    };
    begin();
    const acts = ['pointerup', 'keyup', 'transitionend', 'playground:again'];
    acts.forEach((act) => win.addEventListener(act, act === 'transitionend' ? begin : used));
    return () => {
      clearInterval(timer);
      acts.forEach((act) => win.removeEventListener(act, act === 'transitionend' ? begin : used));
    };
  }, [isReady, id]); // eslint-disable-line react-hooks/exhaustive-deps
  return cut ?? known.get(id) ?? null;
}
