import { Button } from '#components/Button.jsx';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { SAYS, words } from './talks.js';
import { TheaterIcon } from './TheaterIcon.jsx';
import './under-film.css';

/** Under the video while it plays on the card: the way over into the theater, with its sign, and "Read on" where it was.
    quiet: words alone, no button round them */
export function UnderFilm({ enter, way, readOn, talk, quiet = false }) {
  const name = (
    <>
      {SAYS.goOn}
      <span className="visually-hidden">: {talk.title}</span>
    </>
  );
  return (
    <div className="under-video">
      {quiet ? (
        <WordButton ref={way} className="under-video__quiet" icon={<TheaterIcon />} onClick={enter}>{name}</WordButton>
      ) : (
        <Button ref={way} variant="tint" size="sm" plain icon={<TheaterIcon />} onClick={enter}>{name}</Button>
      )}
      <WordButton className="under-video__read" onClick={readOn}>{words.read.readOn}</WordButton>
    </div>
  );
}

/** The same at the foot of the opened card: a sign and one word. */
export const AtFoot = ({ enter, talk }) => (
  <WordButton className="at-foot" icon={<TheaterIcon />} onClick={enter}>
    {SAYS.theater}
    <span className="visually-hidden">: {talk.title}</span>
  </WordButton>
);
