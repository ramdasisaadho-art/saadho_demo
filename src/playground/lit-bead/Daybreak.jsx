import valley from '#assets/paintings/valley-at-dusk.webp?url';
import { BeadRow } from '#sections/parts/list/find/BeadRow.jsx';
import './daybreak.css';

/** The sun comes up in it: the painting's own light wells up from the bead's foot and fills it, and as it passes the
    word turns from the night's cream to the night's own dark. No ×: what rose sets again. */
const Sky = () => (
  <>
    <span className="daybreak__glass" aria-hidden="true" />
    <span className="daybreak__sky" aria-hidden="true" style={{ '--valley': `url("${valley}")` }} />
  </>
);
const LOOK = { className: 'daybreaks', Light: Sky };

/** Its props: BeadRow */
export const Daybreak = (props) => <BeadRow {...props} look={LOOK} />;
