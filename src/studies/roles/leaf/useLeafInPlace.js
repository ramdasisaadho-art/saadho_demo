import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';

const boxOf = (el) => el.getBoundingClientRect();
const isDrawn = (el) => el.getClientRects().length > 0;
const cardOf = (side, key) => side.querySelector(`[data-role="${CSS.escape(key)}"]`);
/** Air between the header and what comes to stand under it, in px. */
const AIR = 12;

/**
 * Where there is no room for the list and the leaf beside each other, one takes the other's place: the list goes by its light, and the leaf's
 * paper grows out of the card that was pressed; back again, it folds into that card, and the list lies where it lay.
 * side:  a ref to the list with its filter;  leaf: to the leaf, whose paper is its ::before
 *        Which of them is drawn is the CSS's to say; what is still leaving has data-leaves, by which it lies over what has come
 * back:  a ref to the leaf's own way back, which the keyboard goes to
 * Returns
 *   isBeside()          whether both are on the screen. Then open() and close() only do what `change` does
 *   open(key, change, byKeys)   the role's leaf opens out of its card.  change(): what React is told, which puts it on the leaf
 *                       byKeys: a key asked for it, so where the keyboard is taken to is ringed
 *   close(change, byKeys)   …and folds into it again
 *   arrive(key, change) one comes by the role's address: it is there, in sight, and nothing moves
 */
export function useLeafInPlace({ side, leaf, back }) {
  // { key, y }: which role is open, and where the page was as it opened (no y: one came by its address)
  const from = useRef(null);
  const onTheirWay = useRef([]);
  const isBeside = () => isDrawn(leaf.current) && isDrawn(side.current);
  /** Nothing is on its way any more, as something new begins */
  const settle = () => {
    onTheirWay.current.forEach((one) => one.cancel());
    onTheirWay.current = [];
    [side, leaf].forEach(({ current }) => current.removeAttribute('data-leaves'));
  };

  const open = (key, change, byKeys) => {
    settle();
    if (isDrawn(leaf.current)) {
      from.current = isBeside() ? { key } : { ...from.current, key };
      change();
      return;
    }
    const card = boxOf(cardOf(side.current, key));
    const sideWas = boxOf(side.current).top;
    from.current = { key, y: window.scrollY };
    // (Before it is told to go: it would be drawn anew, and its words come once more)
    side.current.setAttribute('data-leaves', '');
    flushSync(change);
    // Its beginning is never above the screen; where it is low on it, the page goes on to it
    const lands = px('--nav-h') + AIR;
    const { top } = boxOf(leaf.current);
    window.scrollBy({ top: Math.min(0, top - lands), behavior: 'instant' });
    onTheirWay.current = [goes(side.current, sideWas), flies(leaf.current, card, boxOf(leaf.current), { takes: '--dur-unfold', eases: '--ease-unfold', fill: 'backwards' }), ...wordsCome(leaf.current)];
    back.current.focus({ preventScroll: true, focusVisible: byKeys });
    if (top > lands) window.scrollBy({ top: top - lands, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  };

  const close = async (change, byKeys) => {
    settle();
    const paper = leaf.current;
    if (!isDrawn(paper) || isDrawn(side.current)) {
      change();
      return;
    }
    // The words go first
    const words = [...paper.children].map((el) => el.animate({ opacity: 0 }, { duration: ms('--dur-go'), easing: token('--ease-tone'), fill: 'forwards' }));
    const motions = [...words];
    onTheirWay.current = motions;
    await Promise.allSettled(words.map(({ finished }) => finished));
    if (onTheirWay.current !== motions) return;
    const was = boxOf(paper);
    flushSync(change);
    const card = cardOf(side.current, from.current.key);
    // (A link to a part of the page may have closed it: the page goes there by itself)
    if (!window.location.hash) {
      const y = from.current.y ?? window.scrollY + boxOf(card).top - (window.innerHeight - card.offsetHeight) / 2;
      window.scrollTo({ top: y, behavior: 'instant' });
      card.querySelector('button').focus({ preventScroll: true, focusVisible: byKeys });
    }
    motions.push(side.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') }));
    if (prefersReducedMotion()) {
      words.forEach((one) => one.cancel());
      return;
    }
    const fold = folds(paper, was, boxOf(card));
    motions.push(...fold);
    // Its words stay unseen until the paper has gone
    await Promise.allSettled(fold.map(({ finished }) => finished));
    if (onTheirWay.current === motions) settle();
  };

  const arrive = (key, change) => {
    from.current = { key };
    flushSync(change);
    goesAndStays(() => (isBeside() ? toCard(side.current, leaf.current, cardOf(side.current, key)) : boxOf(leaf.current).top - px('--nav-h') - AIR));
    (isBeside() ? cardOf(side.current, key).querySelector('button') : back.current).focus({ preventScroll: true, focusVisible: false });
  };

  return { isBeside, open, close, arrive };
}

/** How far the page has to go for the card to stand beside its leaf, and for the leaf to be whole: from the list's beginning, if the card is in sight from there. */
function toCard(side, leaf, card) {
  const lands = parseFloat(getComputedStyle(leaf).scrollMarginTop);
  const begins = boxOf(side).top - px('--nav-h') - AIR;
  const isInSight = boxOf(card).bottom - begins < window.innerHeight - AIR;
  return Math.min(isInSight ? begins : boxOf(card).top - lands, boxOf(side.parentElement).bottom - leaf.offsetHeight - lands);
}

/** What is over it on the page may still be coming, for this long at most. In ms. */
const COMING = 3000;

/** The page goes somewhere at once, and stays there while it is still getting longer, until the reader takes it on. far(): how far it is from there */
function goesAndStays(far) {
  const goes = () => window.scrollBy({ top: far(), behavior: 'instant' });
  goes();
  const watch = new ResizeObserver(goes);
  watch.observe(document.body);
  const over = new AbortController();
  over.signal.addEventListener('abort', () => watch.disconnect());
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((kind) => window.addEventListener(kind, () => over.abort(), { signal: over.signal, passive: true }));
  setTimeout(() => over.abort(), COMING);
}

/** The list goes by its light, where it was seen. */
function goes(side, was) {
  const by = `translateY(${was - boxOf(side).top}px)`;
  const light = side.animate({ opacity: [1, 0], transform: [by, by] }, { duration: ms('--dur-quick'), easing: token('--ease-tone'), fill: 'forwards' });
  light.finished.then(() => {
    side.removeAttribute('data-leaves');
    light.cancel();
  }, () => {});
  return light;
}

/** The leaf's paper goes from one place on the screen to another. */
function flies(leaf, from, to, { takes, eases, fill }) {
  if (prefersReducedMotion()) return leaf.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
  const box = boxOf(leaf);
  const at = ({ top, right, bottom, left }) => ({ top: `${top - box.top}px`, right: `${box.right - right}px`, bottom: `${box.bottom - bottom}px`, left: `${left - box.left}px` });
  return leaf.animate([at(from), at(to)], { duration: ms(takes), easing: token(eases), fill, pseudoElement: '::before' });
}

/** …and back into its card, whose light it takes on at the end. */
function folds(leaf, from, to) {
  leaf.setAttribute('data-leaves', '');
  return [
    leaf.animate({ opacity: [1, 1, 0], offset: [0, 0.4, 1] }, { duration: ms('--dur-fold'), fill: 'forwards', pseudoElement: '::before' }),
    flies(leaf, from, to, { takes: '--dur-fold', eases: '--ease-fold', fill: 'forwards' }),
  ];
}

/** Its words, as soon as there is paper under them. */
const wordsCome = (leaf) =>
  prefersReducedMotion()
    ? []
    : [...leaf.children].map((el) =>
        el.animate({ opacity: [0, 1], translate: ['0 10px', '0 0'] }, { duration: ms('--dur-slow'), delay: ms('--dur'), easing: token('--ease-tone'), fill: 'backwards' }),
      );
