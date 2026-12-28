import { ms, prefersReducedMotion } from '#lib/motion.js';

/*
  The hand that moves the icons, once for the whole page: as a pointer comes near the button or link one stands in, as the keyboard comes to it, as it is pressed.
  Nothing is listened for on the icons themselves, for a list may have a thousand. What moves them (moveIcon.js, with their strokes) is fetched as the first one is to.
*/

/** What an icon answers for: the whole of the control it stands in. */
const CONTROL = 'button, a, label, [data-greets]';

let mover;
const move = (icon) => {
  // Its island hasn't come alive: React is still to find it as it was built
  if (icon.closest('[inert], astro-island[ssr]')) return;
  mover ??= import('./moveIcon.js');
  mover.then(({ moveIcon }) => icon.isConnected && moveIcon(icon));
};

const moveAllIn = (control) => {
  if (control.matches(':disabled, [aria-disabled="true"]')) return;
  for (const icon of control.querySelectorAll('.icon')) if (icon.closest(CONTROL) === control) move(icon);
};

/** Those that stand in words, not in a control: the words they answer for → the icon. */
const besideWords = new WeakMap();

const near = (e) => {
  if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
  // All that the pointer has come into with this step, from the inside out
  for (let el = e.target; el instanceof Element && !el.contains(e.relatedTarget); el = el.parentElement) {
    if (el.matches(CONTROL)) moveAllIn(el);
    else if (besideWords.has(el)) move(besideWords.get(el));
  }
};
const pressed = (e) => {
  const control = e.target.closest?.(CONTROL);
  if (control) moveAllIn(control);
};

/** Once for a page (layouts/Icons.astro). */
export function followHand() {
  document.addEventListener('pointerover', near, { passive: true });
  document.addEventListener('pointerdown', pressed, { passive: true });
  document.addEventListener('click', pressed);
  document.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && pressed(e));
}

/* ---------- Those that greet ---------- */

/** What has come into sight and waits for its turn: one after another, never all of a list at once. */
const waiting = new Set();
let turn;
function next() {
  const [icon] = waiting;
  turn = icon && setTimeout(next, ms('--dur-quick'));
  if (!icon) return;
  waiting.delete(icon);
  move(icon);
}

let sight;
const watch = () =>
  (sight ??= new IntersectionObserver((seen) => {
    for (const { target, isIntersecting } of seen) {
      // Gone again before its turn: the next time, then
      if (!isIntersecting) waiting.delete(target);
      else {
        waiting.add(target);
        turn ??= setTimeout(next);
      }
    }
  }, { threshold: 0.8 }));

/** An icon moves once by itself as it comes into sight; and, if it stands in words, as a pointer comes to them. Returns how to forget it. */
export function greet(icon) {
  if (!icon.closest(CONTROL)) besideWords.set(icon.parentElement, icon);
  if (prefersReducedMotion()) return undefined;
  watch().observe(icon);
  return () => {
    sight.unobserve(icon);
    waiting.delete(icon);
  };
}
