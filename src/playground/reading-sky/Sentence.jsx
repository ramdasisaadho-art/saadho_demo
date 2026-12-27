import { memo, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useWordLight } from '#components/talks/read/sheet/useWordLight.js';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import './sentence.css';

/**
 * A sentence of what is said, alone or among others: a press plays it. The one that is lit (isNow) has the sign that shares it,
 * and while it is said (isSaid) the light goes along its words.
 * n, piece:      its number, and itself (piecesOf);  until: the second the next one begins at
 * marks, looked: the words found in it, and which of them is looked at
 * as:            the element it is: `li`, or `span` in a paragraph
 * hasTime:       its time stands beside it as a pointer comes: a press goes there
 */
export const Sentence = memo(function Sentence({ as: Tag = 'li', n, piece, until, isNow, isSaid, isPast, marks, looked, clock, words, share, play, hasTime, className }) {
  const { at, text } = piece;
  const isLit = isNow && !marks;
  return (
    <Tag className={cx('sentence', isNow && 'is-now', isPast && 'is-past', className)} data-piece={n} data-yields="lines" aria-current={isNow || undefined}>
      {hasTime && <span className="sentence__time t-meta" aria-hidden="true">{timeOf(at)}</span>}
      <button type="button" className="sentence__play visually-hidden" tabIndex={isNow ? 0 : -1} aria-label={say(words.playFrom, { time: timeOf(at) })} onClick={() => play(n)} />
      {/* The button is for the keyboard and a screen reader; a press on the words does the same, unless it was to choose some of them */}
      <span className="sentence__words" onClick={() => window.getSelection().isCollapsed && play(n)}>
        {marks ? <Marked text={text} marks={marks} at={looked} /> : isLit ? <Lit {...{ text, isSaid, clock }} from={at} to={until} /> : text}
      </span>
      {isNow && <ShareSentence {...{ share, words, piece }} />}
    </Tag>
  );
});

/** The sign that shares a sentence, after its last word; nothing while that is switched off. */
export const ShareSentence = ({ share, words, piece: { at, text } }) =>
  share && (
    <button type="button" className="sentence__share reading__hand" aria-label={words.shareLine} onClick={(e) => share(e.currentTarget, { at: Math.floor(at), text })}>
      <PenIcon name="share" />
    </button>
  );

function Lit({ text, isSaid, from, to, clock }) {
  const said = useRef(null);
  useWordLight(said, { text, isSaid, from, to, clock });
  return <span ref={said}>{text.split(' ').map((word, i) => <span key={i}>{i ? ` ${word}` : word}</span>)}</span>;
}

/** What Sentence is given of a sentence by its number, from what a sheet knows (useReadingSheet). */
export function sentenceOf(reading, n) {
  const { given, pieces, now, marks, looked, press } = reading;
  const { film, words, share, talk } = given;
  return {
    n,
    piece: pieces[n],
    until: pieces[n + 1]?.at ?? talk.seconds,
    isNow: n === now,
    isSaid: n === now && film.isPlaying,
    isPast: n < now,
    marks: marks.get(n)?.map(({ mark }) => mark),
    looked: looked?.piece === n ? looked.n : undefined,
    clock: film.clock,
    words,
    share,
    play: press,
  };
}
