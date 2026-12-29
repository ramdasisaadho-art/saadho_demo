import { useMemo, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { fly, seen, viewIn } from '../flight.js';

/**
 * The photographs in the air over the giving. Each is one element, unseen while it lies still; what stands at rest in the layout is hidden as long
 * as they are on their way (`data-flying` on the air's parent), and is seen again as they arrive in the very same frames.
 *
 *   air.cross(from, to, { top, duration, curve, outOf, stays })   from, to: { [key]: { photo, frame } }. What is in both goes over; where the
 *                    photograph is another one there, the first goes along and dissolves into it. What is only in `to` comes out of the frame
 *                    `outOf`, or by its light; what is only in `from` goes by its light. top: the key that lies over all. stays: they are left there
 *                    Returns a promise: whether nothing else has begun since
 *   air.over({ photo, from, to, duration, then })   one alone, over what is there
 *   air.clear()      all of them are gone, and what is at rest is seen
 */
export function useAir(photos) {
  const ref = useRef(null);
  const els = useRef({});
  return useMemo(() => {
    let run = 0;
    let layer = 0;
    const flying = new Set();
    const known = Object.fromEntries(photos.map((photo) => [photo.name, photo]));

    const lights = (el, opacity, duration, delay = 0) =>
      el.animate({ opacity }, { duration, delay, easing: token('--ease-tone'), fill: 'both' });

    /** One photograph takes off. light: 'in' | 'out' */
    function go({ photo: { name }, from, to, over, light, duration, curve, delay }) {
      const el = els.current[name];
      const photo = known[name];
      const isUp = flying.has(name);
      el.getAnimations().filter((one) => one.effect.getKeyframes()[0].opacity !== undefined).forEach((one) => one.cancel());
      el.style.visibility = 'visible';
      el.style.zIndex = over;
      flying.add(name);
      const quick = Math.min(duration, ms('--dur-slow'));
      if (light === 'in') lights(el, [0, 1], quick, delay ?? 0);
      if (light === 'out') lights(el, [1, 0], quick, delay ?? 0);
      return fly(el, photo, viewIn(photo, to), { duration, curve, from: isUp && seen(el) ? undefined : viewIn(photo, from ?? to) });
    }

    function clear() {
      run += 1;
      delete ref.current.parentElement.dataset.flying;
      for (const name of flying) {
        const el = els.current[name];
        el.getAnimations().forEach((one) => one.cancel());
        el.style.visibility = '';
      }
      flying.clear();
    }

    async function cross(from, to, { top, duration, curve, outOf, stays = false }) {
      const mine = ++run;
      const still = prefersReducedMotion();
      ref.current.parentElement.dataset.flying = '';
      const moves = [];
      const area = ({ frame }) => frame.w * frame.h;
      for (const key of new Set([...Object.keys(from), ...Object.keys(to)])) {
        const [a, b] = [from[key], to[key]];
        const over = (key === top ? 40 : 10) + (b && a && area(b) > area(a) ? 4 : 0);
        if (a && b) {
          const isOther = a.photo !== b.photo;
          moves.push({ photo: b.photo, from: a.frame, to: b.frame, over, ...(b.isButton && { light: 'out', delay: duration * 0.45 }) });
          // It leaves together with the other, and gives way to it before they arrive
          if (isOther) moves.push({ photo: a.photo, from: a.frame, to: b.frame, over: over + 1, light: 'out', delay: duration * 0.12 });
        } else if (b) moves.push(outOf && !still ? { photo: b.photo, from: outOf, to: b.frame, over: 5 } : { photo: b.photo, to: b.frame, over: 5, light: 'in', delay: duration * 0.35 });
        else moves.push({ photo: a.photo, to: a.frame, over: 5, light: 'out' });
      }
      await Promise.all([...moves.map((move) => go({ duration, curve, ...move })), new Promise((done) => setTimeout(done, duration))]);
      const isLast = mine === run;
      if (isLast && !stays) clear();
      return isLast;
    }

    async function over({ photo, from, to, duration, then }) {
      const mine = ++run;
      layer += 1;
      await go({ photo, from, to, over: 60 + layer, duration });
      then();
      // (first what stands there is drawn, then this one goes)
      requestAnimationFrame(() => mine === run && clear());
    }

    return {
      ref,
      picture: (name) => (el) => void (els.current[name] = el),
      cross,
      over,
      clear,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
