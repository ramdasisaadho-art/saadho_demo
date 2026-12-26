import { useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How much of its way the stroke is longer by while it goes. */
const DRAWN_OUT = 0.3;

/**
 * The brush's line under the chosen word goes to the next one: it is drawn out on the way, and takes that
 * word's width. Turned on the way, it goes on from where it is.
 * line: a ref to the list, whose words are marked with data-key; the line is the ::after of each word's link
 * key:  the chosen one's;  fit: which words stand there now (they find their places after the choice)
 */
export function useStroke(line, key, fit) {
  const last = useRef(null);
  useLayoutEffect(() => {
    const word = line.current.querySelector(`[data-key="${key}"]`)?.firstElementChild;
    if (!word) return;
    const box = { left: word.getBoundingClientRect().left, width: word.offsetWidth - 2 * parseFloat(getComputedStyle(word).paddingLeft) };
    const before = last.current;
    last.current = { key, word, box, from: before?.from, motion: before?.motion };
    if (!before || prefersReducedMotion()) return;

    let from;
    if (before.key !== key) {
      const { a = 1, e = 0 } = before.motion?.playState === 'running' ? new DOMMatrix(getComputedStyle(before.word, '::after').transform) : {};
      from = { left: before.box.left + e, width: before.box.width * a };
    } else if (before.motion?.playState === 'running' && !before.motion.currentTime) {
      // The words have only now found their places
      from = before.from;
    } else return;
    before.motion?.cancel();

    const way = from.left - box.left;
    const at = (left, width) => `translateX(${left}px) scaleX(${width / box.width})`;
    // Longest half way
    const longest = Math.max(from.width, box.width) + Math.abs(way) * DRAWN_OUT;
    const middle = (way + from.width / 2 + box.width / 2) / 2;
    const motion = word.animate(
      { transform: [at(way, from.width), at(middle - longest / 2, longest), at(0, box.width)] },
      { duration: ms('--dur-slow'), easing: token('--ease-calm'), pseudoElement: '::after' },
    );
    last.current = { key, word, box, from, motion };
  }, [line, key, fit]);
}
