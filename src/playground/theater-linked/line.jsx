import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { words } from '../tools/shared/theater/talks.js';
import './line.css';

/** "Theater" at the end of the small line under the title; as the video plays, "Go on in the theater". Nothing stands behind it that would
    be moved, so it is only as long as what it says. */
export const wordInLine = ({ talk, isOn, enter, way }) => (
  <WordButton ref={way} className="in-line" icon={<TheaterIcon />} onClick={enter} aria-label={`${isOn ? words.theater.goOn : words.theater.watch}: ${talk.title}`}>
    <span key={isOn ? 'on' : 'in'} className="in-line__says">
      {isOn ? words.theater.goOn : words.theater.name}
    </span>
  </WordButton>
);

/** The word is there on the closed row as on the open one. */
export const line = {
  name: 'line',
  near: { open: '.in-line', closed: '.in-line' },
  isStraight: true,
  draw: (given) => ({ line: wordInLine(given) }),
};
