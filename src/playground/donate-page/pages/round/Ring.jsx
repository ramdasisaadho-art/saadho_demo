import { useEffect, useEffectEvent, useImperativeHandle, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion, token } from '#lib/motion.js';
import { colourOf, mixed } from '#components/ink/colour.js';
import { ramp } from '#components/ink/pigment.js';
import { lay, ringOf } from './brushRing.js';
import './ring.css';

/** The brush may lie this much broader than the ring's line, px, on each side: the canvas is larger by it. */
const OUT = 30;
/** As fine as the picture is drawn: more isn't seen in a stroke of the brush. */
const FINE = 2;
/** How soon the hand is at its pace, and slows down before it rests: a share of the way that is left, each second. */
const EASES = 2.6;

/** The theme's colours for the stroke: clay where the brush is put down, the late light's gold as it comes round. A few hairs are gold from the start. */
function paints() {
  const [clay, soft, gold, deep] = ['--clay-500', '--pigment-apricot', '--ochre', '--clay-600'].map((name) => colourOf(token(name)));
  const known = new Map();
  return (u, { tone }) => {
    const kind = tone > 0.8 ? 'gold' : tone < 0.24 ? 'deep' : 'body';
    const step = Math.round(u * 40);
    const key = `${kind}${step}`;
    if (!known.has(key)) {
      const late = ramp(step / 40, 0.3, 1);
      const body = mixed(mixed(clay, soft, 0.2), gold, 0.16 + 0.62 * late);
      const paint = { gold: mixed(gold, body, 0.25 * late), deep: mixed(deep, body, 0.25 + 0.6 * late), body }[kind];
      known.set(key, `rgb(${paint.map(Math.round).join(' ')})`);
    }
    return known.get(key);
  };
}

/**
 * A ring painted with one stroke of the brush, in the box its CSS gives it, at a hand's pace. It only ever goes on: what is painted stays.
 * ref.goTo(share)  the brush goes on to there, 0 to 1 of its way;  ref.box: its element
 * from, turn, press, dry, seed: the stroke (brushRing.js);  breadth: how broad, as a share of the ring's width
 * pace      how fast the hand goes at most, px a second
 * tells     the share of its way at which it says so, once: onTold()
 * Reduced motion: it is there, whole. A box of no size (display: none) is not painted.
 */
export function Ring({ ref, from, turn, press, dry, seed, breadth, pace = 900, tells, onTold, className }) {
  const canvas = useRef(null);
  const hand = useRef({ at: 0, goal: 0, speed: 0, frame: 0, told: false });
  const told = useEffectEvent(() => onTold?.());

  useEffect(() => {
    const el = canvas.current;
    const context = el.getContext('2d');
    const state = hand.current;
    let ring = null;
    let colour = null;
    let before = 0;

    const tell = () => {
      if (state.told || tells === undefined || state.at < tells) return;
      state.told = true;
      told();
    };
    const run = (now) => {
      const passed = Math.min(0.05, (now - before) / 1000);
      before = now;
      const left = state.goal - state.at;
      const wanted = Math.min(pace / ring.length, left * EASES);
      state.speed += (wanted - state.speed) * Math.min(1, passed * 5);
      const next = left < 0.0004 ? state.goal : Math.min(state.goal, state.at + state.speed * passed);
      lay(context, ring, state.at, next, colour);
      state.at = next;
      tell();
      state.frame = next < state.goal ? requestAnimationFrame(run) : 0;
    };
    state.start = () => {
      if (!ring) return;
      if (prefersReducedMotion()) {
        lay(context, ring, state.at, 1, colour);
        state.at = 1;
        tell();
      } else if (!state.frame && state.goal > state.at) {
        before = performance.now();
        state.frame = requestAnimationFrame(run);
      }
    };

    // As large as its box; what was painted already is painted again at once
    const measure = () => {
      const { offsetWidth: width, offsetHeight: height } = el.parentElement;
      ring = null;
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      if (!width || !height) return;
      const fine = Math.min(FINE, window.devicePixelRatio);
      el.width = Math.round((width + 2 * OUT) * fine);
      el.height = Math.round((height + 2 * OUT) * fine);
      context.setTransform(fine, 0, 0, fine, el.width / 2, el.height / 2);
      colour ??= paints();
      ring = ringOf({ rx: width / 2, ry: height / 2, from, turn, press, dry, seed, breadth: Math.max(9, width * breadth) });
      lay(context, ring, 0, state.at, colour);
      state.start();
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el.parentElement);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    };
  }, [from, turn, press, dry, seed, breadth, pace, tells]);

  useImperativeHandle(ref, () => ({
    goTo(share) {
      const state = hand.current;
      if (share <= state.goal) return;
      state.goal = Math.min(1, share);
      state.start?.();
    },
    box: canvas.current.parentElement,
  }));

  return (
    <span className={cx('round-ring', className)} style={{ '--ring-out': `${OUT}px` }} aria-hidden="true">
      <canvas ref={canvas} className="round-ring__paint" />
    </span>
  );
}
