import { SAYS } from './talks.js';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { AtFoot } from './signs.jsx';
import { UnderFilm } from './UnderFilm.jsx';
import './picture.css';

/** The still itself leads into the theater; only the round sign in its corner plays the video where it stands. */
function Whole({ enter, way, talk }) {
  return (
    <>
      <button type="button" ref={way} className="picture-way" onClick={enter}>
        <span className="visually-hidden">
          {SAYS.watch}: {talk.title}
        </span>
      </button>
      <span className="picture-way__falls" aria-hidden="true">
        <span className="picture-way__says t-meta">
          <TheaterIcon />
          {SAYS.watch}
        </span>
      </span>
      <span className="picture-way__here t-meta" aria-hidden="true">{SAYS.here}</span>
    </>
  );
}

export const picture = { name: 'picture', near: '.picture-way', opens: 'card', On: Whole, Under: UnderFilm, Foot: AtFoot };
