import { useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How deep a word bows that comes or goes, in px. */
const BOW = 7;
/** One word after the other, in ms, from the left. */
const AFTER = 24;
/** What stays waits so long for what goes to give way, and what is new for what glides through its place, in ms. */
const GIVEN = 60;
const PASSED = 170;

/**
 * As a line of words changes, those that go bow and give way where they stood, each that stays glides to its new
 * place, and the new ones rise one after the other. Changed on the way, each goes on from where it is seen, and
 * what hasn't changed goes on undisturbed.
 * line: a ref to the list, the offset parent of its words, each marked with data-key, and with data-out while it
 *       is unseen
 * fit:  which of them stand there (useWordsThatFit)
 * carried: a ref, true while something else brings them to their places
 * Only another choice moves them: a narrower window has them in their places at once.
 * Reduced motion: they take their places at once, and what changed comes by light.
 */
export function useWordsGlide(line, fit, carried) {
  const last = useRef(null);
  const keys = fit?.isNow ? fit.keys.join() : null;
  const of = fit?.of;
  useLayoutEffect(() => {
    if (keys === null) return;
    const before = last.current;
    const words = new Map();
    for (const li of line.current.children) {
      words.set(li.dataset.key, { li, x: li.offsetLeft, y: li.offsetTop, isOut: li.hasAttribute('data-out'), motion: before?.words.get(li.dataset.key)?.motion });
    }
    last.current = { words, of };
    if (!before || before.of === of || carried?.current) return;

    const still = prefersReducedMotion();
    const glide = { duration: ms('--dur-slow'), easing: token('--ease-calm'), fill: 'backwards' };
    const light = { easing: token('--ease-tone'), fill: 'backwards' };
    const [quick, draw] = [ms('--dur-quick'), ms('--dur-draw')];
    const low = still ? 0 : BOW;
    const at = (x, y) => `${x}px ${y}px`;
    const glides = [...words].some(([key, { x, isOut }]) => !isOut && before.words.get(key)?.isOut === false && before.words.get(key).x !== x);
    const goes = [...words].some(([key, { isOut }]) => isOut && before.words.get(key)?.isOut === false);
    let nth = 0;
    for (const [key, word] of words) {
      const { li, x, y, isOut, motion } = word;
      const was = before.words.get(key);
      const moves = motion?.some((one) => one.playState === 'running');
      const isNew = !was || (was.isOut && !moves);
      if (isNew && isOut) continue;
      // The brush's line is under the chosen one before it is there: only its name comes
      const name = li.querySelector('.word-line__name');
      if (isNew) {
        const el = li.classList.contains('is-on') ? name : li;
        const delay = (glides ? PASSED : GIVEN) + AFTER * nth++;
        word.motion = [el.animate({ opacity: [0, 1] }, { ...light, duration: draw, delay }), el.animate({ translate: [at(0, low), '0 0'] }, { ...glide, duration: draw, delay })];
        continue;
      }
      const delay = goes ? GIVEN : 0;
      if (was.x === x && was.y === y && was.isOut === isOut) continue;

      // Where it is seen, whatever way it is on
      const { translate, opacity } = getComputedStyle(li);
      const [dx = 0, dy = 0] = translate === 'none' ? [] : translate.split(' ').map(parseFloat);
      const from = { x: was.x + dx - x, y: was.y + dy - y };
      const seen = opacity * getComputedStyle(name).opacity;
      motion?.forEach((one) => one.cancel());
      if (isOut) {
        // Its place in the layout is another now, and there it is unseen
        const to = was.isOut ? from.y : was.y - y + low;
        const here = { duration: quick * seen, easing: light.easing };
        word.motion = [
          li.animate({ opacity: [seen, 0], visibility: ['visible', 'visible'] }, here),
          li.animate({ translate: [at(from.x, from.y), at(from.x, to)] }, here),
        ];
      } else {
        word.motion = [
          li.animate({ opacity: [still ? 0 : seen, 1] }, { ...light, duration: draw, delay: still ? 0 : delay }),
          li.animate({ translate: [still ? '0 0' : at(from.x, from.y), '0 0'] }, { ...glide, delay }),
        ];
      }
    }
  }, [line, keys, of, carried]);
}
