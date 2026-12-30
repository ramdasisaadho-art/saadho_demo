/** Slow at both ends. */
export const calm = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
/** Slow at both ends, and hardly so: a camera that goes on from one way to the next. */
export const glides = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
/** Off at once, and long in coming to rest. */
export const settles = (t) => 1 - (1 - t) ** 3;

/**
 * Something goes its way: act(t) at every picture, t from 0 to 1. Resolves true once it is there, or false if it was stopped before.
 *
 *   const way = goes(900, calm, (t) => …);   way.stop(), way.hurry() (three times as fast from here), await way.over
 */
export function goes(lasts, ease, act) {
  let frame = 0;
  let end;
  let done = 0;
  let then = null;
  let pace = 1;
  const over = new Promise((resolve) => {
    end = resolve;
  });
  const step = (time) => {
    done += then === null ? 0 : ((time - then) * pace) / lasts;
    then = time;
    act(ease(Math.min(done, 1)));
    if (done < 1) frame = requestAnimationFrame(step);
    else end(true);
  };
  frame = requestAnimationFrame(step);
  return {
    over,
    hurry() {
      pace = 3;
    },
    stop() {
      cancelAnimationFrame(frame);
      end(false);
    },
  };
}
