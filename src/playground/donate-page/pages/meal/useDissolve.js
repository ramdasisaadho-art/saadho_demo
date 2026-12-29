import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How far a finger has to have gone, as a share of the picture, or how quick a flick is, for the next one to come. */
const ENOUGH = 0.2;
const FLICK_PX = 40;
const FLICK_MS = 320;
/** So far it is plain which way a finger goes. */
const TOLD_PX = 8;

/**
 * Pictures that lie over one another, and one comes over the other with a soft edge, from the side one asked it from: by a finger that draws it over,
 * as far as it goes, or all by itself after a press. The page scrolls as ever (touch-action: pan-y; passive listeners).
 *
 *   const { at, near, go, layer } = useDissolve(stage, count);
 *   <div ref={stage}>  <div ref={layer(i)} className="…" />   whose CSS draws `--meal-come` (0 to 1) and `data-side` ('left' | 'right')
 *
 * near: which of them are to be loaded: that on show, those beside it, and all that were seen
 * While a finger draws, the stage has `--meal-drawn` (0 to 1): how far the words of the one that goes have faded.
 */
export function useDissolve(stage, count) {
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(() => new Set([0, 1]));
  const layers = useRef([]);
  const top = useRef(1);
  // Where the finger left the one that comes, and from which side it does
  const from = useRef({ come: 0, side: 1 });
  const latest = useRef(at);

  const over = (i, side) => {
    const el = layers.current[i];
    el.style.zIndex = ++top.current;
    el.dataset.side = side > 0 ? 'right' : 'left';
    return el;
  };

  const go = useCallback((to, side = Math.sign(to - latest.current), come = 0) => {
    if (to < 0 || to >= count || to === latest.current) return false;
    from.current = { come, side };
    setNear((now) => new Set([...now, to - 1, to, to + 1]));
    setAt(to);
    return true;
  }, [count]);

  useLayoutEffect(() => {
    if (at === latest.current) return undefined;
    latest.current = at;
    const { come, side } = from.current;
    const el = layers.current[at];
    // It waits unseen until it is loaded
    el.style.setProperty('--meal-come', come);
    over(at, side);
    let isPast = false;
    const comes = () => {
      if (isPast) return;
      el.style.removeProperty('--meal-come');
      if (prefersReducedMotion()) el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
      else el.animate({ '--meal-come': [come, 1] }, { duration: ms('--dur-settle') * (1 - 0.45 * come), easing: token(come ? '--ease' : '--ease-calm') });
    };
    const image = el.querySelector('img');
    (image?.decode?.() ?? Promise.resolve()).then(comes, comes);
    return () => {
      isPast = true;
      el.style.removeProperty('--meal-come');
    };
  }, [at]);

  useEffect(() => {
    const el = stage.current;
    const ends = new AbortController();
    const on = (type, listener) => el.addEventListener(type, listener, { passive: true, signal: ends.signal });
    let start = null;
    let drawn = null;

    const share = (x) => Math.min(1, Math.abs(x) / el.clientWidth);
    /** It goes back to where it came from. */
    const back = () => {
      if (drawn) {
        const { el: layer, come } = drawn;
        layer.animate({ '--meal-come': [come, 0] }, { duration: ms('--dur-release'), easing: token('--ease-tone') }).finished.then(() => {
          if (layer !== layers.current[latest.current]) layer.style.zIndex = 0;
        }, () => {});
        layer.style.setProperty('--meal-come', 0);
      }
      el.style.removeProperty('--meal-drawn');
      drawn = null;
      start = null;
    };

    on('touchstart', ({ touches }) => {
      back();
      if (touches.length === 1) start = { x: touches[0].clientX, y: touches[0].clientY, at: performance.now(), isTold: false };
    });
    on('touchmove', ({ touches }) => {
      if (!start || prefersReducedMotion()) return;
      const [x, y] = [touches[0].clientX - start.x, touches[0].clientY - start.y];
      if (!start.isTold) {
        if (Math.hypot(x, y) < TOLD_PX) return;
        if (Math.abs(x) < Math.abs(y)) return back();
        start.isTold = true;
      }
      const side = x < 0 ? 1 : -1;
      const to = latest.current + side;
      if (drawn && drawn.to !== to) {
        drawn.el.style.setProperty('--meal-come', 0);
        drawn = null;
      }
      if (to < 0 || to >= count || !layers.current[to].querySelector('img')) return;
      drawn ??= { to, side, el: over(to, side) };
      drawn.come = share(x) * 0.9;
      drawn.el.style.setProperty('--meal-come', drawn.come);
      el.style.setProperty('--meal-drawn', Math.min(1, share(x) * 2.4));
    });
    on('touchend', ({ changedTouches: [{ clientX, clientY }] }) => {
      if (!start) return;
      const [x, y] = [clientX - start.x, clientY - start.y];
      const isFlick = performance.now() - start.at < FLICK_MS && Math.abs(x) > FLICK_PX && Math.abs(x) > 1.6 * Math.abs(y);
      const side = x < 0 ? 1 : -1;
      if ((isFlick || (drawn && share(x) > ENOUGH)) && go(latest.current + side, side, drawn?.come ?? 0)) {
        el.style.removeProperty('--meal-drawn');
        drawn = null;
        start = null;
      } else back();
    });
    on('touchcancel', back);
    return () => ends.abort();
  }, [stage, count, go]);

  return { at, near, go, layer: (i) => (el) => { layers.current[i] = el; } };
}
