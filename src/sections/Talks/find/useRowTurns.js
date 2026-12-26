import { useLayoutEffect, useRef } from 'react';
import { turnRow } from './rowTurns.js';

/**
 * A row of words turns into the five places as "Every subject" opens, and back (turnRow); and the keyboard goes along,
 * where what it was on is gone: to the first place; back, to what is chosen now, or to what opened them.
 * every:       useEverySubject's
 * rows():      the two rows, as elements: [at rest, opened];  partsOf(row): what turnRow asks of each
 * chosenIn(row): what is chosen there, to be pressed, or null
 */
export function useRowTurns({ isOpen, opener, from }, { rows, partsOf, chosenIn }) {
  const was = useRef(isOpen);
  const running = useRef([]);
  const how = useRef(null);
  useLayoutEffect(() => {
    how.current = { rows, partsOf, chosenIn };
  });
  useLayoutEffect(() => {
    if (was.current === isOpen) return;
    was.current = isOpen;
    const { rows, partsOf, chosenIn } = how.current;
    const [rest, opened] = rows();
    const [comes, out] = isOpen ? [opened, rest] : [rest, opened];
    running.current = turnRow({ comes: partsOf(comes), out: partsOf(out), at: from.current, running: running.current });

    if (!document.activeElement.closest('[inert]')) return;
    const stands = opener.current?.isConnected && !opener.current.closest('[inert]') ? opener.current : null;
    const first = (row) => row.querySelector('a, button');
    (isOpen ? first(comes) : (chosenIn(comes) ?? stands ?? first(comes)))?.focus({ preventScroll: true });
  }, [isOpen, opener, from]);
}
