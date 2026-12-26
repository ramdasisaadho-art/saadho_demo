import { useRef } from 'react';
import { arrowsAlong } from '#sections/Talks/find/arrowsAlong.js';
import { cx } from '#lib/cx.js';
import { useGoes } from './useGoes.js';
import { useLastComes } from './useLastComes.js';
import { useInSight } from './useInSight.js';
import { useWhere } from './useWhere.js';
import './row.css';

/**
 * Subjects on one row, one of them lit; the last opens every subject, and carries the one that was chosen there.
 * Where there is no room the row slides sideways, and brings what is lit into sight.
 * Bead, Last:  how each is drawn (Daybreak.jsx and the others)
 * look:        a class of the design's, for what it does with the row as a whole
 * under:       what lies under all of them
 * on:          'night', a dark painting, or 'paper'
 * beads:       [{ key, name, link, isLit, isPale }];  last: the name on the last bead, null at rest;  hasLast: whether there is one
 * every, onOpen, onLetGo, takeOff: Frame.jsx
 *
 * It says where the light is, for a design whose light goes from one to another: --at, the lit one's place in the row
 * (0, 1, 2…; the last there was, once it is out), and data-goes: 'up' where there was none, 'right', 'left', 'out'.
 * And each its own: --i. With isMeasured, also where each stands, in px (useWhere.js).
 */
export function Row({ Bead, Last, look, under, isMeasured, on = 'night', beads, last = null, hasLast = true, every, onOpen, onLetGo, takeOff }) {
  const row = useRef(null);
  const lit = last ? beads.length : beads.findIndex(({ isLit }) => isLit);
  const { at, goes } = useGoes(lit);
  useInSight(row, `${lit}${last ?? ''}`);
  const place = useRef(null);
  const { isShown, isLeaving, said } = useLastComes(place, hasLast, last);
  useWhere(row, `${lit}${last ?? ''}`, isMeasured);
  // What was pressed is gone: the keyboard goes on to the word it stood on
  const letGoLast = (e) => {
    const { currentTarget, detail } = e;
    onLetGo(e);
    if (!detail) currentTarget.previousElementSibling.focus({ preventScroll: true });
  };
  return (
    <div className={cx('lit-row', look)} data-on={on} data-goes={goes} style={{ '--at': at }} onKeyDown={arrowsAlong}>
      <div className="lit-row__slides" ref={row}>
        <ul className="lit-row__beads">
          {under && <li className="lit-row__under" aria-hidden="true">{under}</li>}
          {beads.map(({ key, ...bead }, i) => (
            <li key={key} className="lit-row__one" data-place="" style={{ '--i': i }} data-lit={bead.isLit || undefined}>
              <Bead {...bead} {...{ onLetGo, takeOff }} />
            </li>
          ))}
          {isShown && (
            <li ref={place} inert={isLeaving} className="lit-row__one lit-row__last" data-place="" style={{ '--i': beads.length }} data-lit={last ? '' : undefined}>
              {/* Its room at rest, where the row has more: so the others stay where they are, whatever it carries */}
              <span className="lit-row__room t-body-s" aria-hidden="true">{every}</span>
              <Last {...{ every, onOpen, takeOff, isLeaving }} name={isLeaving ? said : last} onLetGo={letGoLast} />
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
