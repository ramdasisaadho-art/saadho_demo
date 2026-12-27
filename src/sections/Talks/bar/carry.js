import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** Further than this from where it is to go, in px, nobody sees where it came from: it only comes by light. */
const FAR = 220;

const wordOf = (el) => el.querySelector('[data-word]') ?? el;
const sizeOf = (word) => parseFloat(getComputedStyle(word).fontSize) * (word.offsetWidth ? word.getBoundingClientRect().width / word.offsetWidth : 1);
const middle = ({ top, height }) => top + height / 2;
const light = (el, values, options) => el.animate({ opacity: values }, { duration: ms('--dur'), easing: token('--ease-tone'), id: 'carry', ...options });
const stop = (el) => el.getAnimations({ subtree: true }).forEach((a) => a.id === 'carry' && a.cancel());

/**
 * A word that stands in the page and in the bar, and only ever in one of the two, goes from the one to the other: `to`
 * sets off from where `from` stands, as large as it is there, and goes to its own place. Both are laid out all the
 * time; which of them is seen is the CSS's. Turned back halfway, it sets off from where it is just then. It goes along
 * first and up last, so it comes to its place from under it, past nothing that stands there already.
 * In either, `data-word` marks the word; `data-sign` a sign that stands for it where the bar is narrow.
 * With reduced motion, or from too far away, the one goes by light as the other comes.
 */
export function carry(from, to) {
  const [was, is] = [wordOf(from), wordOf(to)];
  const start = was.getBoundingClientRect();
  const size = sizeOf(was);
  [from, to].forEach(stop);
  const box = to.getBoundingClientRect();
  const word = is.getBoundingClientRect();
  const down = middle(start) - middle(box);
  if (prefersReducedMotion() || Math.abs(down) > FAR) {
    light(to, [0, 1]);
    if (start.bottom > 0) light(from, [1, 0]);
    return;
  }
  const by = size / sizeOf(is);
  const [x = 0, y = 0] = getComputedStyle(to).translate.split(' ').map((n) => parseFloat(n) || 0);
  const pace = { duration: ms('--dur-slow'), id: 'carry' };
  // In the page it comes out over the header's glass
  const put = getComputedStyle(to).position === 'static';
  if (put) to.style.position = 'relative';
  to.style.zIndex = token('--z-header');
  const along = to.animate([{ translate: `${x + start.left - box.left - (word.left - box.left) * by}px ${y}px`, scale: by, transformOrigin: '0 50%', offset: 0 }], { ...pace, easing: token('--ease') });
  to.animate([{ transform: `translateY(${down / by}px)`, transformOrigin: '0 50%', offset: 0 }], { ...pace, easing: token('--ease-unfold') });
  along.finished.then(
    () => {
      to.style.zIndex = '';
      if (put) to.style.position = '';
    },
    () => {},
  );
  const [saysNow, signs] = [is.closest('[data-short]') && to.querySelector('[data-sign]'), from.querySelector('[data-sign]')];
  if (saysNow) {
    light(is, [1, 0], { duration: pace.duration * 0.6 });
    light(saysNow, [0, 1], { duration: pace.duration });
  } else if (signs && was.closest('[data-short]')) light(to, [0, 1]);
}
