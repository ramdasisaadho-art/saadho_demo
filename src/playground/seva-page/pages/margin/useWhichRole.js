import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useFocusCount } from '#lib/hooks.js';
import { px } from '#lib/motion.js';

/** Where a role is being read: this far down what is seen under the header. */
const READ_AT = 0.32;

/**
 * Which of the roles told one is reading: its place in the list, or -1 before the first.
 * shown: the roles that are told just now, in the page's order
 */
export function useWhichRole(shown) {
  const items = useRef([]);
  const all = shown.map(({ key }) => key).join(' ');
  useLayoutEffect(() => {
    items.current = all.split(' ').map((key) => document.getElementById(key));
  }, [all]);
  // Other roles are watched anew
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const line = useCallback(() => px('--nav-h') + (window.innerHeight - px('--nav-h')) * READ_AT, [all]);
  const count = useFocusCount(items, line);

  // Another department begins at its first role: what was counted of the one before says nothing of it
  const first = shown[0]?.key;
  const [before, setBefore] = useState({ first, count: null });
  if (before.first !== first) setBefore({ first, count });
  else if (before.count !== null && before.count !== count) setBefore({ first, count: null });
  return (before.count === null ? count : Math.min(count, 1)) - 1;
}
