import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, token } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';

/** How many roles are shown at first, and how many more each time. */
const STEP = 9;

/**
 * What the list shows: every role or a department's, and how many of them. A list that is narrowed goes by its light and the new one comes, and one
 * that gets longer unfolds, while all that is under it on the page glides along.
 * list: a ref to what holds it
 * Returns
 *   chosen      the department that was asked for, or null: for the filter, which says so at once;  wanted: the same as a ref
 *   department, count   what the list shows, a moment after
 *   choose(department or null), more()
 *   reach(i)    all of them at once, as far as the one at i
 */
export function useListTurns(list) {
  const [chosen, setChosen] = useState(null);
  const [{ department, count }, setShown] = useState({ department: null, count: STEP });
  const wanted = useRef(null);
  const isGoing = useRef(false);
  const want = (name) => {
    wanted.current = name;
    setChosen(name);
  };

  const choose = async (name) => {
    want(name);
    if (isGoing.current || name === department) return;
    isGoing.current = true;
    const el = list.current;
    const easing = token('--ease-tone');
    const goes = el.animate({ opacity: 0 }, { duration: ms('--dur-quick'), easing, fill: 'forwards' });
    await goes.finished;
    unfold(el, () => flushSync(() => setShown({ department: wanted.current, count: STEP })));
    goes.cancel();
    el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing });
    isGoing.current = false;
  };
  const more = () => unfold(list.current, () => flushSync(() => setShown((now) => ({ ...now, count: now.count + STEP }))));
  const reach = (i) =>
    flushSync(() => {
      want(null);
      setShown({ department: null, count: Math.ceil((i + 1) / STEP) * STEP });
    });
  return { chosen, wanted, department, count, choose, more, reach };
}
