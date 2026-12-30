import { ms, token } from '#lib/motion.js';

// How far the leaves have drawn together (ease-leaves.css). A browser doesn't name these among what an animation moves
const NUMBERS = ['--ease-leaves-drawn', '--ease-leaves-foot'];

// What is still on its way from the last press
let going = [];

const stops = () => {
  going.forEach((one) => one.cancel());
  going = [];
};

/** All that goes with the scroll in there (CSS animations with a scroll timeline), and what of each it moves: [{ target, pseudoElement, moved: Set }]. */
function goesWithScroll(root) {
  const things = [{ target: root, moved: new Set(NUMBERS) }];
  for (const { timeline, effect } of root.getAnimations({ subtree: true })) {
    const { target, pseudoElement } = effect;
    if (target === root || !(timeline instanceof ScrollTimeline)) continue;
    let thing = things.find((one) => one.target === target && one.pseudoElement === pseudoElement);
    if (!thing) things.push((thing = { target, pseudoElement, moved: new Set() }));
    const { offset, computedOffset, easing, composite, ...moved } = effect.getKeyframes()[0];
    Object.keys(moved).forEach((name) => thing.moved.add(name));
  }
  return things;
}

const looks = ({ target, pseudoElement, moved }) => {
  const now = getComputedStyle(target, pseudoElement);
  return Object.fromEntries([...moved].map((name) => [name, name.startsWith('--') ? now.getPropertyValue(name) : now[name]]));
};

/**
 * The page is at another place at once, and what the scroll moves slides there calmly: each thing straight from how it looks now to how it looks there, and nothing
 * of what lies between is seen. It ends where the scroll says, so a wheel or a finger can take the page on meanwhile, and so can the next press.
 * root: in it is all that goes with the scroll;  change: scrolls the page, at once
 */
export function slideOver(root, change) {
  const things = goesWithScroll(root);
  const before = things.map(looks);
  stops();
  change();
  // (the scroll timelines are at the new place in the next frame, before it is drawn)
  requestAnimationFrame(() => {
    const lasts = ms('--dur-bloom');
    // (what goes makes room first for what comes)
    const waits = ms('--dur-quick');
    const slides = { duration: lasts, easing: token('--ease-unfold') };
    const goes = { duration: waits, easing: token('--ease-tone') };
    const comes = { ...goes, duration: lasts - waits, delay: waits, fill: 'backwards' };
    going = things.flatMap((thing, i) => {
      const [was, is] = [before[i], looks(thing)];
      return Object.keys(is)
        .filter((name) => was[name] !== is[name])
        .map((name) => {
          const how = name !== 'opacity' ? slides : is.opacity > was.opacity ? comes : goes;
          return thing.target.animate([{ offset: 0, [name]: was[name] }], { ...how, pseudoElement: thing.pseudoElement });
        });
    });
  });
}

/** The page is at another place, and what was seen melts into what is there, light only, as one page of the site into the next (layouts/page-fade.css; ease-leaves.css has the pace). */
export function meltOver(change) {
  const goes = () => {
    stops();
    change();
  };
  if (document.startViewTransition) document.startViewTransition({ update: goes, types: ['ease-leaves-melts'] });
  else goes();
}
