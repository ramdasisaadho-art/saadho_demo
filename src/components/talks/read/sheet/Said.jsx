import { useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { Sentence, sentenceOf } from './Sentence.jsx';
import './said.css';

/**
 * All that is said, a sentence to a line, those that belong together a little closer: what flows through a room (useFlow).
 * ref: the list;  reading: useReadingSheet's;  isFull: nothing steps back, for someone reads elsewhere or looks for a word
 * hasTimes: a sentence's time comes beside it with the pointer
 * times:    those whose time is there without it (timesOf.js)
 */
export const Said = ({ ref, reading, isFull, hasTimes, times, className }) => {
  const own = useRef(null);
  const list = ref ?? own;
  useLightInSight(list, reading.pieces);
  // The one that what he is saying began with
  const told = times && [...times].findLast(([n, time]) => time === 'stays' && n <= reading.now)?.[0];
  return (
    <ol className={cx('said', isFull && 'is-full', className)} ref={list} lang={reading.given.text.language}>
      {reading.pieces.map(({ opens }, n) => {
        const time = times?.get(n);
        return (
          <Sentence
            key={n}
            {...sentenceOf(reading, n)}
            time={time ?? (hasTimes ? 'near' : undefined)}
            isTold={n === told}
            className={cx(opens && 'said__opens', time && 'said__timed') || undefined}
          />
        );
      })}
    </ol>
  );
};

/** Says of each sentence whether it is in sight of its room, or within a room of that (data-in-sight): on those the light turns (skies.css),
    and only they have their time beside them (sentence.css). */
function useLightInSight(list, pieces) {
  useLayoutEffect(() => {
    const seen = new IntersectionObserver((all) => all.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-in-sight', isIntersecting)), {
      root: list.current.closest('[data-said-room]'),
      rootMargin: '100% 0px',
    });
    [...list.current.children].forEach((one) => seen.observe(one));
    return () => seen.disconnect();
  }, [list, pieces]);
}
