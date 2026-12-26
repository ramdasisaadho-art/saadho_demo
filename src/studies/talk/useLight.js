import { useCallback, useRef, useState } from 'react';

/** How closely the light follows what brings it, in ms: a breath behind the hand, so nothing in it ever jumps. */
const FOLLOWS = 90;
const THERE = 0.995;

/**
 * Pictures that lie over one another and change as light does: the next rises over the one there is, as far as the
 * hand has brought it, and what lies under it is put away once it is hidden.
 * first: the id of the picture there at first
 * Returns { hold(id), bring(from, to, part, dt), isLate() }: `hold` is the ref of each picture's element, whose --light
 * (0 to 1) and z-index are set here; `bring` gives one so much of its light, over the one it comes from; isLate(): some of it is still on its way; there: the ids of
 * those that show, which must stay until they are put away.
 */
export function useLight(first) {
  const els = useRef(new Map());
  // The pictures there are, the lowest first, which is always whole: { id, shown, goal }
  const [stack] = useState(() => ({ all: [{ id: first, shown: 1, goal: 1 }] }));

  const [there, setThere] = useState([first]);

  const paint = useCallback((id, el = els.current.get(id)) => {
    if (!el) return;
    const z = stack.all.findIndex((one) => one.id === id);
    el.style.setProperty('--light', z < 0 ? 0 : stack.all[z].shown.toFixed(3));
    el.style.zIndex = z < 0 ? '' : z;
    el.classList.toggle('is-whole', z >= 0 && stack.all[z].shown === 1);
  }, [stack]);

  const hold = useCallback((id) => (el) => {
    if (!el) return els.current.delete(id);
    els.current.set(id, el);
    paint(id, el);
  }, [paint]);

  const bring = useCallback((from, id, part, dt) => {
    const at = stack.all.findIndex((one) => one.id === id);
    const under = stack.all.find((one) => one.id === from);
    if (under && from !== id) under.goal = 1;
    // It lies under others: they give way to it
    if (at >= 0) stack.all.forEach((one, i) => i > at && (one.goal = 1 - part));
    if (at < 0) stack.all.push({ id, shown: 0, goal: part });
    else if (at === stack.all.length - 1) stack.all[at].goal = part;

    const step = 1 - Math.exp(-dt / FOLLOWS);
    stack.all.forEach((one, i) => {
      if (!i) return;
      // A picture that isn't here yet brings no light
      const img = els.current.get(one.id)?.querySelector('img');
      const goal = img?.complete && img.naturalWidth ? one.goal : 0;
      one.shown += (goal - one.shown) * step;
      if (one.shown > THERE && one.goal === 1) one.shown = 1;
    });
    const whole = stack.all.findLastIndex((one) => one.shown === 1);
    stack.all = stack.all.filter((one, i) => i === whole || i > whole && (one.shown > 1 - THERE || one.goal > 0));
    els.current.forEach((el, key) => paint(key, el));
    const now = stack.all.map((one) => one.id);
    setThere((was) => (was.join() === now.join() ? was : now));
  }, [stack, paint]);

  const isLate = useCallback(() => stack.all.length > 1, [stack]);
  return { hold, bring, isLate, there };
}
