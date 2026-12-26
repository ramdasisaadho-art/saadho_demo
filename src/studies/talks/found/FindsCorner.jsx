import { CardCorner } from './CardCorner.jsx';
import { FoundFilms } from './FoundFilms.jsx';

/** What is found as films in a grid, each saying why it is here under its title, and opening in its own place
    (CardCorner.jsx). Its props: src/sections/Talks/found/README.md */
export const FindsCorner = (props) => <FoundFilms {...props} Card={CardCorner} className="finds-corner" />;
FindsCorner.saysSubjects = true;
// Whole rows, of two and of three
FindsCorner.few = () => 12;
