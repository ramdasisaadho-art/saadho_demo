import { Colophon } from '#components/articles/look/FolioEnd.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import './petal-end.css';

/** The site's end (articles/look/FolioEnd.jsx) in the middle, its lotus open under a spot of gold. */
export const PetalEnd = (props) => <Colophon {...props} look="petal" as="t-title" under={<Ornament name="dot" className="colophon__sun" />} />;
