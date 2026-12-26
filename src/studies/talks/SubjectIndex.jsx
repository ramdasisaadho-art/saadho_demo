import { SubjectList } from '#components/talks/SubjectList.jsx';
import { inPlaces } from '#sections/Talks/find/inPlaces.js';
import './subject-index.css';

/**
 * Every subject on the bare paper, a line to each topic, its tags beside it, like the last pages of a book: in the
 * order of the five places, the reader's own list before them.
 * topics: the head's `index`, saved: its own, their links as they are to be here;  places: `places` in talks.yaml
 */
export const SubjectIndex = ({ topics, saved, places }) => <SubjectList rows tagLinks saved={saved} topics={inPlaces(topics, places.map(({ subjects }) => subjects))} className="subject-index" />;
