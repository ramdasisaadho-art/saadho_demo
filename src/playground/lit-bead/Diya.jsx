import { Ornament } from '#components/icons/Ornament.jsx';
import { BeadRow } from '#sections/parts/list/find/BeadRow.jsx';
import { Close } from '../tools/shared/Close.jsx';
import './diya.css';

/** A lamp is lit in it: the bead opens to both sides, and in the room that makes a small flame stands on one side of the word
    and the × on the other, so the word stays in the middle. The others give way as one. */
const Lamp = () => (
  <>
    <span className="diya__glass" aria-hidden="true" />
    <Ornament name="flame" className="diya__flame" />
    <Close />
  </>
);
const LOOK = { className: 'diyas', Light: Lamp };

/** Its props: BeadRow */
export const Diya = (props) => <BeadRow {...props} look={LOOK} />;
