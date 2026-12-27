import { memo, useCallback, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { useBeside } from './useBeside.js';
import './dusk-words.css';

/* TODO(component, mid): playground/reading/Sentences.jsx is the same list: one stop for Tab, the arrows, a memoised
   sentence, its share button, and nearly the same CSS. Keep one, here in the studies, which takes the flame beside the
   words as `children`, and let playground/reading import it. Best done with the TODO in ReadDusk.jsx, for Sentences takes
   `reading`. */
/**
 * What is said, a sentence to a line, a few of them together as they belong together. A flame stands beside the one being
 * said, and its light falls on it; a press on any plays it. By keyboard the sentences are one stop: the arrows go from
 * one to the next, Enter plays it.
 * ref:    the list;  pieces: piecesOf's;  now: the one that is lit, by its number
 * isPlaying: the voice is there; without it the flame burns low
 * isFull: nothing steps back: someone reads elsewhere, or looks for a word
 * marks:  Map(piece → [{ mark }]), the words found;  looked: { piece, n }, the one looked at
 * play(n);  share(button, { at, text }), or undefined;  words: the page's own;  onReach(): the keyboard goes along them
 */
export function DuskWords({ ref, pieces, language, now, isPlaying, isFull, marks, looked, play, share, words, onReach, children }) {
  // The sentence that Tab comes to: the lit one, until the arrows go on from it
  const [reached, setReached] = useState(null);
  const stop = reached ?? now;
  const keys = (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const next = by && e.currentTarget.querySelector(`[data-piece="${stop + by}"] .dusk-words__play`);
    if (!next) return;
    e.preventDefault();
    setReached(stop + by);
    onReach(stop + by);
    next.focus({ preventScroll: true });
  };
  const flame = useRef(null);
  useBeside(flame, now);
  const left = useCallback((e) => !e.currentTarget.contains(e.relatedTarget) && setReached(null), []);
  return (
    <div className={cx('dusk-words t-statement-s', isFull && 'is-full', isPlaying && 'is-playing')} ref={ref} data-share-in>
      {children}
      <span className="dusk-words__light" ref={flame} aria-hidden="true">
        <span className="dusk-words__glow" />
        <Ornament name="flame" className="dusk-words__flame" />
      </span>
      <ol lang={language} onKeyDown={keys} onBlur={left}>
        {pieces.map(({ at, text, opens }, n) => (
          <Piece
            key={n}
            {...{ n, at, text, opens, play, share, words }}
            isNow={n === now}
            isStop={n === stop}
            marks={marks.get(n)}
            looked={looked?.piece === n ? looked.n : undefined}
          />
        ))}
      </ol>
    </div>
  );
}

const Piece = memo(function Piece({ n, at, text, opens, isNow, isStop, marks, looked, play, share, words }) {
  const tab = isStop ? 0 : -1;
  return (
    <li className={cx('dusk-words__piece', opens && 'dusk-words__piece--opens', isNow && 'is-now')} data-piece={n} data-yields="lines" aria-current={isNow || undefined}>
      <button type="button" className="dusk-words__play visually-hidden" tabIndex={tab} aria-label={say(words.playFrom, { time: timeOf(at) })} onClick={() => play(n)} />
      {/* The button is for the keyboard and a screen reader; a press anywhere on the words does the same, unless it was
          to choose some of them */}
      <p onClick={() => window.getSelection().isCollapsed && play(n)}>
        {marks ? <Marked text={text} marks={marks.map(({ mark }) => mark)} at={looked} /> : text}
        {share && (
          <button
            type="button"
            className="dusk-words__share"
            tabIndex={tab}
            aria-label={words.shareLine}
            onClick={(e) => {
              e.stopPropagation();
              share(e.currentTarget, { at: Math.floor(at), text });
            }}
          >
            <PenIcon name="share" />
          </button>
        )}
      </p>
    </li>
  );
});
