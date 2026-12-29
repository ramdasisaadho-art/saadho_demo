import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

const boxOf = (el) => el.getBoundingClientRect();
const isDrawn = (el) => el.getClientRects().length > 0;
/** Air between the header and what comes to stand under it, in px. */
const AIR = 12;

/**
 * Where there is no room for the list and the leaf beside each other, one takes the other's place: the list goes by its light, and the leaf's
 * paper grows out of the card that was pressed; back again, it folds into that card, and the list lies where it lay.
 * list, leaf: refs. Which of them is drawn is the CSS's to say, by data-open on what holds both; what is still leaving has data-leaves, by which it
 *             lies over what has come. The leaf's paper is its ::before
 * back:       a ref to the leaf's own way back, which the keyboard goes to
 * Returns { isOpen, open(card, change), close() }. change(): puts the role on the leaf. Where both are on the screen, that is all open() does
 */
export function useLeafInPlace({ list, leaf, back }) {
  const [isOpen, setOpen] = useState(false);
  // Where the page was, and by which card it was left
  const from = useRef(null);

  const open = useCallback((card, change) => {
    if (isDrawn(leaf.current)) return change();
    const was = boxOf(card);
    const listWas = boxOf(list.current).top;
    from.current = { y: window.scrollY, role: card.dataset.role };
    flushSync(() => {
      change();
      setOpen(true);
    });
    // Its beginning is never above the screen; where it is low on it, the page goes on to it
    const lands = px('--nav-h') + AIR;
    const top = boxOf(leaf.current).top;
    window.scrollBy({ top: Math.min(0, top - lands), behavior: 'instant' });
    leaves(list.current, listWas);
    flies(leaf.current, was, boxOf(leaf.current), '--dur-unfold', '--ease-unfold');
    if (!prefersReducedMotion()) wordsCome(leaf.current);
    back.current.focus({ preventScroll: true });
    if (top > lands) window.scrollBy({ top: top - lands, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    return undefined;
  }, [list, leaf, back]);

  const close = useCallback(async () => {
    const paper = leaf.current;
    if (!isDrawn(paper) || isDrawn(list.current)) return setOpen(false);
    // The words go first
    const go = [...paper.children].map((el) => el.animate({ opacity: 0 }, { duration: ms('--dur-go'), easing: token('--ease-tone'), fill: 'forwards' }));
    await Promise.allSettled(go.map(({ finished }) => finished));
    const was = boxOf(paper);
    flushSync(() => setOpen(false));
    window.scrollTo({ top: from.current.y, behavior: 'instant' });
    const card = list.current.querySelector(`[data-role="${from.current.role}"]`);
    list.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    card.querySelector('button').focus({ preventScroll: true });
    if (!prefersReducedMotion()) {
      paper.setAttribute('data-leaves', '');
      await flies(paper, was, boxOf(card), '--dur-fold', '--ease-fold', { opacity: [1, 1, 0], offset: [0, 0.7, 1] });
      paper.removeAttribute('data-leaves');
    }
    go.forEach((one) => one.cancel());
    return undefined;
  }, [list, leaf]);

  return { isOpen, open, close };
}

/** The list goes by its light, where it was seen. */
async function leaves(list, was) {
  list.setAttribute('data-leaves', '');
  const by = `translateY(${was - boxOf(list).top}px)`;
  await list.animate({ opacity: [1, 0], transform: [by, by] }, { duration: ms('--dur-quick'), easing: token('--ease-tone') }).finished.catch(() => {});
  list.removeAttribute('data-leaves');
}

/** The leaf's paper goes from one place on the screen to another. */
function flies(leaf, from, to, takes, eases, light) {
  if (prefersReducedMotion()) {
    leaf.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    return undefined;
  }
  const box = boxOf(leaf);
  const at = ({ top, right, bottom, left }) => ({ top: `${top - box.top}px`, right: `${box.right - right}px`, bottom: `${box.bottom - bottom}px`, left: `${left - box.left}px` });
  const how = { duration: ms(takes), pseudoElement: '::before' };
  if (light) leaf.animate(light, { ...how, fill: 'forwards' });
  return leaf.animate([at(from), at(to)], { ...how, easing: token(eases), fill: 'backwards' }).finished.catch(() => {});
}

/** Its words, once there is paper under them. */
function wordsCome(leaf) {
  for (const el of leaf.children) {
    el.animate({ opacity: [0, 1], translate: ['0 10px', '0 0'] }, { duration: ms('--dur-slow'), delay: ms('--dur-draw'), easing: token('--ease'), fill: 'backwards' });
  }
}
