import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Marked } from '#components/talks/Marked.jsx';
import { bring, isInSight, lineIn } from '#components/talks/read/readingRoom.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { paragraphsOf } from './paragraphsOf.js';
import './text-lines.css';

const NONE = [];
/** The top of a line's first row, from the top of the text: a line may begin in the middle of a row. */
function topOf(line, text) {
  const { top, height } = line.getClientRects()[0];
  // Its letters' box; the row is higher by the leading
  return top - (parseFloat(getComputedStyle(text).lineHeight) - height) / 2 - text.getBoundingClientRect().top;
}

/**
 * What is said, run on in paragraphs as a page to read; the flame stands by the line being said. The time of a
 * line, and the sign to share it, hang in the margin while it is said, under the pointer or the keyboard's.
 * What it is given is as the design was (src/components/talks/read/README.md); and
 * ref:       the text, whose lines useInSight finds by their data-line
 * isWith:    the reader is with the film: what is not being said steps back
 * shown:     { from, to }: only so much of its height is in sight (it is shut), else null
 *
 * Keyboard: the text is one stop. Up and Down go from line to line, Enter plays it.
 */
export function TextLines({ ref, words, text, film, find, share, isWith, shown }) {
  const { lines, language } = text;
  const { paragraphs, hasStops } = useMemo(() => paragraphsOf(lines), [lines]);
  const { now } = film;
  const isCalm = useMediaQuery('(prefers-reduced-motion: reduce)');

  // What hangs by a line is put at the height of its first row (--row), or over its paragraph (--over)
  const hang = useCallback((line) => {
    const by = line?.querySelector('.text-line__by');
    if (!by) return;
    by.style.setProperty('--row', `${topOf(line, ref.current)}px`);
    by.style.setProperty('--over', `${line.parentElement.offsetTop}px`);
  }, [ref]);
  const [row, setRow] = useState(null);
  const measure = useCallback(() => {
    const line = now >= 0 ? lineIn(ref.current, now) : null;
    hang(line);
    setRow(line ? topOf(line, ref.current) : null);
  }, [now, hang, ref]);
  useLayoutEffect(measure, [measure, lines]);
  useEffect(() => {
    const seen = new ResizeObserver(measure);
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [measure, ref]);

  // Of the lines' buttons Tab meets one: the last one the keyboard was on, else the one being said
  const [last, setLast] = useState(null);
  useEffect(() => setLast(null), [lines]);
  const stop = last ?? Math.max(0, now);
  const onKeyDown = (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const line = by && e.target.closest('[data-line]');
    const next = line && lineIn(ref.current, Number(line.dataset.line) + by);
    if (!next || next.closest('[inert]')) return;
    e.preventDefault();
    hang(next);
    next.querySelector('.text-line__at').focus({ preventScroll: true });
    if (!shown && !isInSight(next, 0.8)) bring(next);
  };
  const onFocus = (e) => {
    const line = e.target.closest('[data-line]');
    if (!line) return;
    hang(line);
    setLast(Number(line.dataset.line));
  };

  // What is out of sight while it is shut can't be come to
  const [hidden, setHidden] = useState(NONE);
  useLayoutEffect(() => {
    if (!shown) return setHidden(NONE);
    const top = ref.current.getBoundingClientRect().top;
    setHidden(
      [...ref.current.querySelectorAll('.text-lines__one')].map((one) => {
        const at = one.getBoundingClientRect();
        return at.bottom - top <= shown.from || at.top - top >= shown.to;
      }),
    );
  }, [shown?.from, shown?.to, lines, ref]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={ref}
      className={cx('text-lines t-body', isWith && 'is-with', !hasStops && 'has-no-stops')}
      lang={language}
      onPointerOver={(e) => hang(e.target.closest('[data-line]'))}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      {paragraphs.map(([first, end], i) => (
        <p key={first} className="text-lines__one" inert={Boolean(hidden[i])}>
          {lines.slice(first, end).map(([at, said], k) => {
            const n = first + k;
            return (
              <Line
                key={n}
                n={n}
                at={at}
                text={said}
                isNow={n === now}
                isStop={n === stop}
                marks={find.marks?.get(n) ?? NONE}
                looked={find.looked?.line === n ? find.looked.n : undefined}
                play={film.play}
                playFrom={words.playFrom}
                share={share}
                shareLine={words.shareLine}
              />
            );
          })}
        </p>
      ))}
      {row !== null && (
        // Reduced motion: it goes out by one line and comes by the next
        <span key={isCalm ? now : 'flame'} className="text-lines__flame arrive" style={{ '--row': `${row}px` }}>
          <Ornament name="flame" />
        </span>
      )}
    </div>
  );
}

const Line = memo(function Line({ n, at, text, isNow, isStop, marks, looked, play, playFrom, share, shareLine }) {
  const time = timeOf(at);
  const tabIndex = isStop ? 0 : -1;
  return (
    <>
      {/* A press on the words plays them, unless it was to choose some of them; the time is its button */}
      <span
        className={cx('text-line', isNow && 'is-now')}
        data-line={n}
        aria-current={isNow || undefined}
        onClick={(e) => !e.target.closest('button') && window.getSelection().isCollapsed && play(at)}
      >
        <span className="text-line__by t-body-s">
          <button type="button" className="text-line__at" tabIndex={tabIndex} aria-label={say(playFrom, { time })} onClick={() => play(at)}>
            {time}
          </button>
          {share && (
            <button type="button" className="text-line__share" tabIndex={tabIndex} aria-label={shareLine} onClick={(e) => share(e.currentTarget, { at, text })}>
              <PenIcon name="share" />
            </button>
          )}
        </span>
        <Marked text={text} marks={marks} at={looked} />
      </span>
      <span className="text-lines__breath"> </span>
    </>
  );
});
