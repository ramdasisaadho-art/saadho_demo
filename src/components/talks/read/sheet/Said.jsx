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
  // The one that what he is saying began with
  const told = times && [...times].findLast(([n, time]) => time === 'stays' && n <= reading.now)?.[0];
  return (
    <ol className={cx('said', isFull && 'is-full', className)} ref={ref} lang={reading.given.text.language}>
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
