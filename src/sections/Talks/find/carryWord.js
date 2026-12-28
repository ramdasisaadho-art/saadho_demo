import { prefersReducedMotion, token } from '#lib/motion.js';

/** How long a word takes to its place, in ms. */
const GOES = 420;

/**
 * A word that was pressed is seen to go to the place where it stands from now on, and arrives as the word there comes
 * to light.
 * word: the element pressed;  to(): the one it becomes, asked for once the page has changed;  layer: what holds both,
 *       which is positioned and cuts nothing off
 */
export function carryWord(word, to, layer) {
  if (prefersReducedMotion()) return;
  const box = word.getBoundingClientRect();
  const { font, color, letterSpacing } = getComputedStyle(word);
  requestAnimationFrame(() => {
    const there = to();
    if (!there) return;
    const [home, end] = [layer.getBoundingClientRect(), there.getBoundingClientRect()];
    const going = document.createElement('span');
    going.textContent = word.textContent;
    going.setAttribute('aria-hidden', 'true');
    Object.assign(going.style, { position: 'absolute', left: `${box.left - home.left}px`, top: `${box.top - home.top}px`, font, color, letterSpacing, whiteSpace: 'nowrap', pointerEvents: 'none' });
    layer.append(going);
    const how = { duration: GOES, easing: token('--ease-calm') };
    // It isn't seen twice
    word.animate({ opacity: [0, 0] }, GOES);
    const by = `${end.left - box.left}px ${end.top + end.height / 2 - box.top - box.height / 2}px`;
    const inks = getComputedStyle(there).color;
    going.animate({ translate: ['0 0', by] }, how).finished.finally(() => going.remove());
    going.animate({ opacity: [1, 1, 0], color: [color, color, inks], offset: [0, 0.6, 1] }, { duration: GOES, fill: 'forwards' });
    there.animate({ opacity: [0, 0, 1], offset: [0, 0.6, 1] }, { duration: GOES });
  });
}
