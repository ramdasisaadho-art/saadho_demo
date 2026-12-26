import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { arrowsAlong } from './arrowsAlong.js';
import { Bead, CloseSign, LastBead } from './Bead.jsx';
import { STRUNG } from './BeadThread.jsx';
import { useGoes } from './useGoes.js';
import { useInSight } from './useInSight.js';
import { useLastComes } from './useLastComes.js';
import './bead-row.css';

/**
 * Subjects on one row of beads, one of them lit; the last opens every subject, and carries the one that was chosen
 * there. Where there is no room the row slides sideways, and brings what is lit into sight.
 * beads:    [{ key, name, link, isLit, isPale, opens }];  last: the name on the last bead, null at rest
 * hasLast:  whether the last bead is there at rest too; else it comes with its subject, and goes with it
 * close:    { label, onClick }: the row is what another has turned into, and an × beside it turns it back. It stays in sight
 *           where the beads slide, and has no last bead
 * away:     it has turned into another, which stands in its place;  ref: the whole's
 * every, onOpen, onLetGo, takeOff, inPlace: Bead.jsx
 * look:     how a bead is lit, and what the row does with it: { className, style, Light: what lies under each word,
 *           Under: what lies under them all }. The playground has others (lit-bead, subject-beads)
 *
 * It says where the light is, for a light that goes from one to another: --at, the lit one's place in the row (0, 1, 2…;
 * the last there was, once it is out), and each bead's own, --i; data-goes and --far (useGoes.js). As the page comes
 * there is no data-goes: all is as it is to be, and nothing is played.
 */
export function BeadRow({ beads, last = null, hasLast = true, every, onOpen, onLetGo, takeOff, inPlace, close, away, look = STRUNG, ref }) {
  const { className, style, Light, Under } = look;
  const row = useRef(null);
  const place = useRef(null);
  const lit = last ? beads.length : beads.findIndex(({ isLit }) => isLit);
  const { at, goes, far } = useGoes(row, lit);
  const { isShown, isLeaving, said } = useLastComes(place, !close && (hasLast || Boolean(last)), last);
  // An open place goes to the middle, so its neighbours are seen too, and can be pressed
  useInSight(row, `${lit}|${last ?? ''}`, { isMiddle: Boolean(close) });
  // What was pressed is gone: the keyboard goes on to the word it stood on
  const letGoLast = (e) => {
    const { currentTarget, detail } = e;
    onLetGo(e);
    if (!detail) currentTarget.previousElementSibling.focus({ preventScroll: true });
  };
  return (
    <div className={cx('bead-room', close && 'bead-room--opened', className)} data-away={away || undefined} inert={away} data-goes={goes} style={{ ...style, '--at': at, '--far': far }} onKeyDown={arrowsAlong} ref={ref}>
      <div className="bead-row" ref={row}>
        <ul className="bead-row__beads">
          {Under && <li className="bead-row__under" aria-hidden="true"><Under /></li>}
          {beads.map(({ key, ...bead }, i) => (
            <li key={key} className="bead-row__one" style={{ '--i': i }} data-lit={bead.isLit || undefined}>
              <Bead {...bead} {...{ onLetGo, takeOff, Light }} />
            </li>
          ))}
          {isShown && (
            <li ref={place} className="bead-row__one bead-row__last" style={{ '--i': beads.length }} data-lit={last ? '' : undefined} inert={isLeaving}>
              <LastBead {...{ every, onOpen, takeOff, inPlace, isLeaving, Light }} name={isLeaving ? said : last} onLetGo={letGoLast} />
            </li>
          )}
        </ul>
      </div>
      {close && <CloseSign {...close} />}
    </div>
  );
}
