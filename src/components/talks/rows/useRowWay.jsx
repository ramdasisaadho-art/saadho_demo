import { cx } from '#lib/cx.js';
import { TheaterSign } from '../theater/TheaterSign.jsx';
import { UnderFilm } from '../theater/UnderFilm.jsx';
import { useTheater } from '../theater/useTheater.jsx';
import { usePlaying } from '../usePlaying.js';
import './row-way.css';

/**
 * How a talk is watched in its row (TalkOpening, `useWay`): where it stands, or in the theater. It begins on the open row, and one comes back to that
 * one: gone forward to again with the row folded, it opens first.
 */
export function useRowWay({ talk, isOpen, open, box }) {
  const playing = usePlaying(talk);
  const { film } = playing;
  const theater = useTheater({ talk, playing, from: film.from, box, card: { goesIn: () => isOpen || open() } });
  if (!theater) return { film };
  return { film, ...waysOnRow({ talk, isOpen, isOn: playing.isOn }, theater), isUp: theater.isUp, theater: theater.drawn };
}

/**
 * What of it is drawn on the row, where the theater is known, as { to, ref } (useTheater): a folded row says nothing of it. The open one has the
 * list's sign beside play, named, and while the video plays the way on stands in the place of its small line.
 */
export function waysOnRow({ talk, isOpen, isOn }, { to, ref }) {
  return {
    sign: <TheaterSign talk={talk} isNamed {...to()} ref={isOpen && !isOn ? ref : undefined} inert={isOn} />,
    under: (line) => (
      <div className={cx('row-way', isOpen && 'is-open', isOpen && isOn && 'is-on-film')}>
        <div className="row-way__line">{line}</div>
        <div className="row-way__on" inert={!isOn}>
          <UnderFilm talk={talk} way={{ ...to(), ref: isOn ? ref : undefined }} />
        </div>
      </div>
    ),
  };
}
