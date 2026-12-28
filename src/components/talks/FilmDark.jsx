import { cx } from '#lib/cx.js';
import './film-dark.css';

/** The dark between a film's still and its player: in the theater the still's light goes down before the film comes, as in a cinema. It follows the
    classes of the film and of the theater. className: another dark (a study's) */
export const FilmDark = ({ className }) => <span className={cx('film-dark', className)} data-part="film" />;
