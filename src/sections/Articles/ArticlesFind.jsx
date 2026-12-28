import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { SearchField } from '#sections/Talks/find/SearchField.jsx';
import { SubjectWords } from '#sections/Talks/find/SubjectWords.jsx';
import { useInSight } from '#sections/Talks/find/useInSight.js';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import './articles-find.css';

/**
 * How an article is found: the search, the language beside it, and under them the subjects that have an article, the
 * largest first. A subject pressed again is let go. It is made of the talks' own parts, and stands on the page's paper or,
 * `onNight`, on a dark ground or a photo.
 * words, search, subjects, language, choose: `find` of useArticlesFind.js
 */
export function ArticlesFind({ words, search, subjects, language, choose, onNight = false, className }) {
  const field = useRef(null);
  const row = useRef(null);
  useInSight(row, subjects.filter(({ on }) => on).map(({ key }) => key).join());
  const written = Boolean(search.q);
  return (
    <div className={cx('articles-find', onNight && 'articles-find--night', className)} data-part="find">
      <SearchField ref={field} words={words} search={search} open={written} onClose={() => {
        search.stop();
        field.current.focus();
      }} className="articles-find__field" />
      <div className="articles-find__language">
        <Ways ways={[language]} choose={choose} />
      </div>
      <nav className="articles-find__subjects no-bar" ref={row} aria-label={words.subjects}>
        <SubjectWords subjects={subjects} counts role="t-body" ink={onNight} closes />
      </nav>
    </div>
  );
}
