import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useHydrated } from '#lib/hooks.js';
import { afterTransitions } from '#lib/motion.js';
import './list-or-found.css';

/**
 * The list and what a search finds, in one place, for a head that keeps the list (Find.keepsList): the list
 * stays until what was typed has its answer, then the one goes by light as the other comes, and the same on
 * the way back. The one that is away is kept as it was, so the films need not be drawn anew.
 * found: what is found, null while nothing is typed;  finds: it is what is in sight
 * turns: what is in sight goes, and only then does the other come (useTurn);  place: a ref to it
 * fromBar:   the search began in the bar that stays: the page goes elsewhere (useFindsPlace)
 * listTurns: the list is about to be another (useListTurn)
 */
export function ListOrFound({ list, found, finds, fromBar, turns, listTurns, place }) {
  // Only what changes comes by light, not the page as it opens
  const [turned, setTurned] = useState(false);
  if (finds && !turned) setTurned(true);

  // From deep in the list the page goes to its top, and the films that were in sight go from where they were
  useLayoutEffect(() => {
    if (!finds || fromBar) return;
    const y = window.scrollY;
    place.current.style.setProperty('--gone-up', `${-Math.round(y)}px`);
    if (y) window.scrollTo({ top: 0, behavior: 'instant' });
    // Where it began is asked once, as it comes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finds, place]);

  return (
    <div className="list-or-found" ref={place} data-turns={turns ? 'found' : listTurns ? 'list' : undefined} data-shows={turned ? (finds ? 'found' : 'list') : undefined}>
      <div className="list-or-found__list" inert={finds || turns}>
        {/* However long it is, typing doesn't wait for it */}
        <Still on={finds || fromBar}>{list}</Still>
      </div>
      <div className="list-or-found__found" inert={!finds || turns}>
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

/**
 * For a head whose list and what is found take turns (Find.takesTurns): once there is an answer all that is in
 * sight goes by light, where it stands, and only then is the one exchanged for the other, so nobody sees
 * the page become shorter. The same on the way back. A page that opens with words in its address shows no
 * list first.
 * q: the words, or null;  isAnswered: useAnswered's;  place: a ref to ListOrFound
 * onTurn(): all has gone, and what stands there is about to be exchanged
 * Returns { answered: there is an answer, so the list goes; finds: what is found stands there }
 */
export function useTurn({ on, q, isAnswered, place, onTurn }) {
  const hydrated = useHydrated();
  const isTyped = Boolean(q?.trim());
  const [finds, setFinds] = useState(false);
  const [opened, setOpened] = useState(null);
  if (hydrated && opened === null) {
    setOpened(isTyped);
    setFinds(isTyped);
  }
  if (opened && !isTyped) setOpened(false);
  const answered = isAnswered || Boolean(opened);

  const turning = useRef(onTurn);
  useEffect(() => {
    turning.current = onTurn;
  });
  useEffect(() => {
    if (!on || answered === finds) return;
    let here = true;
    const isLight = (t) => t.transitionProperty === 'opacity' && t.effect.target.parentElement === place.current;
    afterTransitions(place.current, isLight).then(() => {
      if (!here) return;
      turning.current?.();
      setFinds(answered);
    });
    return () => {
      here = false;
    };
  }, [on, answered, finds, place]);
  return on ? { answered, finds } : { answered: isAnswered, finds: isAnswered };
}
