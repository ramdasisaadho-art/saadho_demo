import { memo, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { Marked } from '../../Marked.jsx';
import { useWordLight } from './useWordLight.js';
import './sentence.css';

/**
 * A sentence of what is said, alone or among others: a press plays it. The one that is lit (isNow) has the sign that shares it,
 * and while it is said (isSaid) the light goes along its words.
 * n, piece:      its number, and itself (piecesOf);  until: the second the next one begins at
 * marks, looked: the words found in it, and which of them is looked at
 * as:            the element it is: `li`, or `span` in a paragraph
 * time:          its time, a press on which plays it too: `near`, it comes beside it with the pointer; `stays`, it is always there;
 *                `often`, that is for the design to say
 * isTold:        its time is a little stronger, for he is saying what began with it
 */
export const Sentence = memo(function Sentence({ as: Tag = 'li', n, piece, until, isNow, isSaid, marks, looked, clock, words, share, play, time, isTold, className }) {
  const { at, text } = piece;
  // Once it has been lit its words stay apart, and its sign stays, so that both can go as softly as they came
  const [wasLit, setWasLit] = useState(isNow);
  if (isNow && !wasLit) setWasLit(true);
  return (
    <Tag className={cx('sentence', isNow && 'is-now', className)} data-piece={n} data-yields="lines" aria-current={isNow || undefined}>
      {/* The button says it aloud already */}
      {time && (
        <span className={cx('sentence__time', `sentence__time--${time}`, isTold && 'is-told')} aria-hidden="true">
          <span className="sentence__figures t-meta" onClick={() => play(n)}>{timeOf(at)}</span>
        </span>
      )}
      <button type="button" className="sentence__play visually-hidden" tabIndex={isNow ? 0 : -1} aria-label={say(words.playFrom, { time: timeOf(at) })} onClick={() => play(n)} />
      {/* The button is for the keyboard and a screen reader; a press on the words does the same, unless it was to choose some of them */}
      <span className="sentence__words" onClick={() => window.getSelection().isCollapsed && play(n)}>
        {marks ? <Marked text={text} marks={marks} at={looked} /> : wasLit ? <Lit {...{ text, isSaid, clock }} from={at} to={until} /> : text}
      </span>
      {wasLit && <ShareSentence {...{ share, words, piece }} isGone={!isNow} />}
    </Tag>
  );
});

/** The sign that shares a sentence, after its last word, and joined to it (&#8288;), so that it is on that line however full it is;
    nothing while that is switched off. isGone: it is only on its way out */
export const ShareSentence = ({ share, words, piece: { at, text }, isGone = false }) =>
  share && (
    <span className="sentence__end">
      &#8288;
      <button type="button" className="sentence__share reading__hand" inert={isGone} aria-label={words.shareLine} onClick={(e) => share(e.currentTarget, { at: Math.floor(at), text })}>
        <PenIcon name="share" />
      </button>
    </span>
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
    /* TODO(code, low): this is marksOf(marks, n) of ReadingSheet.jsx, written out. Put marksOf beside marksIn in ../piecesOf.js and use it here too. */
    marks: marks.get(n)?.map(({ mark }) => mark),
    looked: looked?.piece === n ? looked.n : undefined,
    clock: film.clock,
    words,
    share,
    play: press,
  };
}
