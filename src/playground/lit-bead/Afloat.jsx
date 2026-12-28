import { useRef } from 'react';
import { BeadRow } from '#sections/parts/list/find/BeadRow.jsx';
import { useWhere } from './useWhere.js';
import './afloat.css';

/** The words lie along one stretch of dark water, and one light floats on it: it drifts to the word that is chosen, and each
    word it passes under turns dark in it for that while. No ×: it is one light, and a press where it lies sinks it. */
const Water = () => (
  <>
    <span className="afloat__water" />
    <span className="afloat__glow"><span className="afloat__light" /></span>
  </>
);
const LOOK = { className: 'floats', Light: () => null, Under: Water };

/** Its props: BeadRow */
export function Afloat(props) {
  const row = useRef(null);
  useWhere(row, `${props.last ?? props.beads.find(({ isLit }) => isLit)?.key}`);
  return <BeadRow {...props} look={LOOK} ref={row} />;
}
