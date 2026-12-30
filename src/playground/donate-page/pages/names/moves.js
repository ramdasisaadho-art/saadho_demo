import { glide, howItGoes } from '#lib/glide.js';
import { under } from '#lib/around.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

// How long a photograph takes to open, a token: names.css has it for what moves in CSS (--names-takes)
const TAKES = '--dur-bloom';
const boxOf = (el) => el.getBoundingClientRect();
// What each photograph is on: another press takes it from where it is seen
const opening = new WeakMap();

/** The line and the button of the one that closes go by light, from the place they had. (Closed, they hang from the lower right corner.) */
function leaves(body, was) {
  const now = boxOf(body);
  const stays = `translate(${was.right - now.right}px, ${was.bottom - now.bottom}px)`;
  body.animate(
    { opacity: [1, 0], visibility: ['visible', 'visible'], transform: [stays, stays], width: [`${was.width}px`, `${was.width}px`] },
    { duration: ms('--dur-quick'), easing: token('--ease-tone') },
  );
}

/**
 * A photograph opens in its line, or closes: the words on both its sides glide apart, those of the other lines make room, and each photograph
 * grows, or gets smaller, from the corner it has, so that every word keeps its distance from it all the way.
 * list:   the lines: what glides in it says data-glides, what goes with a photograph data-body
 * change: sets the state, at once (flushSync)
 */
export function makesRoom(list, change) {
  const pictures = [...list.querySelectorAll('.names-picture')];
  const seen = pictures.map(boxOf);
  const body = list.querySelector('.is-open [data-body]');
  const bodyAt = body && boxOf(body);
  pictures.forEach((one) => opening.get(one)?.cancel());
  glide([...list.querySelectorAll('[data-glides]'), ...under(list)], change, { lasts: TAKES });
  if (prefersReducedMotion()) return;
  if (body && !body.closest('.is-open')) leaves(body, bodyAt);
  pictures.forEach((one, i) => {
    const was = seen[i];
    const now = boxOf(one);
    if (!was.width) return;
    const from = `translate(${was.left - now.left}px, ${was.top - now.top}px) scale(${was.width / now.width}, ${was.height / now.height})`;
    opening.set(one, one.animate({ transform: [from, 'none'] }, howItGoes(TAKES)));
  });
}

/** For the first time: the words of one line stand together, then they part, and between them a photograph comes to light. */
export function parts(line, change) {
  glide([...line.querySelectorAll('[data-glides]')], change, { lasts: TAKES });
  if (prefersReducedMotion()) return;
  line.querySelector('.names-picture').animate({ clipPath: ['inset(0 50%)', 'inset(0 0%)'], opacity: [0, 1, 1] }, howItGoes(TAKES));
}
