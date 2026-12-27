import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { afterTransitions, ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How much of the film is seen at home, where that is not all of it: a row shows a square of it. Told in the film's own measure. */
function cutAt(holder, by) {
  const { clipPath } = getComputedStyle(holder);
  return clipPath === 'none' ? '' : clipPath.replace(/([\d.]+)px/g, (_, px) => `${px / by}px`);
}
const WHOLE = 'inset(0px 0px 0px 0px round 0px)';

const GOES = 'var(--dur-bloom) var(--ease-unfold)';
const COMES_BACK = 'calc(0.85 * var(--dur-bloom)) var(--ease-fold)';
/** Its own movement. The evening's colours go over on it too, for many seconds: nobody waits for those. */
const itself = (el) => (motion) => motion.effect.target === el && !motion.effect.pseudoElement && !motion.transitionProperty.startsWith('--');

/* TODO(code, mid): the site has this now: components/talks/read/sheet/useEvening.js with components/talks/theater/inTopLayer.js. putAway() and the watching of sizes are copies of what is there, to and from the top layer too.
   The three pieces that use this (theater-ways, theater-linked, theater-found) try only how a video goes over: let them take the site's, and keep here what a way tries (about 170 lines go). */
/**
 * A card's film goes over into the theater, and comes back. It is not moved in the document: a player in a frame would begin anew. It is
 * shown in the browser's top layer (popover) from where it stands, over the theater's sheet, which is shown there just before it; so
 * nothing a card stands in cuts it off or lies over it. From there a transform takes it to its place on the sheet. Tried with YouTube's
 * own player in Chrome and in Safari's engine: the film goes on, there and back.
 *
 * holder:  ref to what the film stands in on the card, whose first child it is; it keeps its room meanwhile. It may cut the film (clip-path)
 * sheet, place: refs to the theater, and to the film's place on it
 * Returns { is: 'home' | 'laid' | 'there' | 'leaving', open(wide), leave() }. A press half way turns it round. wide: so many px the film is laid
 * out meanwhile, where it is small at home: a player that was made small and then enlarged would be a blurred one.
 * Reduced motion: the film doesn't travel. It is there once the sheet is, by its light.
 */
export function useLift({ holder, sheet, place, onHome }) {
  const [is, set] = useState('home');
  const now = useRef('home');
  const held = useRef(null);
  const aimed = useRef('');
  const told = useRef(null);
  useEffect(() => {
    told.current = onHome;
  });
  const become = useCallback((next) => {
    now.current = next;
    flushSync(() => set(next));
  }, []);

  /** Where a box lies, as the transform that takes the film there. */
  const to = (el) => {
    const { left, top, width } = el.getBoundingClientRect();
    return { transform: `translate(${left}px, ${top}px) scale(${width / holder.current.firstElementChild.offsetWidth})`, by: width / holder.current.firstElementChild.offsetWidth, width };
  };
  const aim = useCallback(() => {
    const film = holder.current.firstElementChild;
    const { transform, by, width } = to(place.current);
    aimed.current = transform;
    // From edge to edge it has no corners
    const corner = width < window.innerWidth - 1 ? parseFloat(getComputedStyle(sheet.current).getPropertyValue('--corner')) : 0;
    // What is cut has its corners by that
    const isCut = Boolean(film.style.clipPath);
    Object.assign(film.style, { transform, borderRadius: isCut ? '' : `${corner / by}px`, ...(isCut && { clipPath: WHOLE.replace('0px)', `${corner / by}px)`) }) });
  }, [holder, sheet, place]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback((wide) => {
    if (now.current === 'laid' || now.current === 'there') return;
    const film = holder.current.firstElementChild;
    const isStill = prefersReducedMotion();
    if (now.current === 'home') {
      become('laid');
      const own = film.getBoundingClientRect();
      const w = wide ?? film.offsetWidth;
      const h = (w * own.height) / own.width;
      holder.current.style.aspectRatio = own.width / own.height;
      const { left, top, width } = holder.current.getBoundingClientRect();
      const by = width / w;
      const transform = `translate(${left}px, ${top}px) scale(${by})`;
      const corner = getComputedStyle(holder.current).borderRadius;
      sheet.current.showPopover();
      Object.assign(film.style, { width: `${w}px`, height: `${h}px`, transform, borderRadius: `${parseFloat(corner) / Math.min(1, by)}px`, clipPath: cutAt(holder.current, by) });
      film.setAttribute('popover', 'manual');
      film.dataset.lifted = '';
      film.showPopover();
      held.current = putAway([sheet.current, film]);
      [film, sheet.current].forEach((el) => el.getBoundingClientRect()); // they set out from there
    }
    become('there');
    film.style.transition = isStill ? 'none' : `transform ${GOES}, clip-path ${GOES}, border-radius ${GOES}`;
    aim();
    if (isStill) film.animate({ opacity: [0, 0, 1] }, { duration: 2 * ms('--dur-slow'), easing: token('--ease-tone') });
  }, [holder, sheet, become, aim]);

  const leave = useCallback(async () => {
    if (now.current !== 'there') return;
    become('leaving');
    const film = holder.current.firstElementChild;
    const isStill = prefersReducedMotion();
    const home = () => {
      const { transform, by } = to(holder.current);
      Object.assign(film.style, { transform, clipPath: cutAt(holder.current, by), borderRadius: getComputedStyle(holder.current).borderRadius });
    };
    if (isStill) await film.animate({ opacity: [1, 0] }, { duration: ms('--dur-quick') }).finished;
    else film.style.transition = `transform ${COMES_BACK}, clip-path ${COMES_BACK}, border-radius ${COMES_BACK}`;
    home();
    if (isStill) film.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    await Promise.all([afterTransitions(film, itself(film)), afterTransitions(sheet.current, itself(sheet.current))]);
    if (now.current !== 'leaving') return;
    putDown(film, holder.current);
    sheet.current.hidePopover();
    held.current();
    become('home');
    told.current?.();
  }, [holder, sheet, become]); // eslint-disable-line react-hooks/exhaustive-deps

  // The window is given another size: the film goes along at once
  useEffect(() => {
    if (is !== 'there') return undefined;
    const film = holder.current.firstElementChild;
    const watch = new ResizeObserver(() => {
      if (to(place.current).transform === aimed.current) return;
      if (!film.getAnimations().length) film.style.transition = 'none';
      aim();
    });
    [sheet.current, place.current].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [is, holder, sheet, place, aim]); // eslint-disable-line react-hooks/exhaustive-deps

  // The card is taken away meanwhile
  useEffect(() => {
    const box = holder.current;
    return () => {
      if (now.current === 'home') return;
      now.current = 'home';
      putDown(box.firstElementChild, box);
      held.current?.();
    };
  }, [holder]);

  return { is, open, leave };
}

function putDown(film, holder) {
  if (film.matches(':popover-open')) film.hidePopover();
  film.removeAttribute('popover');
  delete film.dataset.lifted;
  Object.assign(film.style, { width: '', height: '', transform: '', transition: '', borderRadius: '', clipPath: '' });
  holder.style.aspectRatio = '';
}

/** Holds the page still, and puts all of it but these out of reach; returns how to give it back. */
function putAway(apart) {
  const root = document.documentElement;
  const wide = root.clientWidth;
  root.style.overflow = 'hidden';
  const bar = root.clientWidth - wide;
  if (bar) document.body.style.paddingRight = `${bar}px`;
  const off = [];
  const goThrough = (el) => {
    for (const child of el.children) {
      if (apart.includes(child) || child.inert || /^(SCRIPT|STYLE|TEMPLATE)$/.test(child.tagName)) continue;
      if (apart.some((one) => child.contains(one))) goThrough(child);
      else {
        child.inert = true;
        off.push(child);
      }
    }
  };
  goThrough(document.body);
  return () => {
    off.forEach((el) => (el.inert = false));
    root.style.overflow = '';
    document.body.style.paddingRight = '';
  };
}
