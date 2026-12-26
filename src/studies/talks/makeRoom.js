import { under } from './settle.js';

const topOf = (el) => el.getBoundingClientRect().top;
// The glide each thing is on: the next takes it from where it is seen
const gliding = new WeakMap();

/**
 * What stands around a card makes room for what opens in it. Called before the layout changes; what it
 * returns, called after, has everything in the list and under it glide to its new place. Turned halfway,
 * a glide goes back from where it is, in as much of the time as it has of the way: as CSS turns a
 * transition, so the two keep together.
 */
export function makeRoom(list) {
  const all = [...list.children, ...under(list)];
  const seen = all.map(topOf);
  all.forEach((el) => gliding.get(el)?.cancel());
  const laid = all.map(topOf);
  return ({ duration, easing }) => {
    const now = all.map(topOf);
    all.forEach((el, i) => {
      const by = seen[i] - now[i];
      const inSight = Math.min(now[i], seen[i]) < window.innerHeight && Math.max(now[i], seen[i]) + el.offsetHeight > 0;
      if (Math.abs(by) < 0.5 || !inSight) return;
      const part = Math.min(1, Math.abs(by / (laid[i] - now[i])) || 1);
      gliding.set(el, el.animate({ transform: [`translateY(${by}px)`, 'none'] }, { duration: duration * part, easing, composite: 'add' }));
    });
  };
}
