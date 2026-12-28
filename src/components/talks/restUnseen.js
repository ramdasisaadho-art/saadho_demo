/*
  A page that is left for another is styled and laid out once more by the browser before the next one is seen, all of it: with 200
  cards that is 0.4 s after the press. So what nobody sees of a long list rests meanwhile (content-visibility). Each keeps the very
  height it has, so nothing moves, and comes back to by the reader it is there as it was, also before it has been woken.
*/

/** From so many on it is worth it. */
const LONG = 30;
/** What is nearer to the screen than this, in px, may still reach into it: a shadow, an open paper. */
const NEAR = 200;
/** Still here so long after the press, in ms, the page wasn't left. */
const STAYS = 10000;
/** So many are woken at once: a few ms of layout. */
const FEW = 12;

let resting = [];
let timer;

export function restUnseen(all) {
  if (all.length < LONG) return;
  // (Some may still rest from the last time)
  const seen = [...all].filter((el) => !resting.includes(el)).map((el) => ({ el, box: el.getBoundingClientRect() }));
  const far = seen.filter(({ el, box }) => (box.bottom < -NEAR || box.top > window.innerHeight + NEAR) && !el.querySelector('iframe'));
  far.forEach(({ el, box }) => {
    el.style.contentVisibility = 'auto';
    el.style.containIntrinsicSize = `${box.width}px ${box.height}px`;
  });
  resting.push(...far.map(({ el }) => el));
  clearTimeout(timer);
  timer = setTimeout(wake, STAYS);
}

/** They are woken, a few at a time, while nothing else is going on. */
export function wake() {
  clearTimeout(timer);
  resting.splice(0, FEW).forEach((el) => {
    el.style.contentVisibility = '';
    el.style.containIntrinsicSize = '';
  });
  if (resting.length) timer = setTimeout(() => (window.requestIdleCallback ?? requestAnimationFrame)(wake), 30);
}
