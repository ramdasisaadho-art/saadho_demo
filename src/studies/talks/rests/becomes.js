import { ms, token } from '#lib/motion.js';

/** On its way it goes over the films. */
const OVER = { transformOrigin: '0 0', zIndex: 1 };

/**
 * One thing becomes another: each part of the new one sets out from where, and as large as, the same part of the old one was.
 * from, to: { name: { part: an element, was: its place on the screen, color } }. A part's height says how large it is, but a rule is
 * only drawn out or in; what the old one hadn't comes by light. dur, ease: the tokens of its time and its curve, the softest at
 * its start for a short way. Reduced motion: all of it comes by light, where it is
 */
export function becomes(from, to, { dur, ease }) {
  const timing = { duration: ms(dur), easing: token(ease), fill: 'backwards' };
  const travels = token('--motion') !== '0';
  for (const [name, { part, was }] of Object.entries(to)) {
    const old = from[name]?.was;
    if (!old) {
      part.animate([{ opacity: 0 }, { opacity: 1 }], timing);
      continue;
    }
    const [x, y] = [old.left - was.left, old.top - was.top];
    const size = name === 'rule' ? `${old.width / was.width}, 1` : old.height / was.height;
    const { color } = from[name];
    part.animate(
      travels ? [{ ...OVER, transform: `translate(${x}px, ${y}px) scale(${size})`, color }, { ...OVER, transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }],
      timing,
    );
  }
}
