import { Button } from '#components/Button.jsx';
import { WordButton } from '../read/sheet/WordButton.jsx';
import { useTalksContext } from '../TalksContext.js';
import { TheaterIcon } from './TheaterIcon.jsx';
import './under-film.css';

/** Under a film that plays in its card: on into the theater, with its sign, and "Read on" (readOn: another word for it). way: useTheater's;
    onRead: turns the card, where what is told of it doesn't stand there already;  readRef: a ref for its button */
export function UnderFilm({ talk, way, onRead, readRef, readOn }) {
  const { theater, read } = useTalksContext().words;
  return (
    <div className="under-film">
      <Button {...way} variant="tint" size="sm" plain icon={<TheaterIcon />}>
        {theater.goOn}
        <span className="visually-hidden">: {talk.title}</span>
      </Button>
      {onRead && (
        <WordButton ref={readRef} onClick={onRead}>
          {readOn ?? read.readOn}
          <span className="visually-hidden">: {talk.title}</span>
        </WordButton>
      )}
    </div>
  );
}

/** The same at the foot of the opened card, beside the way to the talk's page: the sign and one word. */
export function TheaterAtFoot({ talk, way }) {
  const { theater } = useTalksContext().words;
  return (
    <WordButton {...way} className="theater-at-foot" icon={<TheaterIcon />} aria-label={`${theater.watch}: ${talk.title}`}>
      {theater.name}
    </WordButton>
  );
}
