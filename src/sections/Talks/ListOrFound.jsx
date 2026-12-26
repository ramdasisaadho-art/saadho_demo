import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react';
import './list-or-found.css';

/**
 * The list and what a search finds, in one place, for a head that keeps the list (Find.keepsList): the list
 * stays until what was typed has its answer, then the one goes by light as the other comes, and the same on
 * the way back. The one that is away is kept as it was, so the films need not be drawn anew.
 * found: what is found, null while nothing is typed;  finds: it is what is in sight
 */
export function ListOrFound({ list, found, finds }) {
  const place = useRef(null);
  // Only what changes comes by light, not the page as it opens
  const [turned, setTurned] = useState(false);
  if (finds && !turned) setTurned(true);

  // From deep in the list the page goes to its top, and the films that were in sight go from where they were
  useLayoutEffect(() => {
    if (!finds) return;
    const y = window.scrollY;
    place.current.style.setProperty('--gone-up', `${-Math.round(y)}px`);
    if (y) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [finds]);

  return (
    <div className="list-or-found" ref={place} data-shows={turned ? (finds ? 'found' : 'list') : undefined}>
      <div className="list-or-found__list" inert={finds}>{list}</div>
      <div className="list-or-found__found" inert={!finds}>
        <Still on={!found}>{found}</Still>
      </div>
    </div>
  );
}

/** While `on`, what it holds stays as it was last drawn. */
export const Still = memo(({ children }) => children, (_, { on }) => on);

/**
 * Whether what is typed has had an answer since something was typed at all: other letters keep the answer
 * before them in sight, an emptied field begins anew.
 * Returns { answer, answered(answer) }: the last answer (found/useFound.js), null until there is one
 */
export function useAnswered(q) {
  const [answer, setAnswer] = useState(null);
  const isTyped = Boolean(q?.trim());
  if (answer && !isTyped) setAnswer(null);
  return { answer: isTyped ? answer : null, answered: useCallback((given) => setAnswer(given), []) };
}
