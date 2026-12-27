import { Button } from '#components/Button.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { WordButton } from '#components/talks/read/sheet/WordButton.jsx';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { UnderFilm } from '#components/talks/theater/UnderFilm.jsx';
import { cx } from '#lib/cx.js';
import { SAYS } from './says.js';
import './pair.css';

/** The two ways of watching said in words, one under the other's picture: "Watch here" and "In the theater". Nothing lies on the picture. */
export const pair = {
  name: 'pair',
  near: { open: '.two-ways .word-button' },
  draw: ({ talk, film, isOn, isOpen, enter, way }) => ({
    under: (line) => (
      <>
        {line}
        {isOpen && (
          <div className={cx('two-ways', isOn && 'is-on-film')}>
            <div className="two-ways__both" inert={isOn}>
              <Button variant="tint" size="sm" plain icon={<PlayIcon />} onClick={() => film.film.play()}>
                {SAYS.here}
                <span className="visually-hidden">: {talk.title}</span>
              </Button>
              <WordButton ref={isOn ? undefined : way} icon={<TheaterIcon />} onClick={enter}>
                {SAYS.there}
                <span className="visually-hidden">: {talk.title}</span>
              </WordButton>
            </div>
            <div className="two-ways__on" inert={!isOn}>
              <UnderFilm talk={talk} way={{ ref: isOn ? way : undefined, onClick: enter }} />
            </div>
          </div>
        )}
      </>
    ),
  }),
};
