import { Frame, LastFrame } from './Frame.jsx';
import { Row } from './Row.jsx';
import './thread.css';

/** The beads are strung on one gold thread, and it is wound round the one that is lit. Chosen anew, it runs along the row
    from rim to rim, through those between. No ×: the thread is let go where it was wound. */
const Bead = (props) => <Frame {...props} look="thread"><Rim /></Frame>;
const Last = (props) => <LastFrame {...props} look="thread"><Rim /></LastFrame>;

const Rim = () => (
  <>
    <span className="thread__glass" aria-hidden="true" />
    <span className="thread__rim" aria-hidden="true" />
  </>
);

/** Its props: Row.jsx */
export const Thread = (props) => <Row {...props} {...{ Bead, Last }} look="threads" />;
