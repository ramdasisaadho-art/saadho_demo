import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import { CAUSES, SLIDES } from './photos.js';
import { cutOf } from './WalkFrame.jsx';
import './walk-stage.css';

// All that the form can be opened with, so that none has to be fetched as the paper opens
const ALL = [...new Set([...Object.values(SLIDES), ...Object.values(CAUSES)])];

/**
 * The large photograph on the sheet, of what one gives to: it lies on the paper itself (UnfoldSheet's `ground`). Another cause, and it changes
 * by light. Only for the eye.
 * ref:      what grows out of the page's frame
 * band:     how high it is on a phone: 'high' | 'low'
 * isAtRest: the sheet is open: from here on it grows and shrinks along with the paper
 */
export function WalkStage({ ref, shown, band, isAtRest }) {
  return (
    <div className="dana-walk-stage__ground" aria-hidden="true">
      <div ref={ref} className="dana-walk-stage" data-band={band} data-glides={isAtRest || undefined} data-stay data-rise>
        {ALL.map((photo) => (
          <span key={photo.name} className={cx('dana-walk-stage__photo', photo === shown && 'is-shown')}>
            <Photo photo={photo} style={cutOf(photo)} eager />
          </span>
        ))}
      </div>
      {/* On a phone the cross and the grip lie on the photograph: a little paper under them */}
      <span className="dana-walk-stage__chip" data-stay data-rise />
      <span className="dana-walk-stage__chip dana-walk-stage__chip--grip" data-stay data-rise />
    </div>
  );
}
