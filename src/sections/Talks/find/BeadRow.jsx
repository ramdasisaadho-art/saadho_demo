import { useEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { arrowsAlong } from './arrowsAlong.js';
import { Bead, CloseBead, LastBead } from './Bead.jsx';
import { useLightGoes } from './useLightGoes.js';
import './bead-row.css';

/**
 * Subjects on one row of beads, one of them lit; the last opens every subject, and carries the one that was chosen
 * there. As the light goes from one bead to another it is seen to pass behind those between. Where there is no room
 * the row slides sideways, and the lit bead stays in sight at its edge; where that is the last, the others slide
 * beside it.
 * beads:    [{ key, name, link, isLit, isPale, opens }];  last: the name on the last bead, null at rest
 * hasLast:  whether there is a last bead
 * close:    { label, onClick }: the row is what another has turned into, and the × that turns it back is its last. It stays
 *           in sight where the others slide
 * away:     it has turned into another, which stands in its place;  className, ref: the whole's
 * every, onOpen, onLetGo, takeOff, inPlace, light: Bead.jsx
 */
export function BeadRow({ beads, last, hasLast = true, every, onOpen, onLetGo, takeOff, inPlace, light, close, away, className, ref }) {
  const row = useRef(null);
  const lit = last ? 'last' : (beads.find(({ isLit }) => isLit)?.key ?? null);
  useLightGoes(row, `${lit}|${last ?? ''}`);
  // The open place, in a row that slides: so its neighbours are seen too, and can be pressed
  const opened = close && !away ? lit : null;
  useEffect(() => {
    const one = opened && row.current.querySelector('li[data-lit]');
    if (!one) return;
    const slides = one.parentElement;
    slides.scrollTo({ left: one.offsetLeft - (slides.clientWidth - one.offsetWidth) / 2, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, [opened]);
  // What was pressed is gone: the keyboard goes on to the word it stood on
  const letGoLast = (e) => {
    const { currentTarget, detail } = e;
    onLetGo(e);
    if (!detail) currentTarget.previousElementSibling.focus({ preventScroll: true });
  };
  return (
    <div className={cx('bead-room', close && 'bead-room--opened', className)} data-away={away || undefined} inert={away} ref={ref}>
      <div className="bead-row" ref={row} data-last={last || close ? 'lit' : undefined} onKeyDown={arrowsAlong}>
        <span className="bead-row__light" aria-hidden="true" />
        <ul className="bead-row__beads">
          {beads.map(({ key, ...bead }) => (
            <li key={key} data-lit={bead.isLit || undefined}>
              <Bead {...bead} {...{ onLetGo, takeOff, light }} />
            </li>
          ))}
        </ul>
        {close && (
          <div className="bead-row__last">
            <CloseBead {...close} />
          </div>
        )}
        {hasLast && !close && (
          <div className="bead-row__last">
            {/* Its room at rest, where the row has more: so the others stay where they are, whatever it carries */}
            <span className="bead-row__room bead bead--last t-body-s" aria-hidden="true">
              <span className="bead__open">{every}<span className="bead-row__sign" /></span>
            </span>
            <LastBead {...{ every, onOpen, takeOff, inPlace, light }} name={last} onLetGo={letGoLast} />
          </div>
        )}
      </div>
    </div>
  );
}
