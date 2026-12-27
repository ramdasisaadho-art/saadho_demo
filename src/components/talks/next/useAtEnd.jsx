import { useEffect, useRef, useState } from 'react';
import { fetched } from '#lib/fetched.js';
import { afterTransitions } from '#lib/motion.js';
import { theaterAddress } from '#lib/talks/theaterMark.js';
import { useFetched } from '#lib/useFetched.js';
import { useTalksContext } from '../TalksContext.js';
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
 * theater: one goes on as one watched.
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
    let isHere = true;
    afterTransitions(box.current, (light) => light.effect.target === box.current).then(() => isHere && setDrawn(false));
    return () => {
      isHere = false;
    };
  }, [isOver, isDrawn]);

  // What it is in may be put out of sight as a whole (the list, once a search is answered): it doesn't wait there
  const { stop } = film;
  useEffect(() => {
    if (!isOver) return undefined;
    const watch = new ResizeObserver(([{ contentRect }]) => !contentRect.width && stop?.());
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [isOver, stop]);

  const isInTheater = useInTheater(box, isOver);
  const end = isDrawn && Design && (
    <div className="at-end" ref={box} inert={!isOver}>
      <Ending Design={Design} talk={talk} next={next && { ...next, href: isInTheater && !next.talk.isUnread ? theaterAddress(next.talk.id) : `/talks/${next.talk.id}` }} onAgain={() => film.play(0)} />
    </div>
  );
  return { isOver, end };
}

const Ending = ({ Design, ...given }) => <Design {...given} words={useTalksContext().words} />;

/** Whether the film has been taken into the theater (useEvening.js, `data-lifted`), whatever holds it. Home again, the sign the keyboard would
    come back to is put away under this: so it comes to this. */
function useInTheater(box, isOver) {
  const [isIn, setIn] = useState(false);
  useEffect(() => {
    if (!isOver) return undefined;
    let was = false;
    const look = () => {
      const is = Boolean(box.current.closest('[data-lifted]'));
      setIn(is);
      if (was && !is && document.activeElement === document.body) box.current.querySelector('button')?.focus({ preventScroll: true });
      was = is;
    };
    const watch = new MutationObserver(look);
    for (let el = box.current; el; el = el.parentElement) watch.observe(el, { attributeFilter: ['data-lifted'] });
    look();
    return () => watch.disconnect();
  }, [box, isOver]);
  return isIn;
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
