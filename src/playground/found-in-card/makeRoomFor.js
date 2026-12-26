import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { makeRoom } from '#studies/talks/makeRoom.js';

/** A card opens downwards, or folds: all that stands under it glides to its new place at the pace what opens has in
    its CSS (--unfold). Reduced motion: it is there at once.
    parts: what in the card takes another place too, and glides there */
export function makeRoomFor(card, apply, parts) {
  const glide = makeRoom(card, parts);
  apply();
  if (!prefersReducedMotion()) glide({ duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
}
