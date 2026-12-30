/*
  The stage's own time: everything that moves on it by CSS or by the browser's animations (transitions,
  keyframes, el.animate()) at another speed, or stopped and taken through by hand. What a script draws
  by the clock, and its timers, go on at their own pace: nothing can reach those.

    setSpeed(0.1)   everything on the stage, now and from here on;  setSpeed(0): stopped
    begin()         what starts to move from now on is one movement; said before the change that starts it
    setAt(0.4)      where in that movement things stand, while they are stopped: 0 to 1
    settle()        whatever is on its way is there;  settleAll(): and what follows from it
    done()          once nothing is on its way any more
*/
/** In frames: a quarter of a second, and three seconds. */
const QUIET = 15;
const AT_MOST = 180;

let speed = 1;
let at = 0.5;
let frame = 0;
/** What moves in the movement that is held. */
let held = [];
let before = new WeakSet();
const own = new WeakMap(); // each animation's own rate

const endless = (a) => a.effect.getComputedTiming().endTime === Infinity;
// What goes with the scroll (animation-timeline, ScrollTimeline) has no time of its own: finished or given another rate, it would never follow the scroll again
const byClock = (a) => !a.timeline || a.timeline instanceof DocumentTimeline;
const moving = () => document.getAnimations().filter((a) => a.effect?.target && byClock(a));
/** How long an animation takes, from the start: an endless one, once through. */
const lengthOf = (a) => {
  const { delay, duration, endTime } = a.effect.getComputedTiming();
  return endTime === Infinity ? delay + duration : endTime;
};
/** How long the movement is, in ms: of what comes to an end, if anything does. */
function length() {
  const ends = held.filter((a) => !endless(a));
  return Math.max(0, ...(ends.length ? ends : held).map(lengthOf));
}

function place() {
  const whole = length();
  for (const a of held) a.currentTime = endless(a) ? at * whole : Math.min(at * whole, lengthOf(a));
  window.parent.dispatchEvent(new CustomEvent('playground:length', { detail: whole }));
}

/** Each frame, since anything may have begun to move since the last. */
function keep() {
  if (speed === 0) {
    const here = held.filter((a) => a.playState !== 'idle');
    const come = moving().filter((a) => !held.includes(a));
    for (const a of come) a.pause();
    const isNew = come.filter((a) => !before.has(a));
    if (isNew.length || here.length !== held.length) {
      held = [...here, ...isNew];
      place();
    }
  } else {
    for (const a of moving()) {
      if (!own.has(a)) own.set(a, a.playbackRate);
      const rate = own.get(a) * speed;
      if (a.playbackRate !== rate) a.playbackRate = rate;
    }
  }
  frame = speed === 1 ? 0 : requestAnimationFrame(keep);
}

export function setSpeed(to) {
  if (speed === 0 && to !== 0) {
    // Played on from where it was held; at its end, playing would begin it again
    for (const a of moving().filter((m) => m.playState === 'paused')) a.currentTime >= lengthOf(a) && !endless(a) ? a.finish() : a.play();
    held = [];
  }
  speed = to;
  cancelAnimationFrame(frame);
  keep();
}

export function setAt(to) {
  at = to;
  if (speed === 0) place();
}

export function begin() {
  if (speed === 0) settle();
  held = [];
  before = new WeakSet(moving());
  if (speed === 0) place();
}

export function settle() {
  // One that keeps its end is still there once it has ended
  const last = moving().filter((a) => !endless(a) && a.playState !== 'finished');
  for (const a of last) a.finish();
  return last.length > 0;
}

let settling = null;
/** Whatever is on its way is there, and so is what only sets out once that is: until nothing has begun for
    a moment, which is how long it stands before a way is played. Asked again meanwhile, the one before leaves off and is over with the
    last: otherwise one would end what the other lets begin. */
export function settleAll() {
  const isLast = () => settling === mine;
  const mine = Promise.resolve().then(async () => {
    for (let quiet = 0, all = 0; quiet < QUIET && all < AT_MOST && isLast(); quiet++, all++) {
      if (settle()) quiet = 0;
      await frames(1);
    }
    return isLast() ? undefined : settling;
  });
  settling = mine;
  return mine;
}

export const frames = (n) => new Promise((then) => (function next(left) { if (left) requestAnimationFrame(() => next(left - 1)); else then(); })(n));

export async function done() {
  await frames(3);
  while (moving().some((a) => !endless(a) && a.playState === 'running')) await frames(1);
}
