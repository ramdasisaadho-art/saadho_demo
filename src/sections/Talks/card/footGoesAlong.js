import { ms, token } from '#lib/motion.js';

/**
 * A card that is higher open than closed has just become so, or is as it was again: its paper, and what stands at its foot, go
 * there at the pace the film has. card: useFace's, its element;  by: how much lower it reached before, in px
 */
export function footGoesAlong(card, by) {
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
  card.querySelector('.face__sheet').animate({ marginBottom: [`${-by}px`, '0px'] }, way);
  card.querySelectorAll('.face__foot, .face__rest').forEach((el) => el.animate({ transform: [`translateY(${by}px)`, 'none'] }, way));
}
