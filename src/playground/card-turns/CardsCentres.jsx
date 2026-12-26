import { OneAtATime } from './OneAtATime.jsx';
import { Turning } from './Turning.jsx';
import './cards-centres.css';

/** A quiet row, and its film goes to the middle and grows, and a title page is set under it, with one question at a time. Props: Turning. */
export const CardsCentres = (props) => <Turning design="centres" Asked={OneAtATime} asks={8} names {...props} />;
