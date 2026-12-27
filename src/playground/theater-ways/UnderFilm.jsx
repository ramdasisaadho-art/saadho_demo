import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { words } from '../tools/shared/theater/talks.js';
import { SAYS } from './talks.js';
import './under-film.css';

/** Under the video while it plays on the card, in words alone: the way over into the theater, and "Read on" where it was. */
export const UnderFilm = ({ enter, way, readOn, talk }) => (
  <div className="under-video">
    <WordButton ref={way} icon={<TheaterIcon />} onClick={enter}>
      {SAYS.goOn}
      <span className="visually-hidden">: {talk.title}</span>
    </WordButton>
    <WordButton onClick={readOn}>{words.read.readOn}</WordButton>
  </div>
);
