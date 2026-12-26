import valley from '#assets/paintings/valley-at-dusk.webp?url';
import { Frame, LastFrame } from './Frame.jsx';
import { Row } from './Row.jsx';
import './daybreak.css';

/** The sun comes up in it: the painting's own light wells up from the bead's foot and fills it, and as it passes the
    word turns from the night's cream to the night's own dark. No ×: what rose sets again. */
const Bead = (props) => <Frame {...props} look="daybreak"><Sky /></Frame>;
const Last = (props) => <LastFrame {...props} look="daybreak"><Sky /></LastFrame>;

const Sky = () => (
  <>
    <span className="daybreak__glass" aria-hidden="true" />
    <span className="daybreak__sky" aria-hidden="true" style={{ '--valley': `url("${valley}")` }} />
  </>
);

/** Its props: Row.jsx */
export const Daybreak = (props) => <Row {...props} {...{ Bead, Last }} />;
