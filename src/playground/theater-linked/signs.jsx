import { TheaterSign } from '#components/talks/theater/TheaterSign.jsx';
import { UnderFilm } from '#components/talks/theater/UnderFilm.jsx';
import './signs.css';

/** Under a video that plays, in the place of its length and day: "Go on in the theater", as in the list. For versions whose way is on the still. */
export const goesOnUnder = ({ talk, isOn, isOpen, enter, way }) => (line) => (
  <div className={isOn && isOpen ? 'on-from-row is-on-film' : 'on-from-row'}>
    {line}
    <div className="on-from-row__way" inert={!isOn}>
      <UnderFilm talk={talk} way={{ ref: isOn ? way : undefined, onClick: enter }} />
    </div>
  </div>
);

/** On the open row's still, beside play: the list's own sign, named as it is on the newest talk. */
export const signOnStill = ({ talk, isOn, isOpen, enter, way }) => <TheaterSign talk={talk} isNamed ref={isOn || !isOpen ? undefined : way} inert={isOn} onClick={enter} />;

/** As the list has it: nothing on a closed row, the second sign beside play on an open one. */
export const signs = {
  name: 'signs',
  near: { open: '.theater-sign' },
  draw: (given) => ({ sign: signOnStill(given), under: goesOnUnder(given) }),
};
