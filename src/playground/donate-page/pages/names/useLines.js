import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { bringIn } from '#lib/glide.js';
import { drawn, ms } from '#lib/motion.js';
import { makesRoom, parts } from './moves.js';

// The first line parts once the page's title has been seen, and then one after another
const FIRST_AT_MS = 1100;
const STEP_MS = 170;

/**
 * The lines of the first screen: which one is open, and how far they have come at the beginning, when the words of each stand together for a
 * moment and then part to let its photograph in.
 * Gives { open: a cause's key or null, isParted(i), press(key), onKeyDown: the arrows go from name to name }
 */
export function useLines(list, count) {
  const [open, setOpen] = useState(null);
  const [parted, setParted] = useState(0);

  useEffect(() => {
    let isHere = true;
    const timers = [];
    const part = (i) => isHere && list.current && parts(list.current.children[i], () => flushSync(() => setParted((now) => Math.max(now, i + 1))));
    // (Measured in the page's own letters)
    document.fonts.ready.then(drawn).then(() => {
      for (let i = 0; isHere && i < count; i++) timers.push(setTimeout(part, FIRST_AT_MS + i * STEP_MS, i));
    });
    return () => {
      isHere = false;
      timers.forEach(clearTimeout);
    };
  }, [list, count]);

  const press = useCallback(
    (key) => {
      makesRoom(list.current, () =>
        flushSync(() => {
          setParted(count);
          setOpen((now) => (now === key ? null : key));
        }),
      );
      // Where the lines grow longer than the window (a phone), what opened is brought into it, once it is there
      setTimeout(() => {
        const opened = list.current?.querySelector('.is-open');
        if (opened) bringIn(opened);
      }, ms('--dur-bloom'));
    },
    [list, count],
  );

  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const names = [...list.current.querySelectorAll('.names-line__name')];
    const at = names.indexOf(document.activeElement);
    if (!step || at < 0) return;
    e.preventDefault();
    names[(at + step + names.length) % names.length].focus();
  };

  return { open, isParted: (i) => i < parted, press, onKeyDown };
}
