import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** Further than this from where it is to go, in px, nobody sees where it came from. From nearly as far it takes its full time. */
const FAR = 160;

const wordOf = (el) => el.querySelector('[data-word]') ?? el;
const sizeOf = (word) => parseFloat(getComputedStyle(word).fontSize) * (word.offsetWidth ? word.getBoundingClientRect().width / word.offsetWidth : 1);
const shownSign = (el) => [...el.querySelectorAll('[data-sign]')].find((sign) => sign.getClientRects().length);
const middle = ({ top, height }) => top + height / 2;
const light = (el, values, options) => el.animate({ opacity: values }, { duration: ms('--dur'), easing: token('--ease-tone'), id: 'carry', ...options });
const stop = (el) => el.getAnimations({ subtree: true }).forEach((a) => a.id === 'carry' && a.cancel());

/**
 * A word that stands in the page and in the bar, and only ever in one of the two, goes from the one to the other: `to`
 * sets off from where `from` stands, as large as it is there, and goes to its own place. Both are laid out all the
 * time; which of them is seen is the CSS's. Turned back halfway, it sets off from where it is just then. It goes along
 * first and up last, so it comes to its place from under it, past nothing that stands there already.
 * isFree: nothing stands on its way: it goes straight there.
 * In either, `data-word` marks the word; `data-sign` a sign that stands for it where the bar is narrow.
 * isThrown: the page is thrown past it. So, with reduced motion, or from too far away, the one goes by light as the other comes.
 */
export function carry(from, to, { isFree, isThrown } = {}) {
  const [was, is] = [wordOf(from), wordOf(to)];
  const start = was.getBoundingClientRect();
  const size = sizeOf(was);
  [from, to].forEach(stop);
  // It is on its way there already, from the list's foot (more/README.md, `moves`): here it only goes
  if (to.querySelector('[data-becomes]')?.getAnimations().length) {
    light(from, [1, 0]);
    return;
  }
  const box = to.getBoundingClientRect();
  const word = is.getBoundingClientRect();
  const down = middle(start) - middle(box);
  if (isThrown || prefersReducedMotion() || Math.abs(down) > FAR) {
    // It waits until there is room for it
    light(to, [0, 1], { delay: ms('--dur'), fill: 'backwards' });
    if (start.bottom > 0) light(from, [1, 0]);
    return;
  }
  const by = size / sizeOf(is);
  // A short way takes less time. Added to its own place, which may change meanwhile
  const part = Math.min(1, Math.abs(down) / FAR);
  const pace = { duration: ms('--dur-draw') * (1 - part) + ms('--dur-slow') * part, id: 'carry', composite: 'add' };
  // In the page it comes out over the header's glass
  const put = getComputedStyle(to).position === 'static';
  if (put) to.style.position = 'relative';
  to.style.zIndex = token('--z-header');
  to.style.transformOrigin = '0 50%';
  const along = to.animate({ transform: [`translateX(${start.left - box.left - (word.left - box.left) * by}px) scale(${by})`, 'none'] }, { ...pace, easing: token('--ease') });
  to.animate({ transform: [`translateY(${down / by}px)`, 'none'] }, { ...pace, easing: token(isFree ? '--ease' : '--ease-unfold') });
  along.finished.then(
    () => {
      to.style.zIndex = to.style.transformOrigin = '';
      if (put) to.style.position = '';
    },
    () => {},
  );
  const sign = shownSign(to);
  if (sign) {
    light(is, [1, 0], { duration: pace.duration * 0.6 });
    light(sign, [0, 1], { duration: pace.duration });
  } else if (shownSign(from)) light(to, [0, 1]);
}
