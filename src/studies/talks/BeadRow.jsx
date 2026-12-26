import { useRef } from 'react';
import { arrowsAlong } from './arrowsAlong.js';
import { Bead, LastBead } from './Bead.jsx';
import { useLightGoes } from './useLightGoes.js';
import './bead-row.css';

/**
 * Subjects on one row of beads, one of them lit; the last opens every subject, and carries the one that was chosen
 * there. As the light goes from one bead to another it is seen to pass behind those between. Where there is no room
 * the row slides sideways, and the lit bead stays in sight at its edge; where that is the last, the others slide
 * beside it.
 * beads:    [{ key, name, link, isLit, isPale }];  last: the name on the last bead, null at rest
 * hasLast:  whether there is a last bead
 * every, onOpen, onLetGo, takeOff, light: Bead.jsx
 */
export function BeadRow({ beads, last, hasLast = true, every, onOpen, onLetGo, takeOff, light }) {
  const row = useRef(null);
  const lit = last ? 'last' : (beads.find(({ isLit }) => isLit)?.key ?? null);
  useLightGoes(row, `${lit}|${last ?? ''}`);
  // What was pressed is gone: the keyboard goes on to the word it stood on
  const letGoLast = (e) => {
    const { currentTarget, detail } = e;
    onLetGo(e);
    if (!detail) currentTarget.previousElementSibling.focus({ preventScroll: true });
  };
  return (
    <div className="bead-room">
      <div className="bead-row" ref={row} data-last={last ? 'lit' : undefined} onKeyDown={arrowsAlong}>
        <span className="bead-row__light" aria-hidden="true" />
        <ul className="bead-row__beads">
          {beads.map(({ key, ...bead }) => (
            <li key={key} data-lit={bead.isLit || undefined}>
              <Bead {...bead} {...{ onLetGo, takeOff, light }} />
            </li>
          ))}
        </ul>
        {hasLast && (
          <div className="bead-row__last">
            {/* Its room at rest, where the row has more: so the others stay where they are, whatever it carries */}
            <span className="bead-row__room bead bead--last t-body-s" aria-hidden="true">
              <span className="bead__open">{every}<span className="bead-row__sign" /></span>
            </span>
            <LastBead {...{ every, onOpen, takeOff, light }} name={last} onLetGo={letGoLast} />
          </div>
        )}
      </div>
    </div>
  );
}
