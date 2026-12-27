import { under } from '#lib/around.js';

const topOf = (el) => el.getBoundingClientRect().top;
// The glide each thing is on: the next takes it from where it is seen
const gliding = new WeakMap();

/**
 * What stands around a card makes room for what opens in it. Called before the layout changes; what it
 * returns, called after, has everything in the list and under it glide to its new place. Turned halfway,
 * a glide goes back from where it is, in as much of the time as it has of the way: as CSS turns a
 * transition, so the two keep together.
 * card:  the card that opens or folds, a child of the list
 * parts: what in it takes a new place too, and glides there on its own
 * stays (of what it returns): the card and its parts are in their new place at once, and only the rest glides
 */
export function makeRoom(card, parts = []) {
  const list = card.parentElement;
  const all = [...list.children, ...under(list), ...parts];
  // A part is carried by its card, so its own way is told from there
  const places = () => all.map((el) => topOf(el) - (parts.includes(el) ? topOf(card) : 0));
  const seen = places();
  all.forEach((el) => gliding.get(el)?.cancel());
  const laid = places();
  return ({ duration, easing }, { stays = false } = {}) => {
    const now = places();
    all.forEach((el, i) => {
      if (stays && (el === card || parts.includes(el))) return;
      const by = seen[i] - now[i];
      const inSight = parts.includes(el) || (Math.min(now[i], seen[i]) < window.innerHeight && Math.max(now[i], seen[i]) + el.offsetHeight > 0);
      if (Math.abs(by) < 0.5 || !inSight) return;
      const part = Math.min(1, Math.abs(by / (laid[i] - now[i])) || 1);
      gliding.set(el, el.animate({ transform: [`translateY(${by}px)`, 'none'] }, { duration: duration * part, easing, composite: 'add' }));
    });
  };
}
