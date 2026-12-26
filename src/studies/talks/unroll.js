// What each text is on: the next takes it from where it is seen
const rolling = new WeakMap();

const heightOf = (el) => el.getBoundingClientRect().height;
/** Only what is set here: a text may have more in its style. */
const clear = ({ style }) => ['--lines', 'margin-bottom'].forEach((name) => style.removeProperty(name));
const clippedOf = (el) => parseFloat(getComputedStyle(el).clipPath.match(/inset\(\S+ \S+ ([-\d.]+)px/)?.[1]) || 0;

/**
 * A text cut at some line (--lines) comes to its end, line after line from the top, or is drawn in again.
 * Called before the layout changes; what it returns, called after, plays it, at the pace of what glides
 * under it (makeRoom.js). Drawn in, all its lines stand there until it has come to the cut, and what is under
 * it is at the cut already.
 */
export function unroll(el) {
  const laid = heightOf(el);
  const seen = laid - clippedOf(el);
  return ({ duration, easing }) => {
    rolling.get(el)?.cancel();
    clear(el);
    const to = heightOf(el);
    if (Math.abs(to - seen) < 0.5) return;
    let high = to;
    if (to < seen) {
      el.style.setProperty('--lines', 99);
      high = heightOf(el);
      el.style.marginBottom = `${to - high}px`;
    }
    const part = Math.min(1, Math.abs((seen - to) / (laid - to)) || 1);
    const roll = el.animate({ clipPath: [`inset(0px 0px ${high - seen}px 0px)`, `inset(0px 0px ${high - to}px 0px)`] }, { duration: duration * part, easing });
    rolling.set(el, roll);
    roll.onfinish = () => clear(el);
  };
}
