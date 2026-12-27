import { cx } from '#lib/cx.js';
import { SAYS } from './talks.js';
import { TheaterIcon } from './TheaterIcon.jsx';
import { AtFoot, UnderFilm } from './UnderFilm.jsx';
import './signs.css';

/** Beside the play sign its smaller brother, which leads into the theater. The newest talk, large, has its name written on it; on
    the others the name comes out of it as a pointer comes near. */
function Beside({ enter, way, isLead, talk }) {
  return (
    <button type="button" ref={way} className={cx('signs__way t-meta', isLead && 'signs__way--named')} aria-label={`${SAYS.watch}: ${talk.title}`} onClick={enter}>
      <TheaterIcon />
      <span className="signs__name">
        <span>{SAYS.theater}</span>
      </span>
    </button>
  );
}

export const signs = { name: 'signs', near: '.signs__way', On: Beside, Under: UnderFilm, Foot: AtFoot };
