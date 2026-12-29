import { drawn, ms, prefersReducedMotion, token } from '#lib/motion.js';
import { readPace } from '#lib/pace.js';

/*
  A photograph that moves from one place to another, and changes its size on the way, without ever being stretched.

  It is one element for good, laid at the top left of what holds it (`position: absolute`) and as large as the whole photograph; it is moved by
  `transform` and cut to its frame by `clip-path`. What one sees of it is a VIEW:

    { x, y, w, h, r }   the frame: where it stands in what holds it, its size and its corners, in px
    { s, cx, cy }       how large the photograph lies in it (px for one of its own), and which of its points is at the frame's middle

  viewIn() finds the view for a frame, so that what must not be cut (`keep`, a face) is whole in it. On the way the frame goes straight from the
  one to the other, and at every step the photograph is laid in it anew by the same rule: it fills the frame, and the face stays whole.

    lay(el, photo, view)              at once
    fly(el, photo, view, pace?)       from where it is now, also from the midst of another flight. Reduced motion: it comes up there by its light
    seen(el)                          the view one sees now, or null

  photo: { size: [width, height], at: [x, y], keep: [left, top, right, bottom], narrow?: { under, within } }, all shares of the photograph (photos.js)
*/

// Into so many steps a flight is cut: between two of them the browser goes straight
const STEPS = 28;

const mix = (a, b, p) => a + (b - a) * p;
const clamp = (n, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.min(Math.max(n, lo), hi));

/** The middle of the frame on one axis, so that the part kept is whole in it (as far as it fits), and the photograph fills it. half: of the frame, in the photograph's px */
const held = (middle, half, [from, to], all) => clamp(clamp(middle, to - half, from + half), half, all - half);

/** How the photograph lies in a frame: { s, cx, cy } added to it. */
function fill(photo, frame, { s = 0, cx, cy } = {}) {
  const [w, h] = photo.size;
  const keep = photo.keep ?? [photo.at[0], photo.at[1], photo.at[0], photo.at[1]];
  const scale = Math.max(s, frame.w / w, frame.h / h);
  const half = { x: frame.w / scale / 2, y: frame.h / scale / 2 };
  // (a part too wide for the frame gives no hold: then the point asked for counts)
  const kept = (lo, hi, all, room) => ((hi - lo) * all > room * 2 ? [NaN, NaN] : [lo * all, hi * all]);
  const [x0, x1] = kept(keep[0], keep[2], w, half.x);
  const [y0, y1] = kept(keep[1], keep[3], h, half.y);
  const x = cx ?? photo.at[0] * w;
  const y = cy ?? photo.at[1] * h;
  return {
    ...frame,
    s: scale,
    cx: Number.isNaN(x0) ? clamp(x, half.x, w - half.x) : held(x, half.x, [x0, x1], w),
    cy: Number.isNaN(y0) ? clamp(y, half.y, h - half.y) : held(y, half.y, [y0, y1], h),
  };
}

/** The view of a photograph in a frame { x, y, w, h, r }. In one narrower than `narrow.under` (width by height) only what is `within` is shown. */
export function viewIn(photo, frame) {
  const { narrow } = photo;
  if (!narrow || frame.w / frame.h >= narrow.under) return fill(photo, frame);
  const [x0, y0, x1, y1] = narrow.within;
  const [w, h] = photo.size;
  const part = [(x1 - x0) * w, (y1 - y0) * h];
  const s = Math.max(frame.w / part[0], frame.h / part[1]);
  const half = { x: frame.w / s / 2, y: frame.h / s / 2 };
  return { ...frame, s, cx: clamp(((x0 + x1) / 2) * w, x0 * w + half.x, x1 * w - half.x), cy: clamp(photo.at[1] * h, y0 * h + half.y, y1 * h - half.y) };
}

/** p of the way from one view to another */
function between(photo, a, b, p) {
  if (p <= 0) return a;
  if (p >= 1) return b;
  const go = (key) => mix(a[key], b[key], p);
  return fill(photo, { x: go('x'), y: go('y'), w: go('w'), h: go('h'), r: go('r') }, { s: go('s'), cx: go('cx'), cy: go('cy') });
}

/** …as the element has it. k: how large the element itself is drawn */
function styleOf(photo, { x, y, w, h, r, s, cx, cy }, k) {
  const z = s / k;
  const left = (cx * s - w / 2) / z;
  const top = (cy * s - h / 2) / z;
  const right = photo.size[0] * k - left - w / z;
  const bottom = photo.size[1] * k - top - h / z;
  const px = (n) => `${Math.max(0, n).toFixed(2)}px`;
  return {
    transform: `translate(${(x - left * z).toFixed(2)}px, ${(y - top * z).toFixed(2)}px) scale(${z.toFixed(5)})`,
    clipPath: `inset(${px(top)} ${px(right)} ${px(bottom)} ${px(left)} round ${px(r / z)})`,
  };
}

/** What each element is at: { photo, k, view, from?, flight? } */
const known = new WeakMap();

function write(el, photo, view, k) {
  el.style.width = `${photo.size[0] * k}px`;
  el.style.height = `${photo.size[1] * k}px`;
  Object.assign(el.style, styleOf(photo, view, k));
}

export function lay(el, photo, view) {
  known.get(el)?.flight?.cancel();
  write(el, photo, view, view.s);
  known.set(el, { photo, view });
}

export function seen(el) {
  const is = known.get(el);
  if (!is) return null;
  const { flight, photo, from, view, at } = is;
  if (!flight || flight.playState === 'finished') return view;
  return between(photo, from, view, at(flight.effect.getComputedTiming().progress ?? 0));
}

/** Where it is, or is going */
export const goal = (el) => known.get(el)?.view ?? null;

/**
 * pace: { ms, curve: '--ease-unfold', delay, from: a view to begin with }. In the midst of a flight it goes on at once ('--ease').
 * Returns a promise: true once it has arrived, false if something else came between.
 */
export async function fly(el, photo, view, { duration, curve = '--ease-unfold', delay = 0, from: begin } = {}) {
  const from = begin ?? seen(el);
  if (!from || prefersReducedMotion()) {
    const isNew = !from || ['x', 'y', 'w', 'h'].some((key) => Math.abs(from[key] - view[key]) > 1);
    lay(el, photo, view);
    if (isNew && from) el.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    return true;
  }
  const isUnderWay = !begin && known.get(el)?.flight?.playState === 'running';
  known.get(el)?.flight?.cancel();
  const { at } = readPace(`1ms ${token(isUnderWay ? '--ease' : curve)}`);
  const k = Math.max(from.s, view.s);
  write(el, photo, view, k);
  el.style.willChange = 'transform, clip-path';
  // Both in one animation, so that the browser draws them in one step: the frame never runs ahead of the photograph
  const flight = el.animate(
    Array.from({ length: STEPS + 1 }, (_, i) => styleOf(photo, between(photo, from, view, at(i / STEPS)), k)),
    { duration, delay, fill: 'backwards' },
  );
  known.set(el, { photo, from, view, flight, at });
  const hasArrived = await flight.finished.then(() => true, () => false);
  if (hasArrived && known.get(el)?.flight === flight) {
    write(el, photo, view, view.s);
    el.style.willChange = '';
    known.set(el, { photo, view });
    await drawn();
  }
  return hasArrived;
}

/** The frame an element makes, in what holds the photographs: its place, its size and its corners. */
export function frameOf(place, holder) {
  const at = place.getBoundingClientRect();
  const from = holder?.getBoundingClientRect() ?? { left: 0, top: 0 };
  return { x: at.left - from.left, y: at.top - from.top, w: at.width, h: at.height, r: parseFloat(getComputedStyle(place).borderTopLeftRadius) || 0 };
}
