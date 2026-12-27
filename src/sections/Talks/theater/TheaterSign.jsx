import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { TheaterIcon } from './TheaterIcon.jsx';
import './theater-sign.css';

/**
 * Beside the sign that plays on a film's still, its smaller brother, which leads into the theater. The name comes out of it as a pointer
 * or the keyboard comes near; isNamed: it is there always, on the large one. The rest is the button's (useTheater, `way`).
 */
export function TheaterSign({ talk, isNamed = false, ...button }) {
  const { theater } = useTalksContext().words;
  return (
    <button type="button" {...button} className={cx('theater-sign t-meta', isNamed && 'theater-sign--named')} aria-label={`${theater.watch}: ${talk.title}`}>
      <TheaterIcon />
      <span className="theater-sign__name">
        <span>{theater.name}</span>
      </span>
    </button>
  );
}
