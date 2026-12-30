import { useLayoutEffect, useRef } from 'react';
import { comesUp, ms, prefersReducedMotion, token } from '#lib/motion.js';

/** So many points on the way round: between two of them it goes straight, which nobody sees. */
const POINTS = 24;
/** A picture whose way would lead through the large one goes by its light, this much further round, and comes again so on the other side. Degrees */
const ASIDE = 24;

const number = (style, name) => parseFloat(style.getPropertyValue(name)) || 0;
/** Where its sheet has a picture (causes.css): the angle, how far from the middle (0 to 1), and how broad it is, px. */
const placeOf = (el) => {
  const style = getComputedStyle(el);
  return { angle: number(style, '--angle'), far: number(style, '--far'), wide: el.offsetWidth };
};
const between = (one, next, s) => one + (next - one) * s;

/**
 * The pictures go round on their line to their new places, each growing or shrinking on the way. Where the places are is the sheet's to say; here is only the way.
 *
 *   const { circle, remember } = useGoesRound(front);
 *   <div ref={circle}> <button data-goes-round …/> … </div>
 *   remember(); setFront(next);        // just before they change
 *
 * Reduced motion: each comes up by its light where it is now.
 */
export function useGoesRound(front) {
  const circle = useRef(null);
  const were = useRef(null);
  const ways = useRef(new Map());
  const all = () => [...circle.current.querySelectorAll('[data-goes-round]')];

  const remember = () => {
    were.current = new Map(
      all().map((el) => {
        const { way, from, to } = ways.current.get(el) ?? {};
        const s = way?.playState === 'running' ? way.effect.getComputedTiming().progress : null;
        // (still on its way: from where it is just now)
        return [el, s === null ? placeOf(el) : { angle: between(from.angle, to.angle, s), far: between(from.far, to.far, s), wide: between(from.wide, to.wide, s) }];
      }),
    );
  };

  useLayoutEffect(() => {
    if (!were.current) return;
    const { offsetWidth, offsetHeight } = circle.current;
    const isLargeOnLine = all().some((el) => el.dataset.place === '0' && placeOf(el).far > 0);
    const point = ({ angle, far }) => {
      const turned = (angle * Math.PI) / 180;
      return [(Math.sin(turned) * far * offsetWidth) / 2, (-Math.cos(turned) * far * offsetHeight) / 2];
    };
    for (const el of all()) {
      const from = were.current.get(el);
      const to = placeOf(el);
      if (!from || (from.angle === to.angle && from.far === to.far && from.wide === to.wide)) continue;
      if (prefersReducedMotion()) {
        comesUp(el);
        continue;
      }
      // Out of the middle, or into it, it goes straight
      if (!from.far) from.angle = to.angle;
      const ends = to.far ? to.angle : from.angle;
      const goesAside = isLargeOnLine && from.angle * ends < 0 && Math.abs(from.angle - ends) < 180;
      // The shorter way round
      const by = goesAside ? 0 : ((((ends - from.angle + 180) % 360) + 360) % 360) - 180;
      const [x, y] = point(to);
      const at = (s) => {
        if (!goesAside) return { angle: from.angle + by * s, far: between(from.far, to.far, s), wide: between(from.wide, to.wide, s), light: 1 };
        const isGone = s >= 0.5;
        const here = isGone ? to : from;
        const out = isGone ? (1 - s) * 2 : s * 2;
        return { angle: here.angle + Math.sign(here.angle) * ASIDE * out, far: here.far, wide: here.wide, light: Math.max(0, 1 - out * 1.25) };
      };
      const frames = Array.from({ length: POINTS + 1 }, (_, i) => {
        const now = at(i / POINTS);
        const [left, top] = point(now);
        return { transform: `translate(${(left - x).toFixed(1)}px, ${(top - y).toFixed(1)}px) scale(${(now.wide / to.wide).toFixed(4)})`, opacity: now.light };
      });
      const way = el.animate(frames, { duration: ms('--dur-bloom') * 1.5, easing: token('--ease-calm') });
      ways.current.set(el, { way, from, to: { ...to, angle: from.angle + by } });
    }
    were.current = null;
  }, [front]);

  return { circle, remember };
}
