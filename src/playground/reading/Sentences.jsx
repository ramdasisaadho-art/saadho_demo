import { memo, useCallback, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { marksOf } from '#components/talks/read/sheet/ReadingSheet.jsx';
import './sentences.css';

/**
 * What is said, a sentence to a line, a few of them together as they belong together; the one being said is lit. A press on
 * any plays it. By keyboard they are one stop: the arrows go from one to the next, Enter plays it.
 * ref:      the list, for useWordsAlong;  reading: useReadingSheet's
 * isFull:   nothing steps back: someone reads elsewhere, or looks for a word
 * onReach:  the keyboard has gone to a sentence, by its number
 * children: what stands with them, in the list's own measure (a flame that goes along)
 */
export function Sentences({ ref, reading, isFull, onReach, className, children }) {
  const { given, pieces, now, marks, looked, press } = reading;
  const { words, share, text } = given;
  // The sentence that Tab comes to: the lit one, until the arrows go on from it
  const [reached, setReached] = useState(null);
  const stop = reached ?? now;
  const keys = (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const next = by && e.currentTarget.querySelector(`[data-piece="${stop + by}"] .sentences__play`);
    if (!next) return;
    e.preventDefault();
    setReached(stop + by);
    onReach(stop + by);
    next.focus({ preventScroll: true });
  };
  const left = useCallback((e) => !e.currentTarget.contains(e.relatedTarget) && setReached(null), []);
  return (
    <div className={cx('sentences t-highlight', isFull && 'is-full', className)} ref={ref} data-share-in>
      {children}
      <ol lang={text.language} onKeyDown={keys} onBlur={left}>
        {pieces.map(({ at, text: said, opens }, n) => (
          <Sentence
            key={n}
            {...{ n, at, said, opens, share, words }}
            play={press}
            isNow={n === now}
            isPast={n < now}
            isStop={n === stop}
            marks={marks.has(n) ? marksOf(marks, n) : undefined}
            looked={looked?.piece === n ? looked.n : undefined}
          />
        ))}
      </ol>
    </div>
  );
}

const Sentence = memo(function Sentence({ n, at, said, opens, isNow, isPast, isStop, marks, looked, play, share, words }) {
  const tab = isStop ? 0 : -1;
  return (
    <li className={cx('sentences__one', opens && 'sentences__one--opens', isNow && 'is-now', isPast && 'is-past')} data-piece={n} data-yields="lines" aria-current={isNow || undefined}>
      <button type="button" className="sentences__play visually-hidden" tabIndex={tab} aria-label={say(words.playFrom, { time: timeOf(at) })} onClick={() => play(n)} />
      {/* The button is for the keyboard and a screen reader; a press anywhere on the words does the same, unless it was
          to choose some of them */}
      <p onClick={() => window.getSelection().isCollapsed && play(n)}>
        {marks ? <Marked text={said} marks={marks} at={looked} /> : said}
        {share && (
          <button
            type="button"
            className="sentences__share"
            tabIndex={tab}
            aria-label={words.shareLine}
            onClick={(e) => {
              e.stopPropagation();
              share(e.currentTarget, { at: Math.floor(at), text: said });
            }}
          >
            <PenIcon name="share" />
          </button>
        )}
      </p>
    </li>
  );
});
