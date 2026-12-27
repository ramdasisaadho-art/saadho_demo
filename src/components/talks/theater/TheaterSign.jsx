import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { useTalksContext } from '../TalksContext.js';
import { TheaterIcon } from './TheaterIcon.jsx';
import './theater-sign.css';

/**
 * Beside the sign that plays on a film's still, its smaller brother, which leads into the theater. The name comes out of it as a pointer
 * or the keyboard comes near; isNamed: it is there always, on the large one; at: the second it leads to, told after the name. The rest is the button's (useTheater, `to`).
 */
export function TheaterSign({ talk, isNamed = false, at, ...button }) {
  const { theater } = useTalksContext().words;
  const from = at !== undefined && timeOf(at);
  return (
    <button type="button" {...button} className={cx('theater-sign t-meta', isNamed && 'theater-sign--named')} aria-label={`${from ? say(theater.watchFrom, { time: from }) : theater.watch}: ${talk.title}`}>
      <TheaterIcon />
      <span className="theater-sign__name">
        <span>
          {theater.name}
          {from && <span className="theater-sign__at">{from}</span>}
        </span>
      </span>
    </button>
  );
}
