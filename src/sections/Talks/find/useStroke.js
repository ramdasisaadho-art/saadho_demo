import { useLayoutEffect, useRef, useState } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { readPace } from '#lib/pace.js';
import './stroked-word.css';

/** How much of its way the stroke is longer by while it goes. */
const DRAWN_OUT = 0.3;
/** How much of its time the line takes to go through the word, from under it to over it. */
const THROUGH = 0.42;
/** How deep a word bows to the line that passes over it, in px. */
const BOW = 3;

/**
 * There is one line of the brush: it lies under the chosen word, and goes to the next one, drawn out on the way.
 * Where the words can be searched in, it rises from under the word and is drawn out to the line one writes on,
 * and comes down again under the word on show. The words bow as it passes. Turned on the way, it goes on from
 * where it is.
 * line: a ref to the list, whose words are marked with data-key; the line is the ::after of each word's
 *       own element, which has the class `stroked-word`
 * key:  the chosen one's;  fit: which words stand there (useWordsThatFit). It is told where they are after they
 *       have begun to glide to their places (useWordsGlide), and goes along
 *       Without a chosen one there is no line: it is drawn under the first that is chosen, and goes the way it came
 * up:   a ref to the line one writes on;  isUp: it is there. Without them it stays with the words
 * carried: a ref, true while something else brings the words to their places, and their line with them
 * Returns whether the words are without it just now.
 */
export function useStroke(line, key, fit, up, isUp = false, carried) {
  const last = useRef(null);
  const isNow = fit?.isNow;
  const [away, setAway] = useState(isUp);
  if (isUp && !away) setAway(true);

  useLayoutEffect(() => {
    if (!isNow) return;
    const before = last.current;
    if (before?.key === key && before.isUp === isUp) {
      before.of = fit.of;
      return;
    }
    const word = line.current.querySelector(`[data-key="${key}"]:not([data-out])`)?.firstElementChild;
    last.current = { key, word: word ?? before?.word, isUp, of: fit.of, motion: before?.motion };
    if (!before || carried?.current) return;

    const running = before.rise?.motions[0].playState === 'running';
    // Another word may be chosen while it is coming down: it comes down there
    if (before.isUp !== isUp || running) {
      const big = up.current;
      const { transform, translate, opacity } = getComputedStyle(big);
      const seen = { transform, translate: translate === 'none' ? '0 0' : translate, opacity };
      before.rise?.cancel();
      const all = ms('--dur-slow');
      const easing = token('--ease-calm');
      const tone = token('--ease-tone');
      let motions;
      if (prefersReducedMotion() || !word) {
        const light = running ? seen.opacity : isUp ? 0 : 1;
        motions = [big.animate({ opacity: [light, isUp ? 1 : 0] }, { duration: ms('--dur-draw'), easing: tone, fill: 'both' })];
      } else {
        const lies = big.getBoundingClientRect();
        // Down it comes to where the word is going, not to where it is seen
        const mark = markOf(word, !isUp && line.current);
        const over = { transform: 'none', translate: '0 0' };
        const under = {
          transform: `translateX(${mark.left - lies.left}px) scale(${mark.width / lies.width}, ${mark.height / lies.height})`,
          translate: `0 ${mark.bottom - mark.height - lies.top}px`,
        };
        const [from, to] = isUp ? [running ? seen : under, over] : [running ? seen : over, under];
        // It goes through the word faint and short, and is drawn out over it: so it never strikes a word out
        const through = { duration: all * THROUGH, delay: isUp ? 0 : all * (1 - THROUGH), fill: 'both' };
        motions = [
          big.animate({ transform: [from.transform, to.transform] }, { duration: all, easing, fill: 'both' }),
          big.animate({ translate: [from.translate, to.translate] }, { ...through, easing: tone }),
          big.animate({ opacity: [running ? seen.opacity : 1, 0.1, 1] }, through),
        ];
        if (before.of === fit.of) bow(line.current, { lies, mark, isUp }, readPace(`${all}ms ${easing}`));
      }
      last.current.rise = { motions, cancel: () => motions.forEach((one) => one.cancel()) };
      // Up there it lies as the CSS has it; down here it gives its place to the word's own
      motions[0].finished.then(() => (isUp ? last.current.rise?.cancel() : setAway(false)), () => {});
      return;
    }
    last.current.rise = before.rise;
    if (isUp || !before.word?.isConnected && before.key || prefersReducedMotion()) return;
    const draw = { duration: ms('--dur-draw'), easing: token('--ease-calm'), pseudoElement: '::after' };
    if (!key || !before.key) {
      before.motion?.cancel();
      const way = { clipPath: ['inset(0 100% 0 0)', 'inset(0)'] };
      last.current.motion = key ? word?.animate(way, draw) : before.word.animate({ ...way, opacity: [1, 1] }, { ...draw, direction: 'reverse' });
      return;
    }
    if (!word) return;

    const box = markOf(word);
    const from = markOf(before.word);
    if (before.motion?.playState === 'running') {
      const { a, e } = new DOMMatrix(getComputedStyle(before.word, '::after').transform);
      from.left += e;
      from.width *= a;
      before.motion.cancel();
    }
    const way = from.left - box.left;
    const at = (left, width) => `translateX(${left}px) scaleX(${width / box.width})`;
    // Longest half way
    const longest = Math.max(from.width, box.width) + Math.abs(way) * DRAWN_OUT;
    const middle = (way + from.width / 2 + box.width / 2) / 2;
    last.current.motion = word.animate(
      { transform: [at(way, from.width), at(middle - longest / 2, longest), at(0, box.width)] },
      { duration: ms('--dur-slow'), easing: token('--ease-calm'), pseudoElement: '::after' },
    );
  }, [line, key, isNow, fit?.of, up, isUp, carried]);

  // Under the word again: the one line for the other, in one picture
  useLayoutEffect(() => {
    if (!away) last.current?.rise?.cancel();
  }, [away]);
  return away;
}

/** The words bow as the line is drawn out over them or drawn together, each as its end passes there. */
function bow(line, { lies, mark, isUp }, pace) {
  const right = mark.left + mark.width;
  for (const name of line.querySelectorAll('li:not([data-out]) .word-line__name')) {
    const box = name.getBoundingClientRect();
    const at = box.left + box.width / 2;
    // How far of its way the end is, there
    const part = at > right ? (at - right) / (lies.right - right) : at < mark.left ? (mark.left - at) / (mark.left - lies.left) : 0;
    const passes = pace.ms * pace.timeAt(isUp ? part : 1 - part);
    name.animate({ translate: ['0 0', `0 ${BOW}px`, '0 0'], opacity: [1, 0.6, 1] }, { duration: ms('--dur-draw'), delay: Math.max(0, passes - 60), easing: 'ease-in-out' });
  }
}

/** Where the line under a word lies: as it is seen now or, given the list, where its place is. */
function markOf(word, list) {
  const pad = parseFloat(getComputedStyle(word).paddingLeft);
  const { height, bottom } = getComputedStyle(word, '::after');
  const seen = word.getBoundingClientRect();
  const { offsetLeft, offsetTop } = word.parentElement;
  const edge = list ? list.getBoundingClientRect() : { left: seen.left - offsetLeft, top: seen.top - offsetTop };
  return {
    left: edge.left + offsetLeft + pad,
    width: word.offsetWidth - 2 * pad,
    bottom: edge.top + offsetTop + word.offsetHeight - parseFloat(bottom),
    height: parseFloat(height),
  };
}
