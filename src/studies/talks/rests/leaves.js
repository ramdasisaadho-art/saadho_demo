import { ms, token } from '#lib/motion.js';

/**
 * What stood there goes by light where it was, while what comes takes its place: a likeness of it, over the page for as
 * long as that takes. Called before the change. What goes on to another place of its own (data-goes) isn't in it.
 */
export function leaves(el) {
  const { top, bottom, left, width } = el.getBoundingClientRect();
  if (top > window.innerHeight || bottom < 0) return;
  const likeness = el.cloneNode(true);
  likeness.inert = true;
  likeness.setAttribute('aria-hidden', 'true');
  Object.assign(likeness.style, { position: 'fixed', top: `${top}px`, left: `${left}px`, width: `${width}px`, pointerEvents: 'none' });
  for (const part of likeness.querySelectorAll('[data-goes]')) part.style.visibility = 'hidden';
  el.parentElement.append(likeness);
  likeness.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms('--dur'), easing: token('--ease-tone'), fill: 'forwards' }).finished.finally(() => likeness.remove());
}
