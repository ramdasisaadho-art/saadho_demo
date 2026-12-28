/*
  What is on its way now, of all that the two pieces beside this bring in (litWhenLoaded.js, arrives.js). It is run from script
  (el.animate), so it stands beside whatever transitions an element has of its own, and leaves nothing on it once it is over.
*/

// What is found or loaded a moment after a leap still belongs to it: the browser tells of it a frame or two later
const HOLD_MS = 250;

const moving = new Set();
let stilledAt = -Infinity;

/** Takes an animation for one of those: beStill() cuts it short. */
export function onItsWay(animation) {
  moving.add(animation);
  animation.onfinish = animation.oncancel = () => moving.delete(animation);
}

/** One goes faster: what is on its way keeps up. rate: how many times faster than it would come at ease */
export const hurry = (rate) => moving.forEach((animation) => animation.playbackRate < rate && animation.updatePlaybackRate(rate));

/** Whatever is on its way is there, at once, and what comes in the next moment does so without a movement. */
export function beStill() {
  stilledAt = performance.now();
  moving.forEach((animation) => animation.cancel());
}

export const isStill = () => performance.now() - stilledAt < HOLD_MS;
