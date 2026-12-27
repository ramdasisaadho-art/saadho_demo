import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '#lib/motion.js';
import { placeOf } from '../address.js';
import './opening.css';

/*
  A card opens where it lies in the list and becomes its page; on the way back the page becomes that card again, whether one goes by a
  link or by the browser's Back. The browser does it (View Transitions): here the two are only given one name (opening.css).
  Where a browser can't, or the card isn't in sight, the page simply changes.
  Reduced motion: the one gives way to the other by light.
*/

const NAME = 'viewTransitionName';
const isCard = (address) => placeOf(address).is === 'card';
const isBetween = (from, to) => Boolean(document.startViewTransition) && isCard(from) !== isCard(to);

/** What a card was opened by, in a list; where it isn't there any more, since the task is done, whatever opens the same card. */
export function tileOf({ key, task }) {
  const all = [...document.querySelectorAll('[data-card]')];
  return all.find(({ dataset }) => task && dataset.task === task) ?? all.find(({ dataset }) => dataset.card === key) ?? null;
}

/** The same, if it is in sight. */
function tileInSight(place) {
  const tile = tileOf(place);
  const { top, bottom, height } = tile?.getBoundingClientRect() ?? {};
  return height && bottom > 0 && top < window.innerHeight ? tile : null;
}

/** change: draws `to` in the place of `from`, at once */
function open(from, to, change) {
  const card = placeOf(isCard(from) ? from : to);
  let named = null;
  const name = (address) => {
    named?.style.removeProperty('view-transition-name');
    named = prefersReducedMotion() ? null : isCard(address) ? document.querySelector('.board') : tileInSight(card);
    if (named) named.style[NAME] = 'card';
  };
  const page = document.documentElement;
  page.dataset.opens = isCard(to) ? 'in' : 'back';
  name(from);
  const over = document.startViewTransition(() => {
    change();
    name(to);
  });
  const done = () => {
    named?.style.removeProperty('view-transition-name');
    // Another may have begun meanwhile
    if (document.activeViewTransition === over || !document.activeViewTransition) delete page.dataset.opens;
  };
  over.finished.then(done, done);
  over.ready.catch(() => {});
}

/** The address as it is to be drawn: the one there is, or for a moment, while the browser keeps how the page looked, the one before. */
export function useOpening(address) {
  const [shown, show] = useState(address);
  const newest = useRef(address);
  const isGoing = isBetween(shown, address);
  useLayoutEffect(() => {
    newest.current = address;
    if (isGoing) open(shown, address, () => flushSync(() => show(newest.current)));
    else show(address);
  }, [address]); // eslint-disable-line react-hooks/exhaustive-deps
  return isGoing ? shown : address;
}
