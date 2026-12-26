import front from './stroke-front.svg?url';
import light from './stroke-light.svg?url';
import night from './stroke-night.svg?url';
import { Frame, LastFrame } from './Frame.jsx';
import { Row } from './Row.jsx';
import './stroke.css';

/** Each word lies on a stroke of the brush in the night's colour; lit, one stroke of gold is laid over it, left to right.
    A small × at its end, in room every bead has. */
const Bead = (props) => <Frame {...props} look="stroke" hasClose><Paint /></Frame>;
const Last = (props) => <LastFrame {...props} look="stroke"><Paint /></LastFrame>;

const Paint = () => (
  <>
    <span className="stroke__night" aria-hidden="true" style={{ '--shape': `url("${night}")` }} />
    <span className="stroke__light" aria-hidden="true" style={{ '--shape': `url("${light}")`, '--front': `url("${front}")` }} />
  </>
);

/** Its props: Row.jsx */
export const Stroke = (props) => <Row {...props} {...{ Bead, Last }} look="strokes" />;
