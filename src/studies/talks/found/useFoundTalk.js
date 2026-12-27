import { useEffect, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { afterTransitions, prefersReducedMotion } from '#lib/motion.js';
import { useFinds } from '#sections/Talks/found/useFinds.js';
import { useFoundFilm } from './useFoundFilm.js';

/** This long (ms) a press waits for his words to be fetched, so that they open whole. */
const PATIENCE = 600;

/**
 * A talk that was found, whatever its card looks like: why it is here, whether it is opened, and its film.
 *
 * hit, talk, asked: as the answer and the page give them (sections/Talks/found/README.md)
 * onTurn, onFilm:   the list's (FoundFilms)
 * change(card, apply): the card is about to open or fold; `apply` does it. The card's own way to make room
 * plays(card, apply):  its film is about to come, or to go: the same
 * covers:       what opens lies where the film is, so it folds as the film is to be seen
 * Returns
 *   finds            useFinds
 *   film, said, now  useFoundFilm's
 *   isOpen, isHere   opened; and there at all, which it is a little longer, until it has folded
 *   turn()           opens it, and folds it
 *   id               of what it opens;  `${id}why`: of why it is here
 *   card             the props of the card: { ref, onKeyDown }
 *   title, sign, told   the props of its <FoundTitle>, of the <MoreSign> that opens it, and of its <Told>
 *   view             a ref for what scrolls in it: opened by the keyboard, that has the focus
 */
export function useFoundTalk({ hit, talk, asked, onTurn, onFilm, change = straight, plays = straight, covers = false }) {
  const id = useId();
  const card = useRef(null);
  const button = useRef(null);
  const view = useRef(null);
  const [isOpen, setOpen] = useState(false);
  const [isHere, setHere] = useState(false);
  const finds = useFinds(hit, talk, asked);
  const { film, said, now, goTo } = useFoundFilm(talk, finds, { isRead: isOpen, grow: (apply) => change(card.current, () => flushSync(() => together(apply))) });
  const { on, stop } = film.film;

  /** What the card does, and the list with it. */
  function together(apply) {
    apply();
    onTurn?.();
  }

  async function turn(e) {
    // The keyboard's press is a click of no hand: its detail is 0
    const byKeys = e?.detail === 0;
    if (!isOpen) {
      await Promise.race([said.read(), new Promise((late) => setTimeout(late, PATIENCE))]);
      if (!card.current) return;
      // First it is there, folded; then it opens
      flushSync(() => setHere(true));
    }
    set(!isOpen, byKeys);
  }
  function set(open, byKeys = false) {
    if (!open && card.current.contains(document.activeElement)) button.current.focus({ preventScroll: true, focusVisible: byKeys });
    change(card.current, () => flushSync(() => together(() => setOpen(open))));
    if (open && byKeys) view.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (isOpen || !isHere) return undefined;
    let isStill = true;
    afterTransitions(card.current).then(() => isStill && setHere(false));
    return () => {
      isStill = false;
    };
  }, [isOpen, isHere]);
  useEffect(() => {
    if (!on) return undefined;
    onFilm?.(hit.id, true);
    return () => onFilm?.(hit.id, false);
  }, [on, hit.id, onFilm]);

  function playFrom(second) {
    if (covers && isOpen) set(false);
    if (on) goTo(second);
    else plays(card.current, () => together(() => goTo(second)));
    // It was read further down than its film stands
    if (covers) card.current.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }

  return {
    finds,
    film: { ...film, film: { ...film.film, play: playFrom } },
    said,
    now,
    isOpen,
    isHere: isHere || isOpen,
    turn,
    id,
    view,
    card: {
      ref: card,
      onKeyDown(e) {
        if (e.key !== 'Escape' || !(isOpen || on)) return;
        e.stopPropagation();
        if (isOpen) set(false, true);
        else plays(card.current, () => together(stop));
      },
    },
    title: { talk, marks: finds.title, why: `${id}why` },
    sign: { more: finds.more, talk, isOpen, ref: button, 'aria-expanded': isOpen, 'aria-controls': id, onClick: turn },
    told: { talk, finds, said, now, goTo: playFrom },
  };
}

const straight = (_card, apply) => apply();
