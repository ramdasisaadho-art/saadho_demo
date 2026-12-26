import { memo, useCallback, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import './dusk-words.css';

/**
 * What is said, large, a sentence at a time. One is lit; a press on any plays it. By keyboard the sentences are one
 * stop: the arrows go from one to the next, Enter plays it.
 * ref:    the list;  pieces: piecesOf's;  now: the one that is lit, by its number
 * isFull: nothing steps back: someone reads elsewhere, or looks for a word (isFinding)
 * marks:  Map(piece → [{ mark }]), the words found;  looked: { piece, n }, the one looked at
 * play(n);  share(button, { at, text }), or undefined;  words: the page's own;  onReach(): the keyboard goes along them
 */
export function DuskWords({ ref, pieces, language, now, isFull, isFinding, marks, looked, play, share, words, onReach, children }) {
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
  const left = useCallback((e) => !e.currentTarget.contains(e.relatedTarget) && setReached(null), []);
  return (
    <div className={cx('dusk-words t-statement-m', isFull && 'is-full', isFinding && 'is-finding')} ref={ref}>
      {children}
      <ol lang={language} onKeyDown={keys} onBlur={left}>
        {pieces.map(({ at, text }, n) => (
          <Piece
            key={n}
            {...{ n, at, text, play, share, words }}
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

const Piece = memo(function Piece({ n, at, text, isNow, isStop, marks, looked, play, share, words }) {
  const tab = isStop ? 0 : -1;
  return (
    <li className={cx('dusk-words__piece', isNow && 'is-now')} data-piece={n} aria-current={isNow || undefined}>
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
