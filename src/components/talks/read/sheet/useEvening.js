import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { afterTransitions, ms, prefersReducedMotion } from '#lib/motion.js';
import { takeFromTheater } from './fromTheater.js';

/** A keyboard on the screen takes at least this much of it. */
const KEYBOARD = 120;

/**
 * Evening over the page: a sheet of night with the talk's film lifted onto it, and the page back again. The film stays
 * where it is in the page's elements, and as large as it was laid out: it is moved and drawn smaller by a transform
 * alone, so its player is never loaded nor laid out again. Where it stays under the header (useStayingFilm.js) it is drawn
 * smaller already, by its `scale`: this movement is within that. While it is over the page it has `data-lifted`.
 * Everything is a transition between two states, so a press halfway turns it from where it is. How long each takes is the
 * stylesheet's (reading-sheet.css).
 *
 * sheet: the night;  place: the empty room for the film on it;  film: the film on the page. All refs
 * lifts: how the film is taken up and moved, where its page isn't a talk's own (onThePage, below; another's: ../../theater/inTopLayer.js)
 * Returns { is: 'day' | 'evening' | 'leaving', fall(), leave() }. Meanwhile the page is held where it is and all of it but the
 * night and the film is out of reach.
 * Reduced motion: the film doesn't travel. It goes under the night, and its light comes up in its place.
 */
export function useEvening({ sheet, place, film, lifts = onThePage }) {
  const [is, set] = useState('day');
  const now = useRef('day');
  const held = useRef(null);
  const aim = useRef('');

  /** Drawn at once, and with it all that was waiting to be drawn, which may take the sheet away. Returns whether it is still there. */
  const become = useCallback((next) => {
    now.current = next;
    flushSync(() => set(next));
    return Boolean(sheet.current);
  }, [sheet]);

  /** Where the film goes. */
  const measured = useCallback(() => lifts.to(film.current, place.current.getBoundingClientRect()), [place, film, lifts]);

  const lift = useCallback(() => {
    lifts.up(film.current);
    film.current.getBoundingClientRect(); // it sets out from there
  }, [film, lifts]);

  const putDown = useCallback(() => {
    aim.current = '';
    lifts.down(film.current);
  }, [film, lifts]);

  const fall = useCallback(() => {
    // One that has gone since it was asked for would hold the page, with nobody there to let it go
    if (now.current === 'evening' || !sheet.current) return;
    const isNew = now.current === 'day';
    const box = film.current;
    held.current = holdPage([sheet.current, box]);
    if (!become('evening')) return;
    if (prefersReducedMotion()) {
      afterTransitions(sheet.current, itself(sheet.current)).then(() => {
        if (now.current !== 'evening') return;
        lift();
        aim.current = measured();
        Object.assign(box.style, { clipPath: 'none', transform: aim.current });
        // TODO(motion, low): improvement: `easing: 'ease'` here, and in leave() below, and in useFilmPlaces.js is the browser's own curve; all other light goes by --ease-tone: token('--ease-tone').
        box.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: 'ease' });
      });
      return;
    }
    if (isNew) lift();
    aim.current = measured();
    Object.assign(box.style, {
      transition: 'transform var(--dur-bloom) var(--ease-unfold), clip-path var(--dur-bloom) var(--ease-unfold)',
      transform: aim.current,
      clipPath: 'inset(0px 0 0)',
    });
  }, [sheet, film, become, lift, measured]);

  const leave = useCallback(() => {
    if (now.current !== 'evening') return;
    const box = film.current;
    held.current.reach();
    if (!become('leaving')) return;
    let gone;
    if (prefersReducedMotion()) {
      gone = box.style.transform ? box.animate({ opacity: [1, 0] }, { duration: ms('--dur-quick'), easing: 'ease' }).finished.then(putDown) : null;
    } else {
      Object.assign(box.style, {
        transition: 'transform calc(var(--dur-bloom) * 0.85) var(--ease-fold), clip-path calc(var(--dur-bloom) * 0.85) var(--ease-fold)',
        ...lifts.home(box),
      });
      gone = afterTransitions(box, itself(box));
    }
    Promise.all([gone, afterTransitions(sheet.current, itself(sheet.current))]).then(() => {
      if (now.current !== 'leaving') return;
      held.current.scroll();
      putDown();
      become('day');
    });
  }, [sheet, film, lifts, become, putDown]);

  // The window is given another size, a phone is turned, its keyboard comes, the page was still on its way as it was
  // held: the film goes along at once
  useLayoutEffect(() => {
    if (is !== 'evening') return;
    const again = () => {
      const to = measured();
      if (!aim.current || to === aim.current) return;
      aim.current = to;
      if (!film.current.getAnimations().length) film.current.style.transition = 'none';
      film.current.style.transform = to;
    };
    const seen = new ResizeObserver(again);
    [sheet.current, place.current, film.current].forEach((el) => seen.observe(el));
    window.addEventListener('scroll', again, { passive: true });
    const box = film.current;
    box.addEventListener('filmrests', again);
    const room = window.visualViewport;
    const keyboard = () => {
      const has = room.scale < 1.01 && window.innerHeight - room.height > KEYBOARD;
      sheet.current.toggleAttribute('data-keys', has);
      sheet.current.style.setProperty('--seen-top', has ? `${room.offsetTop}px` : null);
      sheet.current.style.setProperty('--seen-h', has ? `${room.height}px` : null);
      again();
    };
    room?.addEventListener('resize', keyboard);
    room?.addEventListener('scroll', keyboard);
    return () => {
      seen.disconnect();
      window.removeEventListener('scroll', again);
      box.removeEventListener('filmrests', again);
      room?.removeEventListener('resize', keyboard);
      room?.removeEventListener('scroll', keyboard);
    };
  }, [is, sheet, place, film, measured]);

  // Another design is chosen, or the page is left, in the evening
  useEffect(() => {
    const box = film.current;
    return () => {
      if (now.current !== 'day') {
        held.current.reach();
        held.current.scroll();
      }
      now.current = 'day';
      lifts.down(box);
    };
  }, [film, lifts]);

  return { is, fall, leave };
}

const itself = (el) => (motion) => motion.effect.target === el && !motion.effect.pseudoElement;

/** Where the film lies on the screen without its transform: the middle of its top, how wide it is laid out, and its scale. */
function restOf(el) {
  let [x, y] = [-window.scrollX, -window.scrollY];
  for (let at = el; at; at = at.offsetParent) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { middle: x + el.offsetWidth / 2, y, w: el.offsetWidth, scale: Number(getComputedStyle(el).scale) || 1 };
}

/**
 * How a film is taken up from its page, and goes from there: up(box), taken over the page where it lies; to(box, rect), the transform that
 * takes it there; home(box), what it has where it came from; down(box), the page's again. This is a talk's own page's: nothing its film stands
 * in has layers of its own, so it lies over all of it by its z-index.
 */
const onThePage = {
  up(box) {
    // Come to from another talk's theater, it is there already
    const stood = takeFromTheater(box);
    const { clipPath } = this.home(box);
    box.dataset.lifted = '';
    Object.assign(box.style, { zIndex: 'calc(var(--z-tabbar) + 2)', clipPath, ...(stood && { transform: this.to(box, stood) }) });
  },
  to(box, { left, top, width }) {
    const { middle, y, w, scale } = restOf(box);
    // Within its own scale, and like it from the middle of its top
    return `translate(${(left + width / 2 - middle) / scale}px, ${(top - y) / scale}px) scale(${width / w / scale})`;
  },
  home: (box) => ({ transform: 'none', clipPath: `inset(${headerOver(restOf(box).y)}px 0 0)` }),
  down(box) {
    delete box.dataset.lifted;
    Object.assign(box.style, { zIndex: '', clipPath: '', transform: '', transition: '' });
  },
};

/** How much of something that begins at y lies under the header. */
export const headerOver = (y) => Math.max(0, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) - y);

/* TODO(code, mid): "the page is held still" is written three times: here (overflow, the scroll bar's width, all else inert), in playground/tools/shared/theater/useLift.js
   (putAway, a copy of this) and in useScrollLock of lib/hooks.js, which forgets the scroll bar's width, so the page shifts under it where a bar has a place of its own.
   One holdPage() in lib/, the inert part apart from it, for all three. */
/** Holds the page still, and puts all of it but these out of reach. Returns what lets it go: reach(), then
    scroll(), once the night is gone, as a scroll bar may come with it, and the browser's own bar is the page's again. */
function holdPage(apart) {
  const root = document.documentElement;
  const wide = root.clientWidth;
  root.style.overflow = 'hidden';
  // Where a scroll bar has a place of its own, the page keeps its width without it
  const bar = root.clientWidth - wide;
  if (bar) document.body.style.paddingRight = `${bar}px`;

  const off = [];
  const holds = (el) => apart.some((one) => el.contains(one));
  const goThrough = (el) => {
    for (const child of el.children) {
      if (apart.includes(child) || child.inert || /^(SCRIPT|STYLE|TEMPLATE)$/.test(child.tagName)) continue;
      if (holds(child)) goThrough(child);
      else {
        child.inert = true;
        off.push(child);
      }
    }
  };
  goThrough(document.body);

  const theme = document.querySelector('meta[name="theme-color"]');
  const day = theme?.content;
  if (theme) theme.content = getComputedStyle(apart[0]).backgroundColor;
  return {
    reach() {
      off.forEach((el) => (el.inert = false));
    },
    scroll() {
      root.style.overflow = '';
      document.body.style.paddingRight = '';
      if (theme) theme.content = day;
    },
  };
}
