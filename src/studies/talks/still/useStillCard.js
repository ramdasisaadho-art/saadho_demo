import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';
import { makeRoom } from '#studies/talks/makeRoom.js';
import { unroll } from '#studies/talks/unroll.js';

const filmOf = (card) => card.querySelector('[data-settle="film"]').getBoundingClientRect().top;

/**
 * A card that opens round its film. The film holds still; the layout changes at once, and whatever has another place
 * then glides there: the card's own parts, and all that stands under it. If need be the page is moved for that. Turned on the way, it goes back from where it is.
 * Its two paces are its CSS's: --card-open and --card-close.
 * isOpen, onTurn: whose the state is
 * parts: selectors, of what in the card may take another place (up or down)
 * beside: called before the change, for a movement of the card's own; what it returns is called after it, with
 *         { pace, opens }
 * Returns { card, button, turn, onKeyDown }: refs to the card and its "Details", what a press does, and Esc
 */
export function useStillCard({ isOpen, onTurn, parts = [], beside }) {
  const card = useRef(null);
  const button = useRef(null);

  function turn() {
    // What had the keyboard's focus may be about to go
    if (isOpen && document.activeElement?.closest('[data-details]')) button.current.focus({ preventScroll: true });
    const el = card.current;
    const glide = makeRoom(el, parts.map((part) => el.querySelector(part)).filter(Boolean));
    const says = el.querySelector('.still-says');
    const roll = says && unroll(says);
    const move = beside?.(el);
    const was = filmOf(el);
    flushSync(onTurn);
    // It may have been kept under the header, far down its card (Safari takes a scrollBy twice, just as the page changes)
    const by = filmOf(el) - was;
    if (Math.abs(by) > 1) window.scrollTo({ top: window.scrollY + by, behavior: 'instant' });
    if (prefersReducedMotion()) return;
    const { ms: duration, css: easing } = paceOf(el, isOpen ? '--card-close' : '--card-open');
    const pace = { duration, easing };
    glide(pace);
    roll?.(pace);
    move?.({ pace, opens: !isOpen });
  }

  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || !isOpen) return;
    e.stopPropagation();
    turn();
  };
  return { card, button, turn, onKeyDown };
}
