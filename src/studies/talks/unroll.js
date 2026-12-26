// What each text is on: the next takes it from where it is seen
const rolling = new WeakMap();

const heightOf = (el) => el.getBoundingClientRect().height;
const clippedOf = (el) => parseFloat(getComputedStyle(el).clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0;

/**
 * A text cut at some line (.cut) comes to its end, line after line from the top, or is drawn in again.
 * Called before the layout changes; what it returns, called after, plays it, at the pace of what glides
 * under it (makeRoom.js). Drawn in, all its lines stand there until it has come to the cut and its "…".
 */
export function unroll(el) {
  const laid = heightOf(el);
  const seen = laid - clippedOf(el);
  return ({ duration, easing }) => {
    rolling.get(el)?.cancel();
    el.style.cssText = '';
    const to = heightOf(el);
    if (Math.abs(to - seen) < 0.5) return;
    if (to < seen) el.style.cssText = `--lines: 99; overflow: visible; height: ${to}px`;
    const part = Math.min(1, Math.abs((seen - to) / (laid - to)) || 1);
    const roll = el.animate({ clipPath: [`inset(0px 0px ${to - seen}px 0px)`, 'inset(0px 0px 0px 0px)'] }, { duration: duration * part, easing });
    rolling.set(el, roll);
    roll.onfinish = () => (el.style.cssText = '');
  };
}
