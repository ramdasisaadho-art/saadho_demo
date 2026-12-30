import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { ms, prefersReducedMotion, px, token } from '#lib/motion.js';
import { goByTitle, layWords, titleIn, titleStands } from './cardWords.js';
import { inWindow } from './useLeafTurns.js';

const boxOf = (el) => el.getBoundingClientRect();
const isDrawn = (el) => el.getClientRects().length > 0;
const cardOf = (side, key) => side.querySelector(`[data-role="${CSS.escape(key)}"]`);
/** Air between the header and what comes to stand under it, in px. */
const AIR = 12;

/**
 * Where there is no room for the list and the leaf beside each other, one takes the other's place: the list goes by its light, and the leaf's
 * paper grows out of the card that was pressed; back again, it folds into that card, and the list lies where it lay. The card's words go along
 * on the paper, both ways (cardWords.js).
 * side:  a ref to the list with its filter;  leaf: to the leaf, whose paper is its ::before
 *        Which of them is drawn is the CSS's to say; what is still leaving has data-leaves, by which it lies over what has come
 * columns: useColumnsInSight's
 * Returns
 *   isShown()           whether the leaf is on the screen;  isBeside(): whether both are, beside each other. Then open() and close() only do what `change` does
 *   open(key, change, byKeys)   the role's leaf opens out of its card.  change(): what React is told, which puts it on the leaf
 *                       byKeys: a key asked for it, so where the keyboard is taken to, the role's title, is ringed
 *   close(change, byKeys)   …and folds into it again
 *   arrive(key, change) one comes by the role's address: it is there, in sight, and nothing moves
 */
export function useLeafInPlace({ side, leaf, columns }) {
  // { key, y, steps }: which role is open, and where the page was as it opened, and how long the browser's way so far (neither: one came by its address)
  const from = useRef(null);
  const onTheirWay = useRef([]);
  const isShown = () => isDrawn(leaf.current) && !leaf.current.hasAttribute('data-leaves');
  // (Only then has the column it is in a box of its own: roles-leaf.css)
  const isBeside = () => isShown() && isDrawn(leaf.current.parentElement);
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
    const card = cardOf(side.current, key);
    const cardWas = boxOf(card);
    const titleWas = titleStands(card);
    const words = !prefersReducedMotion() && layWords(card, leaf.current, cardWas.width);
    const sideWas = boxOf(side.current).top;
    from.current = { key, y: window.scrollY, steps: window.history.length };
    // (Before it is told to go: it would be drawn anew, and its words come once more)
    side.current.setAttribute('data-leaves', '');
    flushSync(change);
    // Its beginning is never above the screen; where it is low on it, the page goes on to it
    const lands = px('scroll-margin-top', leaf.current);
    const { top } = boxOf(leaf.current);
    window.scrollBy({ top: Math.min(0, top - lands), behavior: 'instant' });
    onTheirWay.current = [goes(side.current, sideWas), flies(leaf.current, cardWas, inWindow(boxOf(leaf.current)), { takes: '--dur-unfold', eases: '--ease-unfold', fill: 'backwards' })];
    if (words) onTheirWay.current.push(...wordsCross(leaf.current, words, titleWas), unseen(card, '--dur-quick'));
    titleIn(leaf.current).focus({ preventScroll: true, focusVisible: byKeys });
    if (top > lands) window.scrollBy({ top: top - lands, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  };

  const close = async (change, byKeys) => {
    settle();
    const paper = leaf.current;
    if (!isDrawn(paper) || isDrawn(side.current)) {
      change();
      return;
    }
    // The leaf's words go first, and the card's come in their place: under the header, if the leaf's title is further up by now
    const isStill = prefersReducedMotion();
    const light = { duration: ms('--dur-quick'), easing: token('--ease-tone'), fill: 'forwards' };
    const own = [...paper.children].map((el) => el.animate({ opacity: 0 }, light));
    const motions = [...own];
    onTheirWay.current = motions;
    const stood = titleStands(paper);
    stood.top = Math.max(stood.top, px('--nav-h') + 2 * AIR);
    const words = !isStill && layWords(cardOf(side.current, from.current.key), paper, paper.offsetWidth);
    const rests = words && goByTitle(words, [stood, stood], { fill: 'forwards' });
    if (words) motions.push(...rests, words.animate({ opacity: [0, 1] }, light), { cancel: () => words.remove() });
    await Promise.allSettled(own.map(({ finished }) => finished));
    if (onTheirWay.current !== motions) return;
    const was = inWindow(boxOf(paper));
    // (Before it is told to go: it is still to be measured)
    if (!isStill) paper.setAttribute('data-leaves', '');
    flushSync(change);
    const card = cardOf(side.current, from.current.key);
    // (A link to a part of the page may have closed it, which is one step more: the page goes there by itself. Back takes no step, and leads to such a part
    // where one came from there)
    if (!window.location.hash || window.history.length === from.current.steps) {
      const y = from.current.y ?? window.scrollY + boxOf(card).top - (window.innerHeight - card.offsetHeight) / 2;
      window.scrollTo({ top: y, behavior: 'instant' });
      card.querySelector('button').focus({ preventScroll: true, focusVisible: byKeys });
    }
    const comes = side.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    motions.push(comes);
    if (isStill) {
      own.forEach((one) => one.cancel());
      return;
    }
    rests.forEach((one) => one.cancel());
    words.style.width = `${boxOf(card).width}px`;
    const fold = folds(paper, card, words, { was, stood });
    motions.push(...fold);
    await Promise.allSettled([comes, ...fold].map(({ finished }) => finished));
    if (onTheirWay.current === motions) settle();
  };

  const arrive = (key, change) => {
    from.current = { key };
    flushSync(change);
    goesAndStays(
      () => (isBeside() ? toCard(side.current, leaf.current, cardOf(side.current, key)) : boxOf(leaf.current).top - px('scroll-margin-top', leaf.current)),
      () => isBeside() && columns.move(leaf.current, Math.max(0, px('scroll-margin-top', leaf.current) - boxOf(leaf.current).top)),
    );
    (isBeside() ? cardOf(side.current, key).querySelector('button') : titleIn(leaf.current)).focus({ preventScroll: true, focusVisible: false });
  };

  return { isShown, isBeside, open, close, arrive };
}

/** How far the page has to go for the card to stand beside its leaf: to the list's beginning, if the card is in sight from there. */
function toCard(side, leaf, card) {
  // (The column's: the list itself may stand further down it, to stay in sight)
  const { top } = boxOf(side.parentElement);
  const down = boxOf(card).top - boxOf(side).top;
  const lands = px('--nav-h') + AIR;
  return lands + down + card.offsetHeight < window.innerHeight - AIR ? top - lands : top + down - px('scroll-margin-top', leaf);
}

/** What is over it on the page may still be coming, for this long at most. In ms. */
const COMING = 3000;

/** The page goes somewhere at once, and stays there while it is still getting longer, until the reader takes it on. far(): how far it is from there;  then(): it is */
function goesAndStays(far, then) {
  const goes = () => {
    window.scrollBy({ top: far(), behavior: 'instant' });
    then();
  };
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

/** …and back into its card, which is there once the paper has come home: then paper and words go by their light, and the card has its own. */
function folds(leaf, card, words, { was, stood }) {
  const way = { duration: ms('--dur-fold'), easing: token('--ease-fold'), fill: 'forwards' };
  return [
    unseen(card, '--dur-fold'),
    ...goByTitle(words, [stood, titleStands(card)], way),
    flies(leaf, was, boxOf(card), { takes: '--dur-fold', eases: '--ease-fold', fill: 'forwards' }),
    leaf.animate({ opacity: [1, 0] }, { duration: ms('--dur-quick'), delay: ms('--dur-fold'), easing: token('--ease-tone'), fill: 'forwards' }),
  ];
}

/** The leaf's words come as soon as there is paper under them, its head growing out of the card's words, which go along from where they stood. */
function wordsCross(leaf, words, stood) {
  const places = [stood, titleStands(leaf)];
  const way = { duration: ms('--dur-unfold'), easing: token('--ease-unfold'), fill: 'both' };
  const light = { duration: ms('--dur-slow'), delay: ms('--dur'), easing: token('--ease-tone'), fill: 'backwards' };
  const own = [...leaf.children].filter((el) => el !== words);
  const gone = words.animate({ opacity: [1, 0] }, { ...light, duration: ms('--dur'), fill: 'both' });
  gone.finished.then(() => words.remove(), () => {});
  return [
    gone,
    { cancel: () => words.remove() },
    ...goByTitle(words, places, way),
    ...own.flatMap((el) =>
      titleIn(el)
        ? [el.animate({ opacity: [0, 1] }, light), ...goByTitle(el, places, way)]
        : el.animate({ opacity: [0, 1], translate: ['0 10px', '0 0'] }, { ...light, delay: ms('--dur-unfold') / 2 }),
    ),
  ];
}

/** The card itself isn't seen while its words go along on the paper. takes: for how long */
const unseen = (card, takes) => card.animate({ opacity: [0, 0] }, { duration: ms(takes) });
