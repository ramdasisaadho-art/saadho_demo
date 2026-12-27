/*
  A mouse's clicking wheel, smoothed in Safari.

  Safari moves the page by the whole of a notch in one frame, 40 to 370 px in a brisk turn
  (webkit.org/b/70198). Here a notch is a short glide instead: it sets out in the next frame, the notches
  after it add to it without a seam, and it never goes further than they asked. Chrome glides by itself, and is left alone.

  Only such a wheel is met. A trackpad, Apple's mouse, a wheel that comes finely, the keys and the scroll bar stay
  the browser's own, and so does all that is in doubt. Until a clicking wheel has been met the listener is passive,
  and it is again as soon as something finer comes: nobody's scrolling ever waits for the page.

  Over a playing film the wheel belongs to the film's own page, which gives it back to the browser: there the page
  still jumps, and a glide that brings a film under the pointer ends with the next notch.

  To turn it off: take the script that imports this out of SiteLayout.astro.
*/

/** How far a notch goes, as a part of what the system asks: its quickening for a brisk turn is in that already. */
const REACH = 1;
/** How soon the glide is over: at 24 nine tenths of a notch are behind one after 150 ms, and the last is over by 250. */
const PULL = 24;
/** How much of its pace a notch has at once, from 0 (it sets out softly) to 1 (with a jolt). */
const START = 0.3;

const FRAME = 1000 / 60;
/** A line is 40 px in Safari, and a clicking wheel tells lines in parts of 65536: a slow notch is 4.000244140625 px. */
const LINE = 40;
/** For so long after something finer all is taken to be of its kind, in ms. */
const FINER = 150;
/** The pointer rests, and what the page brings under it doesn't take its notches, as long as it moves less, in px. */
const RESTS = 6;

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** What is under way: { box, at, to, pace, seen, then, x, y }: at and to in px, pace in px a second, seen as the browser has it. */
let glide = null;
let frame = 0;
let finer = -Infinity;

/** Whether a turn is a clicking wheel's. A trackpad tells whole px, or parts of one that are no parts of a line. */
function isNotch({ deltaY, timeStamp }) {
  const parts = (deltaY / LINE) * 65536;
  const isLines = deltaY % LINE === 0 || (!Number.isInteger(deltaY) && Math.abs(parts - Math.round(parts)) < 0.01 + Math.abs(deltaY) / 5000);
  if (!isLines) finer = timeStamp;
  return timeStamp - finer > FINER;
}

const mostOf = (box) => box.scrollHeight - box.clientHeight;
const canGo = (box, from, by) => (by > 0 ? from < mostOf(box) - 1 : from > 0);

/** What a notch over `el` moves, as the browser would choose it, or null where that is left to the browser. */
function boxUnder(el, by) {
  for (; el && el !== root && el !== document.body; el = el.parentElement) {
    const { overflowY, overscrollBehaviorY, position } = getComputedStyle(el);
    // What fits has nothing to keep for itself: Safari passes over it, whatever its overscroll-behavior says
    if ((overflowY === 'auto' || overflowY === 'scroll') && mostOf(el) > 1) {
      if (canGo(el, el.scrollTop, by)) return el;
      if (overscrollBehaviorY !== 'auto') return null;
    }
    // It lies over the page, whatever it stands in
    if (position === 'fixed') break;
  }
  const isHeld = getComputedStyle(root).overflowY === 'hidden';
  return !isHeld && canGo(root, root.scrollTop, by) ? root : null;
}

const end = () => (glide = null);

/** One frame: a spring that never swings. Its pace goes on over from notch to notch, so there is no seam. */
function go(now) {
  frame = 0;
  if (!glide) return;
  const { box, to, seen } = glide;
  // Something else has moved it: that is where it is to be
  if (Math.abs(box.scrollTop - seen) > 1) return end();
  // As it sets out, a whole frame: it is the first answer to the hand
  const passed = Math.min(now - (glide.then ?? now - FRAME), 3 * FRAME) / 1000;
  const left = glide.at - to;
  const push = (glide.pace + PULL * left) * passed;
  const fades = Math.exp(-PULL * passed);
  glide.at = to + (left + push) * fades;
  glide.pace = (glide.pace - PULL * push) * fades;
  glide.then = now;
  const isThere = Math.abs(glide.at - to) < 1;
  // Safari keeps whole px, and would leave out the rest
  box.scrollTo({ top: Math.round(isThere ? to : glide.at), behavior: 'instant' });
  glide.seen = box.scrollTop;
  if (isThere) end();
  else frame = requestAnimationFrame(go);
}

function turn(e) {
  if (e.defaultPrevented || !e.deltaY) return;
  if (!isNotch(e)) {
    end();
    listen(meet);
    return;
  }
  if (e.deltaX || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.cancelable || calm.matches) return end();
  const by = e.deltaY * REACH;
  const { clientX: x, clientY: y } = e;
  const goesOn = glide && glide.box.contains(e.target) && Math.hypot(x - glide.x, y - glide.y) < RESTS && canGo(glide.box, glide.to, by);
  const box = goesOn ? glide.box : boxUnder(e.target, by);
  if (!box) return end();
  e.preventDefault();
  const isNew = glide?.box !== box;
  // The other way: what was left of the way is let go
  if (isNew || by * (glide.to - glide.at) < 0) {
    const at = box.scrollTop;
    glide = { box, at, to: at, pace: 0, seen: at, then: null };
  }
  const to = Math.min(Math.max(glide.to + by, 0), mostOf(box));
  glide.pace += START * PULL * (to - glide.to);
  Object.assign(glide, { to, x, y });
  frame ||= requestAnimationFrame(go);
}

/** The first notch goes by the browser: it is the smallest, and only from then on is it asked to wait for us. */
function meet(e) {
  if (e.deltaY && isNotch(e)) listen(turn);
}

function listen(how) {
  removeEventListener('wheel', how === turn ? meet : turn);
  addEventListener('wheel', how, { passive: how !== turn });
}

// Only WebKit on a Mac says this of a wheel
if (typeof WheelEvent !== 'undefined' && 'webkitDirectionInvertedFromDevice' in WheelEvent.prototype) {
  listen(meet);
  // The hand does something else
  ['pointerdown', 'keydown'].forEach((hand) => addEventListener(hand, end, { capture: true, passive: true }));
}
