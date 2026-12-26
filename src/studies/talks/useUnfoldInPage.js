import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';
import { carryWords, seeWords } from './carryWords.js';
import { under } from './settle.js';

/**
 * A line of words opens into the index in the page itself: the words go to their places in it (carryWords.js), the
 * rest comes to light around them, and all that stands under it glides down. It closes as softly, the same way
 * back. Turned on the way, it goes on from where it is.
 * place: a ref to the element the index stands in, with one child. Its CSS says the paces, --unfold-open and
 *        --unfold-close, and that what is folding away takes no room (state 'closing')
 * over:  a ref to what stands over it, which glides too where the page has to be scrolled
 * line:  a ref to the words' list
 * Returns
 *   state:   'closed' | 'open' | 'closing'
 *   carried: a ref, true while the words are brought: for those who would bring them too (WordLine)
 *   open(), close(change): `change` is what else happens as it folds (another choice), and says where the
 *            page goes; without it the page comes back to where it was
 *   drop():  closed at once, unless it is folding away already
 * Reduced motion: all takes its place at once and comes up by light.
 */
export function useUnfoldInPage(place, over, line) {
  const [state, setState] = useState('closed');
  const from = useRef(0);
  const running = useRef([]);
  const closing = useRef(false);
  const carried = useRef(false);
  const stop = () => running.current.forEach((motion) => motion.cancel());

  const turn = useCallback((opens, change) => {
    const paper = place.current.firstElementChild;
    const moved = [over.current, ...under(place.current)];
    const tops = () => moved.map((el) => el.getBoundingClientRect().top);
    const seen = tops();
    const words = seeWords(line.current, paper);
    const light = Number(getComputedStyle(paper).opacity);
    if (opens) from.current = window.scrollY;
    closing.current = !opens;

    carried.current = true;
    flushSync(() => {
      setState(opens ? 'open' : 'closing');
      change?.();
    });
    carried.current = false;
    stop();
    if (!change) window.scrollTo({ top: from.current, behavior: 'instant' });

    const after = tops();
    const motions = [];
    if (prefersReducedMotion()) {
      const how = { duration: ms('--dur-slow'), easing: token('--ease-tone'), fill: 'both' };
      motions.push(
        paper.animate({ opacity: opens ? [running.current.length ? light : 0, 1] : [0, 0] }, how),
        ...[line.current, place.current.nextElementSibling].map((el) => el.animate({ opacity: [0, 1] }, how)),
      );
    } else {
      const pace = paceOf(place.current, opens ? '--unfold-open' : '--unfold-close');
      const { top } = paper.getBoundingClientRect();
      const lifts = seen[0] - after[0];
      motions.push(...carryWords({ line: line.current, index: paper, before: words, opens, films: { from: seen[1] - lifts - top, to: after[1] - top }, lifts, pace }));
      moved.forEach((el, i) => {
        if (seen[i] !== after[i]) motions.push(el.animate({ transform: [`translateY(${seen[i] - after[i]}px)`, 'none'] }, { duration: pace.ms, easing: pace.css, fill: 'both' }));
      });
    }
    running.current = motions;
    Promise.all(motions.map((motion) => motion.finished)).then(
      () => {
        closing.current = false;
        if (!opens) flushSync(() => setState('closed'));
        motions.forEach((motion) => motion.cancel());
        running.current = [];
      },
      () => {}, // turned on the way
    );
  }, [place, over, line]);

  const drop = useCallback(() => {
    if (closing.current) return;
    stop();
    running.current = [];
    setState('closed');
  }, []);
  return { state, carried, open: () => turn(true), close: (change) => turn(false, change), drop };
}
