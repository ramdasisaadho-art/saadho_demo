import { useEffect, useMemo, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { colourOf } from './colour.js';
import { clamp, ramp } from './pigment.js';
import { turnsOf } from './turns.js';
import './ink-mark.css';

/** Points to a px: as fine as the sharpest screens, and never coarse. */
const FINE = 2.5;
/** Over how much of the time a point comes, 0 to 1: the soft edge that goes along with the brush. */
const SOFT = 0.22;

/** A colour of the theme as numbers. */
const numbers = (name) => colourOf(token(name));

/** All the points of a mark that have ink: which, how much (0 to 1), when (0 to 1), and the pigment. Null if it is no longer wanted. */
async function pointsOf({ width, height, layers }, signal) {
  const [across, down] = [Math.round(width * FINE), Math.round(height * FINE)];
  const goesOn = turnsOf(signal);
  const points = [];
  for (const { at, pigment } of layers) {
    const [which, much, when] = [[], [], []];
    for (let row = 0; row < down; row++) {
      if (!(await goesOn())) return null;
      for (let column = 0; column < across; column++) {
        const [amount, comes] = at((column + 0.5) / FINE - width / 2, (row + 0.5) / FINE - height / 2);
        if (amount < 0.01) continue;
        which.push((row * across + column) * 4);
        much.push(amount);
        when.push(clamp(comes) * (1 - SOFT));
      }
    }
    points.push({ which, much, when, pigment });
  }
  return { across, down, points };
}

/** The picture at a moment, 0 to 1. Thin ink is lighter in colour, not only paler. */
function lay(context, { across, down, points }, colours, moment) {
  const picture = context.createImageData(across, down);
  const { data } = picture;
  points.forEach(({ which, much, when }, layer) => {
    const { thin, full } = colours[layer];
    for (let i = 0; i < which.length; i++) {
      const amount = much[i] * ramp(moment, when[i], when[i] + SOFT);
      if (amount === 0) continue;
      const to = which[i];
      const under = (data[to + 3] / 255) * (1 - amount);
      const all = amount + under;
      for (let c = 0; c < 3; c++) data[to + c] = ((thin[c] + (full[c] - thin[c]) * amount) * amount + data[to + c] * under) / all;
      data[to + 3] = all * 255;
    }
  });
  context.putImageData(picture, 0, 0);
}

/**
 * A small mark of ink, painted once when it is `drawn`, in the order the brush went. Reduced motion, or passed unseen: it is there.
 * paint(seed)  the mark: { width, height, layers }, px. A layer is one pigment, { pigment: [thin, full], at }: two colours of the theme by
 *              name, and at(x, y), from the middle of the picture, giving [how much, when], each 0 to 1 (pigment.js)
 * nth          which one of the page it is: each has a hand of its own
 * waits        how long the brush waits before it comes, ms
 */
export function InkMark({ paint, nth, drawn, waits = 0, className }) {
  const ref = useRef(null);
  const mark = useMemo(() => paint(nth), [paint, nth]);
  useEffect(() => {
    if (!drawn) return undefined;
    const wanted = new AbortController();
    const canvas = ref.current;
    const isStill = prefersReducedMotion() || Boolean(canvas.closest('[data-arrived="still"]'));
    const comes = performance.now() + waits;
    let frame;
    pointsOf(mark, wanted.signal).then((points) => {
      if (!points) return;
      const colours = mark.layers.map(({ pigment: [thin, full] }) => ({ thin: numbers(thin), full: numbers(full) }));
      canvas.width = points.across;
      canvas.height = points.down;
      const context = canvas.getContext('2d');
      if (isStill) {
        lay(context, points, colours, 1);
        return;
      }
      const takes = ms('--dur-settle');
      let began;
      frame = requestAnimationFrame(function next(now) {
        began ??= Math.max(now, comes);
        const gone = clamp((now - began) / takes);
        // Quick to begin and slow to leave, as a hand is
        if (gone > 0) lay(context, points, colours, 1 - (1 - gone) ** 2);
        if (gone < 1) frame = requestAnimationFrame(next);
      });
    });
    return () => {
      wanted.abort();
      cancelAnimationFrame(frame);
    };
  }, [mark, drawn, waits]);
  return <canvas ref={ref} className={cx('ink-mark', className)} style={{ width: mark.width, height: mark.height }} />;
}
