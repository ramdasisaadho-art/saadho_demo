import { useCallback, useEffect, useEffectEvent, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

/** The picture follows the page a little after it, so that a wheel's notches melt into one another. */
const FOLLOWS_MS = 80;
/** From one to the next by a press or a swipe, and as much more for each it passes. */
const GOES_MS = 1100;
const PASSES_MS = 420;
/** A finger has gone from one to the next after so much of the window. */
const SWIPE = 0.6;
/** So quick a flick, in px a ms, goes on to the next. */
const FLICK = 0.35;

const within = (v, most) => Math.min(Math.max(v, 0), most);
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/**
 * How far one is between several things that share one place in the window, told by the page's own scrolling: 0 the first, 1 the second, 1.5 halfway to the
 * third. The page is never held: the place stays in the window for as long as it is higher than it (its CSS says how much), and a press or a swipe only
 * scrolls the page there.
 *
 * count:    how many there are
 * onAt(at): asked while it changes, and once at the start
 * Returns { room, stage: refs to the part of the page and to what stays in the window;  go(i): to one of them;  swipe: handlers for the stage;
 *           again(): asks onAt once more where it is, as something of it has changed its size }
 */
export function useWorldsWay(count, onAt) {
  const room = useRef(null);
  const stage = useRef(null);
  const run = useRef(0);
  const asks = useRef(null);
  const tell = useEffectEvent(onAt);
  const last = count - 1;

  /** Where the page is when `at` is reached; and the other way round. */
  const long = () => room.current.offsetHeight - stage.current.offsetHeight;
  const topOf = useCallback((at) => window.scrollY + room.current.getBoundingClientRect().top + (at / last) * long(), [last]);
  const target = useCallback(() => within((-room.current.getBoundingClientRect().top / Math.max(1, long())) * last, last), [last]);

  useEffect(() => {
    let frame = 0;
    let at = null;
    let then = 0;
    const step = (time) => {
      frame = 0;
      const to = target();
      const gone = then ? Math.min(64, time - then) : 16;
      then = time;
      const next = at === null || prefersReducedMotion() ? to : to + (at - to) * Math.exp(-gone / FOLLOWS_MS);
      const isThere = Math.abs(next - to) < 0.0006;
      const was = at;
      at = isThere ? to : next;
      if (at !== was) tell(at);
      if (isThere) then = 0;
      else frame = requestAnimationFrame(step);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(step);
    };
    asks.current = () => {
      at = null;
      wake();
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [target]);

  const stop = useCallback(() => cancelAnimationFrame(run.current), []);
  // Whoever takes the page in hand has it
  useEffect(() => {
    const kinds = ['wheel', 'touchstart', 'keydown'];
    kinds.forEach((kind) => window.addEventListener(kind, stop, { passive: true }));
    return () => {
      stop();
      kinds.forEach((kind) => window.removeEventListener(kind, stop));
    };
  }, [stop]);

  const go = useCallback((i, lasts) => {
    stop();
    const to = topOf(i);
    const from = window.scrollY;
    if (prefersReducedMotion()) {
      window.scrollTo({ top: to, behavior: 'instant' });
      return;
    }
    const steps = Math.abs(to - from) / Math.max(1, long() / last);
    const all = lasts ?? GOES_MS + PASSES_MS * Math.max(0, steps - 1);
    const begun = performance.now();
    const step = (time) => {
      const t = within((time - begun) / all, 1);
      window.scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' });
      if (t < 1) run.current = requestAnimationFrame(step);
    };
    run.current = requestAnimationFrame(step);
  }, [last, stop, topOf]);

  // A finger across takes the hands along; the page goes up and down as ever (touch-action: pan-y)
  const finger = useRef(null);
  const swipe = {
    onPointerDown(e) {
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      finger.current = { x: e.clientX, y: e.clientY, at: null, seen: [[e.timeStamp, e.clientX]] };
    },
    onPointerMove(e) {
      const { current: it } = finger;
      if (!it || !e.isPrimary) return;
      const [x, y] = [e.clientX - it.x, e.clientY - it.y];
      if (it.at === null) {
        if (Math.abs(x) < 10 || Math.abs(x) < Math.abs(y) * 1.2) return;
        stop();
        it.at = target();
        it.x = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
      it.seen = [...it.seen.slice(-4), [e.timeStamp, e.clientX]];
      window.scrollTo({ top: topOf(within(it.at - x / (window.innerWidth * SWIPE), last)), behavior: 'instant' });
    },
    onPointerUp() {
      const { current: it } = finger;
      finger.current = null;
      if (!it || it.at === null) return;
      const [[t0, x0], [t1, x1]] = [it.seen[0], it.seen.at(-1)];
      const pace = (x1 - x0) / Math.max(1, t1 - t0);
      const at = target();
      const to = Math.abs(pace) > FLICK ? (pace < 0 ? Math.floor(at + 1) : Math.ceil(at - 1)) : Math.round(at);
      go(within(to, last), 620);
    },
    onPointerCancel() {
      finger.current = null;
    },
  };
  const again = useCallback(() => asks.current?.(), []);
  return { room, stage, go, swipe, again };
}
