import { useLayoutEffect } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { readPace } from '#lib/pace.js';
import { fetchNear } from './fetchNear.js';

/** A photograph that hasn't come by then no longer keeps the words waiting, in ms. */
const WAITS = 1600;
/** Where the words that belong to it begin to come, as a share of the way. */
const SAY_AT = 0.62;

const boxOf = (el) => el.getBoundingClientRect();

/**
 * A line parts once, by itself: its halves stand close together, then go to their places, and the photograph opens between them, at their edges.
 * The first screen does so as soon as its photograph is there; what stands further down, as one comes to it. Seen already, or with reduced motion, it
 * is simply there.
 *
 * whole:  a ref to what holds it. In it data-half="first" and "second" are the halves, data-opens the photograph's frame, data-after what comes last, by light
 * now:    it is on the first screen
 * across: the way the halves go: () => true for sideways, false for up and down, asked as it begins
 * from:   'middle': both halves move;  'first': the first stands, the second goes
 * grows:  the photograph is there from the start, as high as a line, and grows whole: for a face, which is never cut on the way
 */
export function useParted(whole, { now = false, across = () => false, from = 'middle', grows = false } = {}) {
  useLayoutEffect(() => {
    const el = whole.current;
    if (prefersReducedMotion() || (!now && boxOf(el).top < window.innerHeight)) return undefined;
    const frame = el.querySelector('[data-opens]');
    const photo = frame.querySelector('img');
    let motions = [];
    let timer;
    let isOn = false;

    // Held at its first moment, until it may go
    const hold = () => {
      const [first, second] = ['first', 'second'].map((which) => el.querySelector(`[data-half="${which}"]`));
      const isAcross = across();
      const { width, height } = boxOf(frame);
      const small = grows ? parseFloat(getComputedStyle(first).lineHeight) / height : 0;
      const way = (isAcross ? width : height) * (1 - small);
      const [a, b] = from === 'middle' ? [way / 2, -way / 2] : [0, -way];
      const shift = (by) => (isAcross ? `translateX(${by}px)` : `translateY(${by}px)`);
      const cut = from === 'middle' ? '50%' : '100%';
      const closed = isAcross ? `inset(0 ${cut} 0 ${from === 'middle' ? cut : 0})` : `inset(${from === 'middle' ? cut : 0} 0 ${cut} 0)`;
      const pace = readPace(getComputedStyle(el).getPropertyValue('--between-first'));
      const how = { duration: pace.ms, easing: pace.css, fill: 'backwards' };
      const isALine = !isAcross || Math.abs(boxOf(first).top - boxOf(second).top) < height;
      motions = [
        first.animate({ transform: [shift(a), 'none'] }, how),
        // On a line of its own it doesn't stand beside the photograph, and stays
        isALine && second.animate({ transform: [shift(b), 'none'] }, how),
        grows ? frame.animate({ scale: [small, 1] }, how) : frame.animate({ clipPath: [closed, 'inset(0)'] }, how),
        !grows && photo.animate({ scale: [1.06, 1] }, { ...how, easing: token('--ease-calm') }),
        ...[...el.querySelectorAll('[data-after]')].map((one) =>
          one.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), delay: pace.ms * SAY_AT, easing: token('--ease-tone'), fill: 'backwards' }),
        ),
      ].filter(Boolean);
      motions.forEach((one) => one.pause());
    };
    // As soon as its photograph is there
    const goes = () => {
      timer = setTimeout(go, WAITS);
      photo.decode().then(go, go);
    };
    const go = () => {
      clearTimeout(timer);
      if (isOn) return;
      isOn = true;
      motions.forEach((one) => one.play());
    };

    let watch;
    let fetching;
    hold();
    if (now) goes();
    else {
      fetching = fetchNear(el);
      watch = new IntersectionObserver(
        ([{ isIntersecting, boundingClientRect }]) => {
          if (!isIntersecting && boundingClientRect.top > 0) return;
          watch.disconnect();
          goes();
        },
        { rootMargin: '0px 0px -22% 0px' },
      );
      watch.observe(frame);
    }
    return () => {
      clearTimeout(timer);
      watch?.disconnect();
      fetching?.();
      motions.forEach((one) => one.cancel());
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
