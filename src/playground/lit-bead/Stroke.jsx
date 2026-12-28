import { BeadRow } from '#sections/parts/list/find/BeadRow.jsx';
import { Close } from '../tools/shared/Close.jsx';
import front from './stroke-front.svg?url';
import light from './stroke-light.svg?url';
import night from './stroke-night.svg?url';
import './stroke.css';

/** Each word lies on a stroke of the brush in the night's colour; lit, one stroke of gold is laid over it, left to right.
    A small × at its end, in room every bead has. */
const Paint = () => (
  <>
    <span className="stroke__night" aria-hidden="true" style={{ '--shape': `url("${night}")` }} />
    <span className="stroke__light" aria-hidden="true" style={{ '--shape': `url("${light}")`, '--front': `url("${front}")` }} />
    <Close />
  </>
);
const LOOK = { className: 'strokes', Light: Paint };

/** Its props: BeadRow */
export const Stroke = (props) => <BeadRow {...props} look={LOOK} />;
