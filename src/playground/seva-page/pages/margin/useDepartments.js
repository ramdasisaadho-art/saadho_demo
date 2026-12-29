import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { afterTransitions, comesUp, onceDone, px } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';

/** Up to so many roles are told all together; of more, one department at a time. */
const AT_ONCE = 12;
/** How many of a department are told at first, and how many a press adds. */
const FEW = 3;

const idOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The roles by department, in the order the list first names each: [{ id, name, roles }]. The id is its address on the page. */
function byDepartment(roles) {
  const groups = new Map();
  for (const role of roles) {
    if (!groups.has(role.department)) groups.set(role.department, { id: idOf(role.department), name: role.department, roles: [] });
    groups.get(role.department).roles.push(role);
  }
  return [...groups.values()];
}

/**
 * The roles by department, and of many roles which department is told, and how far. The address says it: the index is links, so a role's own address, sent to someone, the
 * index and the browser's Back are all one way. What is told already the browser goes to by itself; what isn't is told first.
 * list: a ref to what holds them: it goes by light (data-turns, while `turns`) before another department comes
 * more: tells the next few, and takes the keyboard on to the first of them
 */
export function useDepartments(roles) {
  const groups = byDepartment(roles);
  const isMany = roles.length > AT_ONCE;
  const list = useRef(null);
  const [now, setNow] = useState({ id: groups[0].id, told: FEW });
  // The department that is to come, and the role in it that was asked for
  const [next, setNext] = useState(null);
  const chosen = groups.find(({ id }) => id === now.id) ?? groups[0];

  /** Tells more of them, whose room unfolds. */
  const tell = (told) => {
    const from = now.told;
    unfold(list.current, () => flushSync(() => setNow({ ...now, told })));
    const come = chosen.roles.slice(from, told).map(({ key }) => document.getElementById(key));
    come.forEach(comesUp);
    return come;
  };

  const goTo = useEffectEvent(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const group = isMany && groups.find((one) => one.id === id || one.roles.some(({ key }) => key === id));
    if (!group) return;
    const nth = group.roles.findIndex(({ key }) => key === id);
    if (group !== chosen) setNext({ id: group.id, told: Math.max(FEW, nth + 1), role: nth > 0 ? id : null });
    else if (nth >= now.told) {
      tell(nth + 1);
      document.getElementById(id).scrollIntoView();
    }
  });
  useEffect(() => {
    goTo();
    window.addEventListener('hashchange', goTo);
    return () => window.removeEventListener('hashchange', goTo);
  }, []);

  useEffect(() => {
    if (!next) return undefined;
    return onceDone(afterTransitions(list.current, ({ effect }) => effect.target === list.current), () => {
      flushSync(() => setNow({ id: next.id, told: next.told }));
      const from = next.role ? document.getElementById(next.role) : list.current;
      // It begins under the header, unless one is still above it
      if (next.role || from.getBoundingClientRect().top < px('--nav-h')) (next.role ? from : document.getElementById(next.id)).scrollIntoView({ behavior: 'instant' });
      setNext(null);
    });
  }, [next]);

  return { list, groups, isMany, chosen, told: now.told, turns: next?.id ?? null, more: () => tell(now.told + FEW)[0]?.focus({ preventScroll: true }) };
}
