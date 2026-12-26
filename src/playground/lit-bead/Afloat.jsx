import { Frame, LastFrame } from './Frame.jsx';
import { Row } from './Row.jsx';
import './afloat.css';

/** The words lie along one stretch of dark water, and one light floats on it: it drifts to the word that is chosen, and each
    word it passes under turns dark in it for that while. No ×: it is one light, and a press where it lies sinks it. */
const Bead = (props) => <Frame {...props} look="afloat" />;
const Last = (props) => <LastFrame {...props} look="afloat" />;

const Water = () => (
  <>
    <span className="afloat__water" />
    <span className="afloat__glow"><span className="afloat__light" /></span>
  </>
);

/** Its props: Row.jsx */
export const Afloat = (props) => <Row {...props} {...{ Bead, Last }} look="floats" under={<Water />} isMeasured />;
