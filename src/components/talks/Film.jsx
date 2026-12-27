import { useEffect, useRef } from 'react';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { useAtEnd } from './next/useAtEnd.jsx';
import { TalkStill } from './TalkStill.jsx';
import './film.css';

/**
 * A talk's film: its still, with the sign to play in its corner (the middle is where the face is);
 * pressed, YouTube's player in its place; and once it has been seen to its end, the talk that comes next (next/useAtEnd.jsx).
 * film:  its player (useFilm), and all that is known of it: the end needs nothing else
 * label: what the press does, read aloud ("Play")
 * from:  the second to begin at
 * done:  how much of it has been watched, in %
 * AtEnd: another design of what its end shows (next/README.md); null: nothing. A place of the site leaves it out
 * children: what lies on the still beside the sign
 * Its classes say where it is: is-on, the player is there; has-begun, and there is something to see in it; is-over, its end is shown.
 */
export function Film({ talk, film, label, from = 0, done, AtEnd, soon, className, children }) {
  const { isOver, end } = useAtEnd({ talk, film, AtEnd });
  const button = useRef(null);
  const was = useRef(false);

  // The keyboard goes into the player with the press, and comes back to the sign when it is taken away, or to what stands for it
  useEffect(() => {
    if (film.on) film.frame.ref.current?.focus({ preventScroll: true });
    else if (was.current && document.activeElement === document.body) button.current?.parentElement.querySelector(isOver ? '.at-end button' : '.film__play')?.focus({ preventScroll: true });
    was.current = film.on;
  }, [film.on]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TalkStill talk={talk} done={film.on || isOver ? undefined : done} soon={soon} className={cx('film', film.on && 'is-on', film.begun && 'has-begun', isOver && 'is-over', className)}>
      <button type="button" className="film__play" ref={button} inert={film.on || isOver} onClick={() => film.play(from)}>
        <span className="film__sign">
          <PlayIcon />
        </span>
        <span className="visually-hidden">
          {label}: {talk.title}
        </span>
      </button>
      {film.on && <iframe key={film.frame.src} className="film__frame" {...film.frame} />}
      {children}
      {end}
    </TalkStill>
  );
}
