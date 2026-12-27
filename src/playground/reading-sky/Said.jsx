import { cx } from '#lib/cx.js';
import { Sentence, sentenceOf } from './Sentence.jsx';
import './said.css';

/**
 * All that is said, a sentence to a line, those that belong together a little closer: what flows through a room (useFlow).
 * ref: the list;  reading: useReadingSheet's;  isFull: nothing steps back, for someone reads elsewhere or looks for a word
 * hasTimes: a sentence's time comes beside it with the pointer
 */
export const Said = ({ ref, reading, isFull, hasTimes, className }) => (
  <ol className={cx('said', isFull && 'is-full', className)} ref={ref} lang={reading.given.text.language}>
    {reading.pieces.map(({ opens }, n) => (
      <Sentence key={n} {...sentenceOf(reading, n)} hasTime={hasTimes} className={opens ? 'said__opens' : undefined} />
    ))}
  </ol>
);
