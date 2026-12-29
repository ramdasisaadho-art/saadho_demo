import { useEffect, useRef, useState } from 'react';
import { fetched } from '#lib/fetched.js';
import { afterTransitions, onceDone } from '#lib/motion.js';
import { theaterAddress } from '#lib/talks/theaterMark.js';
import { useFetched } from '#lib/useFetched.js';
import { useTalksContext } from '../TalksContext.js';
import { leadsBack } from '../theater/step.js';
import { stillOf } from '../TalkStill.jsx';
import './at-end.css';

// Only for someone who watches: it comes once a film has begun
const importOwn = () => import('./HushDawn.jsx');

/**
 * What lies on a film's still once the film has been seen to its end. It belongs to Film.jsx, so every film of the site ends
 * the same way and no place that shows one has to ask for it.
 * talk, film: Film's
 * AtEnd:      another design of it (README.md); null: nothing, the still is as before
 * Which talk comes next is a small file of its own (pages/talks/next/), fetched with the design and its picture once the film
 * has begun. Without it, or where nothing comes next, there is only "Play again". It leads to that talk's page, and from the theater to its
 * theater: one goes on as one watched. Where one is to come back from the theater to another page, a talk without one isn't offered.
 * Returns { isOver: something lies there, and stands for the still's own signs; end: it, to be drawn on the still }. As it is taken off
 * it goes by its light, over what has come under it.
 */
export function useAtEnd({ talk, film, AtEnd }) {
  const [Own, fetchOwn] = useFetched(importOwn);
  const Design = AtEnd === undefined ? Own : AtEnd;
  const isOver = Boolean(film.isOver && Design);
  const next = useNext(talk, AtEnd !== null && Boolean(film.begun || film.isOver));
  useEffect(() => {
    if (film.begun && AtEnd === undefined) fetchOwn();
  }, [film.begun, AtEnd, fetchOwn]);

  const box = useRef(null);
  const [isDrawn, setDrawn] = useState(false);
  if (isOver && !isDrawn) setDrawn(true);
  useEffect(() => {
    if (isOver || !isDrawn) return undefined;
    return onceDone(afterTransitions(box.current, (light) => light.effect.target === box.current), () => setDrawn(false));
  }, [isOver, isDrawn]);

  // What it is in may be put out of sight as a whole (the list, once a search is answered): it doesn't wait there
  const { stop } = film;
  useEffect(() => {
    if (!isOver) return undefined;
    const watch = new ResizeObserver(([{ contentRect }]) => !contentRect.width && stop?.());
    watch.observe(box.current);
    // The page was left by it, and the browser kept it as it was: come back to, it is gone at once
    const back = (e) => {
      if (!e.persisted) return;
      stop?.();
      setDrawn(false);
    };
    window.addEventListener('pageshow', back);
    return () => {
      watch.disconnect();
      window.removeEventListener('pageshow', back);
    };
  }, [isOver, stop]);

  const theater = useInTheater(box, isOver);
  const goesOn = theater.isIn && !next?.talk.isUnread;
  const onward = next && (goesOn || !theater.leadsBack) ? { ...next, href: goesOn ? theaterAddress(next.talk.id) : `/talks/${next.talk.id}` } : null;
  const end = isDrawn && Design && (
    <div className="at-end" ref={box} inert={!isOver} data-home={theater.wasLarger || undefined} style={{ '--drawn': theater.drawn }}>
      <div className="at-end__all">
        <Ending Design={Design} talk={talk} next={onward} onAgain={() => film.play(0)} />
      </div>
    </div>
  );
  return { isOver, end };
}

const Ending = ({ Design, ...given }) => <Design {...given} words={useTalksContext().words} />;

/** Drawn larger or smaller than this, words are no longer of a size to read. */
const FAR = 1.25;
const HOME = { isIn: false, leadsBack: false, drawn: 1, wasLarger: false };

/**
 * Whether the film has been taken into the theater (useEvening.js, `data-lifted`), whatever holds it. A small card's film is drawn much
 * larger there by a transform, and its words would be too: `drawn` is by how much, for them to have their own size. `wasLarger`: it is home
 * again from there. The sign the keyboard would come back to then is put away under this: so it comes to this.
 */
function useInTheater(box, isOver) {
  const [theater, set] = useState(HOME);
  useEffect(() => {
    if (!isOver) return undefined;
    let was;
    const look = () => {
      const is = Boolean(box.current.closest('[data-lifted]'));
      if (is === was) return;
      const isHome = was && !is;
      was = is;
      if (is) {
        const by = box.current.getBoundingClientRect().width / box.current.offsetWidth;
        set({ isIn: true, leadsBack: leadsBack(), drawn: by > FAR || by < 1 / FAR ? Math.round(by * 1000) / 1000 : 1, wasLarger: false });
        return;
      }
      set(({ drawn }) => ({ ...HOME, wasLarger: Boolean(isHome) && drawn !== 1 }));
      if (isHome && document.activeElement === document.body) box.current.querySelector('button')?.focus({ preventScroll: true });
    };
    const watch = new MutationObserver(look);
    for (let el = box.current; el; el = el.parentElement) watch.observe(el, { attributeFilter: ['data-lifted'] });
    look();
    return () => watch.disconnect();
  }, [box, isOver]);
  return theater;
}

/** The talk that comes after this one, { talk, reason }, with its picture on the way; null until it is known, or where there is none. */
function useNext(talk, isWanted) {
  const [next, setNext] = useState(null);
  const picture = useRef(null);
  useEffect(() => {
    if (!isWanted) return undefined;
    let isHere = true;
    fetched(`/talks/next/${talk.id}.json`).then((one) => {
      if (!isHere || !one) return;
      picture.current = new Image();
      picture.current.src = stillOf(one.talk);
      setNext(one);
    }, () => {});
    return () => {
      isHere = false;
    };
  }, [talk.id, isWanted]);
  return next;
}
