import { useRef } from 'react';
import { say } from '#lib/talks/tell.js';
import { Ways } from '#sections/parts/list/find/Ways.jsx';
import './articles-count.css';

/**
 * The line over the list: how many articles there are and, once something is chosen, the way back to all of them; at its end the
 * language, all of it to be seen. When nothing is found that is said under it, in the list's place.
 * words, n, subject, asked, language, choose, narrowed, clear: `count` of useArticlesFind.js
 */
export function ArticlesCount({ words: { count, none }, n, subject, asked, language, choose, narrowed, clear }) {
  const said = useRef(null);
  const tally = () => {
    if (!n) return asked ? say(none.words, { words: asked }) : none.chosen;
    if (subject) return say(n === 1 ? count.oneOn : count.someOn, { n, subject });
    return n === 1 ? count.one : say(narrowed ? count.some : count.all, { n });
  };
  // The word itself is gone then: the keyboard goes on to what the line says
  const showAll = (e) => {
    clear();
    if (!e.detail) said.current.focus({ preventScroll: true });
  };
  return (
    <div className="articles-count t-body-s" data-none={!n || undefined}>
      <div className="articles-count__language">
        <Ways ways={[language]} choose={choose} />
      </div>
      <div className="articles-count__said">
        <span role="status" ref={said} tabIndex={-1} className={n ? undefined : 'articles-count__none t-heading'}>{tally()}</span>
        {!n && <p className="t-body">{none.hint}</p>}
        {narrowed && (
          <button type="button" className="articles-count__clear" onClick={showAll}>{count.everything}</button>
        )}
      </div>
    </div>
  );
}
