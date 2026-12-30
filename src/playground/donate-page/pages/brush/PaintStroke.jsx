import { useEffect, useEffectEvent, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { prefersReducedMotion } from '#lib/motion.js';
import { createBrush } from './paint.js';
import './paint-stroke.css';

/** The last hairs come so far behind the brush, px. */
const BEHIND = 180;
/** Further than any stroke: it is done. */
const DONE = 1e6;
const DRIES_MS = 2200;
/** A hand: it sets out softly, and is slow to leave. */
const hand = (t) => 1 - (1 - t ** 1.35) ** 2;

/**
 * One stroke of clay in its box, laid from one end to the other once it `goes`, and then at rest. Reduced motion: it is there, by light.
 * It is laid once: in another room, or with another `draw` (a tablet is turned), it is there at once in its new shape.
 * draw(width, height, box)  the stroke for that room: what the brush holds (paint.js). Asked again whenever the box, or what `watch` names, has another size
 * takes, waits              how long the brush is on its way, and how long until it comes, ms
 * onFront(px)               how far it has come; Infinity when it is done, or where nothing moves
 * onUnable()                the browser can't paint, or has let the painting go: what stands on the stroke has to do without
 */
export function PaintStroke({ draw, goes, takes, waits = 0, watch, onFront, onUnable, className }) {
  const box = useRef(null);
  const brush = useRef(null);
  const shapeOf = useEffectEvent((el) => draw(el.offsetWidth, el.offsetHeight, el));
  const tell = useEffectEvent((px) => onFront?.(px));
  const unable = useEffectEvent(() => onUnable?.());

  useEffect(() => {
    const el = box.current;
    const canvas = el.appendChild(document.createElement('canvas'));
    const own = createBrush(canvas);
    if (!own) {
      canvas.remove();
      unable();
      return undefined;
    }
    const state = { front: -BEHIND * 2, wet: 1, length: 0, lay: () => own.lay(state.front, state.wet) };
    brush.current = state;
    const hold = () => {
      const [width, height] = [el.offsetWidth, el.offsetHeight];
      if (!width || !height) return;
      const shape = shapeOf(el);
      state.length = shape.isDown ? height : width;
      own.hold({ width, height, ...shape });
      state.lay();
    };
    state.hold = hold;
    // The computer has taken the painting away: the words have to stand on the bare paper
    const lost = () => {
      brush.current = null;
      canvas.remove();
      unable();
    };
    canvas.addEventListener('webglcontextlost', lost);
    const size = new ResizeObserver(hold);
    size.observe(el);
    (watch ? el.parentElement.querySelectorAll(watch) : []).forEach((other) => size.observe(other));
    document.fonts.ready.then(() => brush.current === state && hold());
    return () => {
      size.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      own.leave();
      canvas.remove();
      brush.current = null;
    };
  }, [watch]);

  useEffect(() => brush.current?.hold(), [draw]);

  useEffect(() => {
    const state = brush.current;
    if (!goes || !state) return undefined;
    const rest = () => {
      state.front = DONE;
      state.wet = 0;
      state.lay();
      tell(Infinity);
    };
    if (prefersReducedMotion()) {
      rest();
      return undefined;
    }
    let frame;
    let began;
    const next = (now) => {
      if (brush.current !== state) return;
      began ??= now + waits;
      const gone = Math.max(0, now - began);
      if (gone < takes) {
        state.front = -20 + (state.length + BEHIND + 20) * hand(gone / takes);
        tell(state.front);
      } else {
        if (state.front < state.length + BEHIND) tell(Infinity);
        // It dries where it left the paper
        state.front = Math.max(state.length + BEHIND, state.front);
        state.wet = Math.max(0, 1 - (gone - takes) / DRIES_MS) ** 2;
      }
      state.lay();
      if (state.wet > 0) frame = requestAnimationFrame(next);
      else rest();
    };
    frame = requestAnimationFrame(next);
    return () => cancelAnimationFrame(frame);
  }, [goes, takes, waits]);

  return <span ref={box} className={cx('brush-paint', goes && 'is-here', className)} aria-hidden="true" />;
}
