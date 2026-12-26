import { useEffect, useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** How far down the page may be for its way to the top to be seen as one movement with the sky's, in px. The
    field is out of sight before it is further. */
const NEAR = 160;

/**
 * The page is at its top while one looks up, and back where it was after. A page scrolled a little when the
 * search was pressed glides there with the sky. From deep in the list (the bar's search) nothing glides: the
 * films go where they stood and the sky comes by light, and the same back; then `data-far` stands on the
 * element, and the keyboard's focus goes back to what was pressed.
 * ref: the search's element in the head;  night: a ref to what can cover the window with night
 * up:  one looks up;  on: what is on show: another one begins at its own top
 */
export function useLookUp(ref, night, up, on) {
  const y = useRef(0);
  const name = on?.name ?? null;
  const last = useRef({ up, from: 0, name });
  useEffect(() => {
    const keep = () => {
      y.current = window.scrollY;
    };
    keep();
    window.addEventListener('scroll', keep, { passive: true });
    return () => window.removeEventListener('scroll', keep);
  }, []);

  useLayoutEffect(() => {
    const before = last.current;
    if (before.up === up) return;
    const from = up ? y.current : before.from;
    // The field takes the focus only after this
    last.current = { up, from, name, pressed: up ? document.activeElement : null };
    const head = ref.current.closest('.has-sky');
    const isFar = from > NEAR;
    if (up) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      ref.current.toggleAttribute('data-far', isFar);
      if (!isFar) return glide(head, -from, '--dur-bloom');
      head.querySelectorAll('.find-daybreak__sky, .find-daybreak__whole').forEach((el) => light(el, [0, 1], '--dur-slow'));
      const stood = `0 ${-from}px`;
      head.querySelector('.find-daybreak__list').animate({ translate: [stood, stood] }, ms('--dur-quick'));
      return;
    }
    if (before.name !== name || !from) return ref.current.removeAttribute('data-far');
    window.scrollTo({ top: from, behavior: 'instant' });
    if (!isFar) return glide(head, from, '--dur-unfold');
    light(night.current, [1, 0], '--dur-fold').finished.then(
      () => ref.current?.removeAttribute('data-far'),
      () => {},
    );
    // The keys go on from what was pressed, once the bar is there again; a finger or the mouse needs nothing
    if (!ref.current.contains(document.activeElement)) return;
    document.activeElement.blur();
    requestAnimationFrame(() => requestAnimationFrame(() => before.pressed?.focus({ preventScroll: true })));
  }, [ref, night, up, name]);
}

const light = (el, opacity, duration) => el.animate({ opacity }, { duration: ms(duration), easing: token('--ease-tone') });

/** Goes on from where it is, if it is turned on the way. */
function glide(el, by, duration) {
  const now = parseFloat(getComputedStyle(el).translate.split(' ')[1]) || 0;
  el.getAnimations().forEach((motion) => motion.id === 'glide' && motion.cancel());
  const from = by + now;
  if (!from || prefersReducedMotion()) return;
  el.animate({ translate: [`0 ${from}px`, '0 0'] }, { id: 'glide', duration: ms(duration), easing: token('--ease-calm') });
}
