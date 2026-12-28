import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { ICON_SET } from './iconSet.js';
import { HOME, artOf } from './strokes.js';

/** Where a stroke moves about: its own middle, one of its sides, the middle of the whole icon, or a point of it. */
const MIDDLE = { transformBox: 'view-box', transformOrigin: '16px 16px' };
const about = (place) => (place === 'middle' ? MIDDLE : /px/.test(place) ? { ...MIDDLE, transformOrigin: place } : { transformOrigin: place });

/**
 * What a drawing's `move` is given (strokes.js). Its times are in the site's own beat, the time something takes to settle (--dur-settle), and none waits for another.
 *   play(name, frames, for, { at, curve, about })   any keyframes, on the strokes of that name
 *   move(name, transforms, for, …)                  only where it is;   pulse(name, pose, for, at)   there and back
 *   fade(name, lights, for, at)                     only its light;     trace(name, for, at)         a line runs along it, and goes
 *   tone                                            the curve of what comes and goes evenly
 *   isPressed                                       what it stands in is on (aria-pressed)
 *   opens                                           what it stands in opens something (aria-expanded): then only that turns it
 */
function handOn(icon, strokes) {
  const beat = ms('--dur-settle');
  const calm = token('--ease-calm');
  const tone = token('--ease-tone');
  const moving = [];
  const play = (name, frames, long, { at = 0, curve = calm, about: place } = {}) => {
    const el = strokes.querySelector(`[data-stroke="${name}"]`);
    // Another hand's drawing may move as this one does, and do without a stroke of it (studies/icons/sets/)
    if (!el) return;
    if (place) Object.assign(el.style, about(place));
    moving.push(el.animate(frames, { duration: long * beat, delay: at * beat, easing: curve }));
  };
  const move = (name, transforms, long, how) => play(name, transforms.map((transform) => ({ transform })), long, how);
  return {
    tone,
    isPressed: Boolean(icon.closest('[aria-pressed="true"]')),
    opens: Boolean(icon.closest('[aria-expanded]')),
    play,
    move,
    pulse: (name, pose, long, at) => move(name, [HOME, pose, HOME], long, { at }),
    fade: (name, lights, long, at) => play(name, lights.map((opacity) => ({ opacity })), long, { at, curve: tone }),
    trace: (name = 'trace', long = 0.83, at = 0.075) =>
      play(
        name,
        [
          { strokeDashoffset: 1, opacity: 0 },
          { strokeDashoffset: 0.78, opacity: 0.95, offset: 0.24 },
          { strokeDashoffset: 0, opacity: 1, offset: 0.73 },
          { strokeDashoffset: 0, opacity: 0 },
        ],
        long,
        { at, curve: tone },
      ),
    done: () => Promise.allSettled(moving.map((one) => one.finished)),
  };
}

const busy = new WeakSet();

/** Moves an icon once, unless it moves already. Its own strokes stand in for the sheet's meanwhile: those of the sheet are every icon's. Reduced motion: only its light changes. */
export async function moveIcon(icon) {
  const use = icon.querySelector('use');
  if (!use || busy.has(icon)) return;
  busy.add(icon);
  if (prefersReducedMotion()) {
    await Promise.allSettled([icon.animate({ opacity: [1, 0.52, 1] }, { duration: 0.66 * ms('--dur-settle'), easing: token('--ease-tone') }).finished]);
  } else {
    const drawing = ICON_SET[use.getAttribute('href').slice('#icon-'.length)];
    const strokes = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    strokes.innerHTML = `<g data-stroke="drawing">${artOf(drawing, true)}</g>`;
    icon.append(strokes);
    icon.dataset.moving = '';
    const hand = handOn(icon, strokes);
    drawing.move(hand);
    await hand.done();
    strokes.remove();
    delete icon.dataset.moving;
  }
  busy.delete(icon);
}
