import { useRef } from 'react';
import { SearchField } from '#sections/parts/list/find/SearchField.jsx';
import { SubjectWords } from '#sections/parts/list/find/SubjectWords.jsx';
import { useInSight } from '#sections/parts/list/find/useInSight.js';
import './articles-find.css';

/**
 * How an article is found, in the dark of the page's head: the search, and under it the subjects that have an article, the
 * largest first. A subject pressed again is let go. It is made of the talks' own parts.
 * words, search, subjects: `find` of useArticlesFind.js
 */
export function ArticlesFind({ words, search, subjects }) {
  const field = useRef(null);
  const row = useRef(null);
  useInSight(row, subjects.filter(({ on }) => on).map(({ key }) => key).join());
  const stop = () => {
    search.stop();
    field.current.focus();
  };
  return (
    <div className="articles-find" data-part="find">
      <SearchField ref={field} words={words} search={search} open={Boolean(search.q)} onClose={stop} className="articles-find__field" />
      <nav className="articles-find__subjects no-bar" aria-label={words.subjects} ref={row}>
        <SubjectWords subjects={subjects} role="t-body-s" ink closes />
      </nav>
    </div>
  );
}
