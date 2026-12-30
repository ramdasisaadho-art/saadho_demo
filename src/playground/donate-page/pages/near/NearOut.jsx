import { cx } from '#lib/cx.js';
import { NearCut } from './NearCut.jsx';
import './near-out.css';

const shape = ([x0, y0, x1, y1], ratio) => ({ '--x0': x0, '--y0': y0, '--w': +(x1 - x0).toFixed(4), '--h': +(y1 - y0).toFixed(4), '--shape': +(((x1 - x0) * ratio) / (y1 - y0)).toFixed(4) });

/**
 * A photograph whose people come forward as one scrolls to it: they grow from where they sit, and step a little over its upper edge. All else of it stays where it is.
 * photo: the photograph (photos.js);  cut: its people (cuts.js), and in `cut.front` whoever sits before them;  frame: the piece of the photograph that is shown, in shares of it, as a cut's `box`
 * How far they come: --near-out-grow, and what decides when: --near-out-line, the name of a view timeline round it (its own else)
 */
export function NearOut({ photo, cut, frame, className }) {
  return (
    <div className={cx('near-out', className)} style={shape(frame, cut.ratio)}>
      <div className="near-out__ground">
        <div className="near-out__whole">
          <img className="near-out__photo" src={photo.src} alt={photo.alt} loading="lazy" decoding="async" draggable="false" />
        </div>
      </div>
      <div className="near-out__people">
        <div className="near-out__whole near-out__whole--comes"><NearCut cut={cut} /></div>
        {cut.front && <div className="near-out__whole"><NearCut cut={cut.front} /></div>}
      </div>
    </div>
  );
}
