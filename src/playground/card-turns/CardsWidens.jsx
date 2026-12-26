import { placesInTwo } from './placesInTwo.js';
import { Turning } from './Turning.jsx';
import './cards-widens.css';

/** Two beside each other. The film widens from its outer corner over both places and its foot pushes its words down;
    what was asked comes beside them. It is as large then as a film that plays, so it can play with nothing moved. Props: Turning. */
export const CardsWidens = (props) => <Turning design="widens" styleOf={placesInTwo} {...props} />;
