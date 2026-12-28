import { useRef } from 'react';
import { say } from '#lib/talks/tell.js';
import './articles-count.css';

/**
 * The line over the list: how many articles there are, and once something is chosen, the way back to all of them. When
 * nothing is found it says so in the list's place.
 * words, n, subject, asked, narrowed, clear: `count` of useArticlesFind.js
 */
export function ArticlesCount({ words: { count, none }, n, subject, asked, narrowed, clear }) {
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
      <span role="status" ref={said} tabIndex={-1} className={n ? undefined : 'articles-count__none t-heading'}>{tally()}</span>
      {!n && <p className="articles-count__hint t-body">{none.hint}</p>}
      {narrowed && (
        <button type="button" className="articles-count__clear" onClick={showAll}>{count.everything}</button>
      )}
    </div>
  );
}
