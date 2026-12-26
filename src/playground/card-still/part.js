// The parting each place is on: the next takes it from where it is seen
const parting = new WeakMap();

const boxOf = (el) => el.getBoundingClientRect();
const bottomOf = (el) => boxOf(el).bottom;

/**
 * What stands between two things that part is uncovered between them, never under them: its upper edge goes with what is
 * over it, its lower edge with what is under it.
 * place: what is uncovered. Folded, it is out of the layout, at --between-top;  foot: what is under it
 * Called before the layout changes; what it returns, called after, plays it at the pace of the glide (useStillCard).
 */
export function part(place, foot) {
  const head = place.previousElementSibling;
  const seen = { head: bottomOf(head), foot: boxOf(foot).top };
  place.style.setProperty('--between-top', `${place.offsetTop}px`);
  return ({ pace, opens }) => {
    parting.get(place)?.cancel();
    const { top, bottom } = boxOf(place);
    // The two are on their way already: where they are laid is where they will be once that is over
    const will = opens ? { head: top, foot: bottom } : { head: laidBottom(head), foot: laidTop(foot) };
    const cut = ({ head: over, foot: under }) => `inset(${Math.max(0, over - top)}px 0px ${Math.max(0, bottom - under)}px 0px)`;
    parting.set(place, place.animate({ clipPath: [cut(seen), cut(will)], visibility: ['visible', 'visible'] }, pace));
  };
}

const laidTop = (el) => boxOf(el.offsetParent).top + el.offsetTop;
const laidBottom = (el) => laidTop(el) + el.offsetHeight;
