import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { afterTransitions } from '#lib/motion.js';
import { findsOf } from './findsOf.js';
import { useSaid } from './useSaid.js';

/** This long (ms) a press waits for his words to be fetched, so that they open whole. */
const PATIENCE = 600;

/**
 * A talk that was found, whatever its card looks like: why it is here, whether it is opened, and its film.
 *
 * hit, talk:    as the answer and the page give them (sections/Talks/found/README.md)
 * onTurn:       the list's: told with whatever changes the card's height (FoundFilms)
 * change(card, apply): the card is about to open or fold; `apply` does it. The card's own way to make room
 * plays(card, apply):  its film is about to come, or to go: the same
 * covers:       what opens lies where the film is, so it folds as the film is to be seen
 * Returns
 *   why, more, in, questions, summary    findsOf
 *   said             useSaid
 *   film             the props of its <Film>;  playFrom(second): plays it from there;  now: the second it is at, or null
 *   isOpen, isHere   opened; and there at all, which it is a little longer, until it has folded
 *   turn()           opens it, and folds it
 *   card             the props of the card: { ref, onKeyDown }
 *   button           the props of what opens it: { ref, 'aria-expanded', 'aria-controls', onClick };  id: what it opens
 *   told             a ref for what scrolls in it: opened by the keyboard, that has the focus
 */
export function useFoundTalk({ hit, talk, onTurn, change = straight, plays = straight, covers = false }) {
  const { words, subject } = useTalksContext();
  const id = useId();
  const card = useRef(null);
  const button = useRef(null);
  const told = useRef(null);
  const byKeys = useRef(false);
  const [isOpen, setOpen] = useState(false);
  const [isHere, setHere] = useState(false);
  const [now, setNow] = useState(null);
  const finds = useMemo(() => findsOf(hit, talk, words.found.at, subject), [hit, talk, words, subject]);
  const said = useSaid(finds.in.said, (apply) => change(card.current, () => flushSync(() => together(apply))));
  const { film, done, ...rest } = useTalkFilm(talk, finds.why.at, { onTime: (second) => setNow(Math.floor(second)) });

  /** What the card does, and the list with it. */
  function together(apply) {
    apply();
    onTurn?.();
  }

  async function turn(e) {
    // The keyboard's press is a click of no hand: its detail is 0
    byKeys.current = e?.detail === 0;
    if (!isOpen) {
      await Promise.race([said.read(), new Promise((late) => setTimeout(late, PATIENCE))]);
      // First it is there, folded; then it opens
      flushSync(() => setHere(true));
    }
    set(!isOpen);
  }
  function set(open) {
    if (!open && card.current.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    change(card.current, () => flushSync(() => together(() => setOpen(open))));
    if (open && byKeys.current) told.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (isOpen || !isHere) return undefined;
    let isStill = true;
    afterTransitions(card.current).then(() => isStill && setHere(false));
    return () => {
      isStill = false;
    };
  }, [isOpen, isHere]);

  function playFrom(second) {
    if (covers && isOpen) set(false);
    if (film.on) film.play(second);
    else plays(card.current, () => together(() => film.play(second)));
  }

  return {
    talk,
    ...finds,
    said,
    film: { film: { ...film, play: playFrom }, ...rest, done: finds.why.at === undefined ? done : undefined },
    playFrom,
    now: film.on ? now : null,
    isOpen,
    isHere: isHere || isOpen,
    turn,
    id,
    told,
    card: {
      ref: card,
      onKeyDown(e) {
        if (e.key !== 'Escape' || !(isOpen || film.on)) return;
        e.stopPropagation();
        if (isOpen) set(false);
        else plays(card.current, () => together(film.stop));
      },
    },
    button: { ref: button, 'aria-expanded': isOpen, 'aria-controls': id, onClick: turn },
  };
}

const straight = (_card, apply) => apply();
