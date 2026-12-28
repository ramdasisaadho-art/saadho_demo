import { FilmDark } from '#components/talks/FilmDark.jsx';
import './film-comes.css';

/* Other ways for a video to come up out of its picture in the theater, in place of the page's own dark (components/talks/FilmDark.jsx) */
export const FilmSoft = () => <FilmDark className="film-dark--soft" />;
export const FilmMelts = () => <span className="film-melts" data-part="film" />;
