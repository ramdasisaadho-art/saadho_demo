import { useTalksContext } from '#components/talks/TalksContext.js';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import './moment-way.css';

/** At the end of a moment on the open card: the theater's sign, which opens it there. The rest is the button's (useTheater, `to`). */
export function MomentWay({ at, className, ...button }) {
  const { theater } = useTalksContext().words;
  return (
    <button type="button" className={cx('moment-way', className)} aria-label={say(theater.watchFrom, { time: timeOf(at) })} {...button}>
      <TheaterIcon />
    </button>
  );
}
