import { Turning } from './Turning.jsx';
import './cards-draws.css';

/** The large film draws back to the right, and what was asked stands in the room it leaves; the words don't move. Props: Turning. */
export const CardsDraws = (props) => <Turning design="draws" asks={2} {...props} />;
