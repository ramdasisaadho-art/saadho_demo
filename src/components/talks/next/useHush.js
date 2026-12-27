import { useCallback, useEffect, useRef, useState } from 'react';
import { isPlainClick } from '#lib/links.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { theaterAddress } from '#lib/talks/theaterMark.js';
import { keepTheater } from '../read/sheet/fromTheater.js';
import { letBecomeFilm } from './letBecomeFilm.js';

/**
 * What script does for the silence after a film (its times are the CSS's own):
 * next:   the talk that comes next, or null
 * grown:  { fills, about, closer, looks }, how it grows to fill the place once it is pressed, before the page is left for its own.
 *         fills: the selector of the picture that grows;  about: of what it grows round the middle of;
 *         closer: { <share of the way>: how large it is there, the place being 1 }, where it is larger than on a
 *         straight way;  looks: { <selector>: what else changes, as el.animate takes it }
 * Returns
 *   root    a ref to the whole
 *   press   the whole's own props: a press in the silence brings what is still waited for
 *   link    the props of the link to the next talk. It leads to its page, and from the theater to its theater: one goes on as one watched
 */
export function useHush(next, grown) {
  const root = useRef(null);
  const growing = useRef([]);
  const isInTheater = useInTheater(root);

  // Come back to with the browser's own way back, the page is as it was before the press
  useEffect(() => {
    const back = (e) => e.persisted && growing.current.forEach((one) => one.cancel());
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const hurry = useCallback(() => {
    const leftOf = (one) => one.effect.getComputedTiming().delay - one.currentTime;
    const waiting = root.current.getAnimations({ subtree: true }).filter((one) => one instanceof CSSTransition && leftOf(one) > 0);
    const left = waiting.map(leftOf);
    waiting.forEach((one) => (one.currentTime += Math.min(...left)));
    return waiting.some((one) => one.effect.target.closest('a'));
  }, []);
  // A press on what can't be seen yet only brings it
  const isEarly = useRef(false);
  const press = {
    onPointerDown: () => (isEarly.current = hurry()),
    onClickCapture(e) {
      if (!isEarly.current || !e.detail) return;
      isEarly.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };

  const go = (e) => {
    if (!isPlainClick(e)) return;
    if (isInTheater) keepTheater(root.current);
    if (prefersReducedMotion()) return;
    e.preventDefault();
    const { fills, about = fills, closer = {}, looks } = grown;
    const { href } = e.currentTarget;
    const how = { duration: ms('--dur-unfold'), easing: token('--ease-unfold'), fill: 'forwards' };
    const place = root.current.getBoundingClientRect();
    const picture = root.current.querySelector(fills);
    const small = picture.getBoundingClientRect();
    const round = root.current.querySelector(about).getBoundingClientRect();
    const grow = place.width / small.width;
    // The point that stays under the middle of `about`, in the picture, and how far it goes
    const [x, y] = [round.left + round.width / 2 - small.left, round.top + round.height / 2 - small.top];
    const [dx, dy] = [place.left - small.left + (grow - 1) * x, place.top - small.top + (grow - 1) * y];
    const at = (share, size) => ({ offset: share, transform: `translate(${dx * share}px, ${dy * share}px) scale(${size * grow})`, transformOrigin: `${x}px ${y}px` });
    growing.current = [
      picture.animate([at(0, 1 / grow), ...Object.entries(closer).map(([share, size]) => at(+share, size)), at(1, 1)], how),
      ...Object.entries(looks).flatMap(([selector, look]) =>
        [...root.current.querySelectorAll(selector)].map((el) => {
          // From where it is, on its way or not
          const now = getComputedStyle(el);
          const from = Object.fromEntries(Object.keys(look).map((name) => [name, now[name]]));
          // What only goes out is gone before the picture comes over it
          return el.animate([from, look], 'opacity' in look ? { ...how, duration: ms('--dur-quick'), easing: token('--ease-tone') } : how);
        }),
      ),
    ];
    Promise.all(growing.current.map((one) => one.finished)).then(() => {
      letBecomeFilm(picture);
      window.location.assign(href);
    }, () => {});
  };

  const link = next && { href: isInTheater && !next.talk.isUnread ? theaterAddress(next.talk.id) : `/talks/${next.talk.id}`, onFocus: hurry, onClick: go };
  return { root, press, link };
}

/** Whether the film it lies on has been taken into the theater (useEvening.js, `data-lifted`), from whatever place it is. */
function useInTheater(root) {
  const [isIn, setIn] = useState(false);
  useEffect(() => {
    const look = () => setIn(Boolean(root.current.closest('[data-lifted]')));
    const watch = new MutationObserver(look);
    for (let el = root.current; el; el = el.parentElement) watch.observe(el, { attributeFilter: ['data-lifted'] });
    look();
    return () => watch.disconnect();
  }, [root]);
  return isIn;
}
