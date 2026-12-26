import { Ornament } from '#components/icons/Ornament.jsx';
import { Frame, LastFrame } from './Frame.jsx';
import { Row } from './Row.jsx';
import './diya.css';

/** A lamp is lit in it: the bead opens to both sides, and in the room that makes a small flame stands on one side of the word
    and the × on the other, so the word stays in the middle. The others give way as one. */
const Bead = (props) => <Frame {...props} look="diya" hasClose><Lamp /></Frame>;
const Last = (props) => <LastFrame {...props} look="diya"><Lamp /></LastFrame>;

const Lamp = () => (
  <>
    <span className="diya__glass" aria-hidden="true" />
    <Ornament name="flame" className="diya__flame" />
  </>
);

/** Its props: Row.jsx */
export const Diya = (props) => <Row {...props} {...{ Bead, Last }} look="diyas" />;
