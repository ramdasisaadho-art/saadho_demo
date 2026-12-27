import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { afterTransitions, onceDone, prefersReducedMotion } from '#lib/motion.js';
import { unfold } from '#lib/unfold.js';

// The most of the screen's height the card may take and still hold its place under the
// header while the questions scroll by: over them (a phone), so as to leave room enough to
// choose from; beside them (a laptop), so as to fit under the header and its bars whole
const HOLD_OVER = 0.45;
const HOLD_BESIDE = 0.75;

/** Where the card lands under the header. */
const underHeader = (card) => parseFloat(getComputedStyle(card).scrollMarginTop) || 0;

/** The card's paper (its ::before) grows or shrinks from where its right and lower edge were, beside its words (unfold). */
function growPaper(card, pages, was) {
  const [words] = pages.getAnimations().filter((a) => !(a instanceof CSSTransition));
  if (!words) return; // reduced motion
  const now = card.getBoundingClientRect();
  const { duration, easing } = words.effect.getTiming();
  card.animate(
    { top: [`${was.top - now.top}px`, '0px'], right: [`${now.width - was.width}px`, '0px'], bottom: [`${now.bottom - was.top - was.height}px`, '0px'] },
    { duration, easing, pseudoElement: '::before' },
  );
}

/** That edge as it is seen, also halfway. */
function paperOf(card) {
  const { top, width, height } = getComputedStyle(card, '::before');
  return { top: card.getBoundingClientRect().top + parseFloat(top), width: parseFloat(width), height: parseFloat(height) };
}

/**
 * Questions asked one at a time, their answers given on one card (FaqAsk): which question
 * is asked, which was asked just before it (its page is turning away), which have been asked
 * so far, and whether every answer is laid out at once instead.
 *
 * The first question starts asked, so the card is never empty. Asking a question whose card
 * has gone up off the screen (a long card that doesn't hold its place) brings the card back
 * under the header, gliding, or at once under reduced motion. The card is as tall as the
 * answer asked, and takes the next one's height as the page turns (--ask-h, which the card's
 * CSS glides to), so a short answer leaves no empty paper. Where it lands is the new height,
 * known before the answer changes.
 *
 * Laying every answer out: what isn't on the longer sheet fades first (`going`: the questions to ask, and
 * the answer on the card unless it is the first, which stays where it is), then the sheet grows
 * from the card down the page, and all that is under it glides along (unfold). Taking them back is the same
 * the other way round. Pressed again meanwhile, it turns round.
 *
 * count:    how many questions there are
 * cardRef:  the card (its scroll-margin-top says where it lands when it is brought back)
 * pagesRef: its pages, as children (the asked page is measured: their height, and whether the card
 *           holds its place)
 * chipsRef: the questions (measured: whether they lie beside the card or under it)
 * Returns { at, was, read: Set, all, willBeAll, going, still, hold, ask(i), toggleAll() }. willBeAll: `all`, as it will be once
 *           what goes has gone; still: they have been laid out or taken back since a question was last asked, so
 *           no page is turning
 */
export function useAsk(count, cardRef, pagesRef, chipsRef) {
  const [state, setState] = useState(() => ({ at: 0, was: null, read: new Set([0]) }));
  const [all, setAll] = useState(false);
  const [going, setGoing] = useState(false);
  const [still, setStill] = useState(false);
  const [hold, setHold] = useState(false);

  const ask = useCallback(
    (i) => {
      setGoing(false);
      setStill(false);
      setState((s) => (s.at === i ? s : { at: i, was: s.at, read: new Set(s.read).add(i) }));
      const card = cardRef.current;
      if (!card) return;
      const above = card.getBoundingClientRect().top - underHeader(card);
      if (above < -1) window.scrollBy({ top: above, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    },
    [cardRef],
  );

  const toggleAll = useCallback(() => setGoing((g) => !g), []);

  useEffect(() => {
    if (!going) return undefined;
    const card = cardRef.current;
    const fading = (t) => t.transitionProperty === 'opacity';
    return onceDone(afterTransitions(card.parentElement, fading), () => {
      const pages = pagesRef.current;
      const paper = paperOf(card);
      card.style.setProperty('--ask-was-w', `${paper.width}px`);
      unfold(
        pages,
        () =>
          flushSync(() => {
            setAll((a) => !a);
            setGoing(false);
            setStill(true);
            setState((s) => ({ ...s, was: null }));
          }),
        { top: () => underHeader(card) },
      );
      // The bottom bar stands on the screen, though what holds it lies under the card (lib/around.js counts it as under)
      document.getElementById('site-end')?.getAnimations().forEach((one) => one.cancel());
      growPaper(card, pages, paper);
    });
  }, [going, cardRef, pagesRef]);

  // Content may come with fewer questions than were asked among
  const at = Math.min(state.at, count - 1);

  // Measured before the paint, whenever the asked page changes and whenever it or the screen
  // changes size; laid out all at once, nothing is held. The page's own height is the card's: its height is the height it will have, not
  // the one it is gliding through. Side by side is told apart across the page, which holding
  // its place never changes
  useLayoutEffect(() => {
    const card = cardRef.current;
    const pages = pagesRef.current;
    const page = pages?.children[at];
    if (!page) return;
    if (all) {
      card.style.removeProperty('--ask-h');
      setHold(false);
      return;
    }
    const measure = () => {
      if (pages.hasAttribute('data-folds')) return; // still laid out, and with less room round it
      const h = page.offsetHeight;
      card.style.setProperty('--ask-h', `${h}px`);
      const chips = chipsRef.current;
      const beside = chips && chips.getBoundingClientRect().left >= card.getBoundingClientRect().right;
      setHold(h <= window.innerHeight * (beside ? HOLD_BESIDE : HOLD_OVER));
    };
    measure();
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    ro?.observe(page, { box: 'border-box' });
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [cardRef, pagesRef, chipsRef, all, at]);

  return { at, was: state.was, read: state.read, all, willBeAll: all !== going, going, still, hold, ask, toggleAll };
}
