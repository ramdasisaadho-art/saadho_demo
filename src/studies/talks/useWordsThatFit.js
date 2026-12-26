import { useLayoutEffect, useState } from 'react';

/**
 * Which words stand in a line without wrapping it: { keys, lines, of }, their keys in the order they stand, and
 * on how many lines; null until it has been measured. `of` says which words it was measured for: until the
 * browser has drawn them it may still be those before.
 * line:  a ref to the list. Every word is in it, those without room unseen, each marked with its data-key
 * words: [{ key }], in their order
 * on:    the key of the one that must be there
 * most:  how many lines there may be
 */
export function useWordsThatFit(line, words, on, most = 1) {
  const [fit, setFit] = useState(null);
  const order = words.map((word) => word.key).join();
  const of = `${order}|${on}|${most}`;
  useLayoutEffect(() => {
    const measure = () => {
      const room = line.current.clientWidth + 0.5;
      const wide = Object.fromEntries([...line.current.children].map((li) => [li.dataset.key, li.getBoundingClientRect().width]));
      /** How many lines they take, as the browser wraps them. */
      const linesOf = (keys) => {
        let at = 0;
        return keys.reduce((lines, key) => {
          const wraps = at > 0 && at + wide[key] > room;
          at = wraps ? wide[key] : at + wide[key];
          return wraps ? lines + 1 : lines;
        }, 1);
      };
      /** As many of the keys as there is room for beside `also`. */
      const first = (keys, also = []) => {
        let many = keys.length;
        while (many > 1 && linesOf([...keys.slice(0, many), ...also]) > most) many--;
        return [...keys.slice(0, many), ...also];
      };
      const keys = order.split(',');
      const plain = first(keys);
      const next = !on || plain.includes(on) ? plain : first(keys.filter((key) => key !== on), [on]);
      setFit((now) => (now?.of === of && now.keys.join() === next.join() ? now : { keys: next, lines: linesOf(next), of }));
    };
    measure();
    const watch = new ResizeObserver(measure);
    [line.current, ...line.current.children].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [line, order, on, most, of]);
  return fit && { ...fit, isNow: fit.of === of };
}
