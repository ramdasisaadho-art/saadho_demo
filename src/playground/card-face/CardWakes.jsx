import { LinesIcon } from '#components/icons/LinesIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { beginsWith, langOf, lengthInWords, monthOf, say, timeOf } from '#lib/talks/tell.js';
import { FaceCard, FaceTitle } from '#sections/Talks/card/FaceCard.jsx';
import { FaceRises } from '#sections/Talks/card/FaceRises.jsx';
import { useFace } from '#sections/Talks/card/useFace.js';
import { useMiddle } from './useMiddle.js';
import './card-wakes.css';

/**
 * It wakes. At rest a picture and its name, and on the picture two round signs: one plays it, the other tells what it is
 * about. As one comes near, the second draws out along the picture's foot, and on it stands what was asked.
 */
export function CardWakes(props) {
  const { words } = useTalksContext();
  const face = useFace(props);
  useMiddle(face.card);
  const { talk, isOpen, turn, door, film } = face;
  const first = beginsWith(talk);
  return (
    <FaceCard design="wakes" face={face} soon={props.soon}>
      <button type="button" className="card-wakes__door t-meta" ref={door} inert={isOpen} aria-expanded={isOpen} onClick={turn}>
        <span className="card-wakes__ribbon">
          <span className="card-wakes__asked" lang={langOf(first)}>
            {first}
          </span>
        </span>
        <span className="card-wakes__disc">
          <LinesIcon />
        </span>
        <span className="visually-hidden">: {talk.title}</span>
      </button>
      <FaceRises face={face} tells={{ dated: false }}>
        <FaceTitle talk={talk} />
        <p className="card-wakes__when t-meta">
          {film.done ? say(words.talk.goOnFrom, { time: timeOf(film.from) }) : lengthInWords(talk.seconds, words.list)} · {monthOf(talk.published)}
        </p>
      </FaceRises>
    </FaceCard>
  );
}
