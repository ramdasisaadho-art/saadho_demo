import { cx } from '#lib/cx.js';
import { UnderFilm } from '#components/talks/theater/UnderFilm.jsx';
import { FaceFirst } from './FaceFirst.jsx';
import './face-says.css';

/**
 * What stands under the title of a closed card: the first lines of what the talk tells, and while its film plays, in their place and no
 * higher, the ways on from there. way: useTheater's; without one the first lines stay
 * first: other lines than those (found/useWayFound.jsx);  readOn: what the second of the ways is called, if not "Read on"
 */
export function FaceSays({ face, way, first = <FaceFirst face={face} />, readOn }) {
  if (!way) return first;
  const { talk, isOpen, turn, playing } = face;
  const { isOn } = playing;
  return (
    <div className={cx('face-says', isOn && 'is-on-film')}>
      <div className="face-says__first" inert={isOn}>
        {first}
      </div>
      <div className="face-says__ways" inert={!isOn || isOpen}>
        <UnderFilm talk={talk} way={{ ...way, ref: isOn && !isOpen ? way.ref : undefined }} onRead={turn} readRef={face.doorOn} readOn={readOn} />
      </div>
    </div>
  );
}
