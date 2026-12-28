import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { holdPage, putAway } from '#lib/holdPage.js';
import { afterTransitions, comesUp, drawn, ms, prefersReducedMotion, px, token } from '#lib/motion.js';
import { seenRoom } from '#lib/seenRoom.js';
import { fitPlayer, playerScale } from '../../fitPlayer.js';
import { isOpenAt, leads, THEATER } from '../../phases.js';
import { takeFromTheater } from './fromTheater.js';

/**
 * Evening over the page: a sheet of night with the talk's film lifted onto it, and the page back again. The film stays
 * where it is in the page's elements, and as large as it was laid out: it is moved and drawn smaller by a transform
 * alone, so its player is never loaded again, nor laid out again on the way. Where it stays under the header (useStayingFilm.js) it is drawn
 * smaller already, by its `scale`: this movement is within that. While it is over the page it has `data-lifted`.
 * Everything is a transition between two states, so a press halfway turns it from where it is. How long each takes is the
 * stylesheet's (reading-sheet.css), and it is there, or home, once the browser has nothing left to move.
 *
 * sheet: the night;  place: the empty room for the film on it;  film: the film on the page. All refs
 * lifts: how the film is taken up and moved, where its page isn't a talk's own (onThePage, below; another's: ../../theater/inTopLayer.js)
 * Before anything moves all is laid out and drawn once, unseen (`laid`): a movement's time runs from when it is asked for, and one that is asked for
 * together with all that work is part of the way on in its first picture.
 * Returns { is: `shut`, `laid`, `opens`, `there` or `leaves` (THEATER in ../../phases.js), isOpen: it lies over the page, fall(), leave() }.
 * Meanwhile the page is held where it is and, from when it moves, all of it but the night and the film is out of reach.
 * Reduced motion: the film doesn't travel. It goes under the night, and its light comes up in its place.
 */
export function useEvening({ sheet, place, film, lifts = onThePage }) {
  const [is, set] = useState('shut');
  const now = useRef('shut');
  const held = useRef(null);
  const aim = useRef('');

  /** Drawn at once, and with it all that was waiting to be drawn, which may take the sheet away. Returns whether it is still there. */
  const happens = useCallback((what) => {
    now.current = leads(THEATER, now.current, what);
    flushSync(() => set(now.current));
    return Boolean(sheet.current);
  }, [sheet]);

  /** Where the film goes. */
  const measured = useCallback(() => {
    const room = place.current.getBoundingClientRect();
    const box = film.current;
    const scale = playerScale(box, room);
    const to = lifts.to(box, room, scale);
    fitPlayer(box, scale);
    return to;
  }, [place, film, lifts]);

  const lift = useCallback(() => {
    lifts.up(film.current);
    film.current.getBoundingClientRect(); // it sets out from there
  }, [film, lifts]);

  const putDown = useCallback(() => {
    aim.current = '';
    lifts.down(film.current);
    fitPlayer(film.current);
  }, [film, lifts]);

  /** It is there once nothing carries it any more. Sent elsewhere on its way (the window has another size), it is waited for again. */
  const arrive = useCallback(async () => {
    const carried = () => [film.current, sheet.current].flatMap((el) => el?.getAnimations().filter(carries) ?? []);
    while (now.current === 'opens' && carried().length) await Promise.allSettled(carried().map((one) => one.finished));
    if (now.current === 'opens') happens('arrived');
  }, [sheet, film, happens]);

  /** All is laid out: now it moves. The page is put out of reach only then: all of it is styled anew for that, and the movement, which the
      browser runs by itself, needn't wait for it. Nobody can press anything there meanwhile, for the sheet lies over it. */
  const setOut = useCallback(() => {
    const box = film.current;
    const { current } = held;
    drawn().then(() => held.current === current && isOpenAt(now.current) && current.away());
    if (prefersReducedMotion()) {
      afterTransitions(sheet.current, itself(sheet.current)).then(() => {
        if (held.current !== current || now.current !== 'opens') return;
        if (!aim.current) lift();
        aim.current = measured();
        Object.assign(box.style, { clipPath: 'none', transform: aim.current });
        comesUp(box);
        arrive();
      });
      return;
    }
    aim.current = measured();
    Object.assign(box.style, {
      transition: 'transform var(--dur-bloom) var(--ease-unfold), clip-path var(--dur-bloom) var(--ease-unfold)',
      transform: aim.current,
      clipPath: 'inset(0px 0 0)',
    });
    arrive();
  }, [sheet, film, lift, measured, arrive]);

  const fall = useCallback(() => {
    // One that has gone since it was asked for would hold the page, with nobody there to let it go
    if (isOpenAt(now.current) || !sheet.current) return;
    const isNew = now.current === 'shut';
    const box = film.current;
    // Turned back while it was leaving: what is still held is given back first, or it would be taken for the page's own
    if (!isNew) held.current.scroll();
    held.current = holdStill([sheet.current, box]);
    if (!happens('entered')) return;
    if (!isNew) return setOut();
    if (!prefersReducedMotion()) lift();
    drawn().then(() => now.current === 'laid' && happens('drawn') && setOut());
  }, [sheet, film, happens, lift, setOut]);

  const leave = useCallback(() => {
    if (!isOpenAt(now.current)) return;
    const box = film.current;
    const { current } = held;
    current.reach();
    if (!happens('left')) return;
    // A quick Back and Forward can bring it up again before the old fade is done.
    const leaving = () => held.current === current && now.current === 'leaves';
    let gone;
    if (prefersReducedMotion()) {
      if (box.style.transform) {
        const fade = box.animate({ opacity: [1, 0] }, { duration: ms('--dur-quick'), easing: token('--ease-tone') });
        gone = fade.finished.then(() => leaving() && putDown());
      }
    } else {
      Object.assign(box.style, {
        transition: 'transform calc(var(--dur-bloom) * 0.85) var(--ease-fold), clip-path calc(var(--dur-bloom) * 0.85) var(--ease-fold)',
        ...lifts.home(box),
      });
      gone = afterTransitions(box, itself(box));
    }
    Promise.all([gone, afterTransitions(sheet.current, itself(sheet.current))]).then(() => {
      if (!leaving()) return;
      current.scroll();
      putDown();
      happens('home');
    });
  }, [sheet, film, lifts, happens, putDown]);

  // The window is given another size, a phone is turned, its keyboard comes, the page was still on its way as it was
  // held: the film goes along at once
  const isOpen = isOpenAt(is);
  useLayoutEffect(() => {
    if (!isOpen) return;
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
      const { top, height, hasKeys } = seenRoom();
      sheet.current.toggleAttribute('data-keys', hasKeys);
      sheet.current.style.setProperty('--seen-top', hasKeys ? `${top}px` : null);
      sheet.current.style.setProperty('--seen-h', hasKeys ? `${height}px` : null);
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
  }, [isOpen, sheet, place, film, measured]);

  // Another design is chosen, or the page is left, in the evening
  useEffect(() => {
    const box = film.current;
    return () => {
      if (now.current !== 'shut') {
        held.current.reach();
        held.current.scroll();
      }
      now.current = 'shut';
      lifts.down(box);
      fitPlayer(box);
    };
  }, [film, lifts]);

  return { is, isOpen, fall, leave };
}

const itself = (el) => (motion) => motion.effect.target === el && !motion.effect.pseudoElement;
/** What moves is the film's place, or how far it or the sheet has come up; and not the light one reads by, which turns on the sheet too. */
const carries = ({ transitionProperty: moves }) => !moves || ['transform', 'clip-path', 'opacity'].includes(moves);

/** The film is centred at the top of its place, even when sticky. Measure that place without the film's transform. */
function restOf(el) {
  const { left, top, width } = el.parentElement.getBoundingClientRect();
  return { middle: left + width / 2, y: top, scale: Number(getComputedStyle(el).scale) || 1 };
}

/**
 * How a film is taken up from its page, and goes from there: up(box), taken over the page where it lies; to(box, rect, grows), the transform that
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
  to(box, rect, grows = playerScale(box, rect)) {
    const { left, top, width } = rect;
    const { middle, y, scale } = restOf(box);
    // Within its own scale, and like it from the middle of its top
    return `translate(${(left + width / 2 - middle) / scale}px, ${(top - y) / scale}px) scale(${grows / scale})`;
  },
  home: (box) => ({ transform: 'none', clipPath: `inset(${headerOver(restOf(box).y)}px 0 0)` }),
  down(box) {
    delete box.dataset.lifted;
    Object.assign(box.style, { zIndex: '', clipPath: '', transform: '', transition: '' });
  },
};

/** How much of something that begins at y lies under the header. */
export const headerOver = (y) => Math.max(0, px('--nav-h') - y);

/** Holds the page still. Returns away(), which puts all of it but these out of reach, and what lets it go: reach(), then
    scroll(), once the night is gone, as a scroll bar may come with it, and the browser's own bar is the page's again. */
function holdStill(apart) {
  const theme = document.querySelector('meta[name="theme-color"]');
  const day = theme?.content;
  if (theme) theme.content = getComputedStyle(apart[0]).backgroundColor;
  const letGo = holdPage();
  let giveBack;
  return {
    away: () => (giveBack ??= putAway(apart)),
    reach() {
      giveBack?.();
      giveBack = null;
    },
    scroll() {
      letGo();
      if (theme) theme.content = day;
    },
  };
}
