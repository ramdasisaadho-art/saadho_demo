import { waysOnRow } from '#components/talks/rows/useRowWay.jsx';
import { TheaterIcon } from '#components/talks/theater/TheaterIcon.jsx';
import { words } from '../tools/shared/theater/talks.js';
import './picture.css';

/** On the closed row the small picture leads there, and the words beside it open the row. The open one has the list's sign beside play. */
export const picture = {
  name: 'picture',
  near: { open: '.theater-sign', closed: '.row-picture' },
  isStraight: true,
  draw: (given) => {
    const { talk, isOn, isOpen, enter, way } = given;
    return {
      over: (
        <button type="button" className="row-picture t-meta" ref={isOpen || isOn ? undefined : way} inert={isOpen} onClick={enter} aria-label={`${words.theater.watch}: ${talk.title}`}>
          <span className="row-picture__sign">
            <TheaterIcon />
          </span>
          <span className="row-picture__name">{words.theater.name}</span>
        </button>
      ),
      ...waysOnRow(given, { to: () => ({ onClick: enter }), ref: way }),
    };
  },
};
