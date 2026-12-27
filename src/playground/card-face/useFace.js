import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { afterTransitions } from '#lib/motion.js';

/**
 * A talk's card of two faces, whichever way its closed one is drawn (FaceCard.jsx): its film, which is held while
 * the details are read and goes on from the same second, and where the keyboard goes.
 * talk, goOn:      the talk, and { from, done } where its film was left part way
 * isOpen, onTurn:  which face is up, and what a press asks for
 * plays:           its film plays from the start (a state of the piece)
 * Returns what FaceCard takes, and for the design itself: isOpen, turn (onClick), door: a ref for what opens it,
 * told: a ref for the words that are read.
 */
export function useFace({ talk, goOn, isOpen, onTurn, plays }) {
  const card = useRef(null);
  const door = useRef(null);
  const told = useRef(null);
  const held = useRef(false);
  const byKeys = useRef(false);
  const hadFocus = useRef(false);
  const was = useRef(isOpen);
  // Reduced motion: what would travel is out of sight while it changes place
  const [isTurning, setTurning] = useState(false);
  const { film, ...place } = useTalkFilm(talk);

  function turn(e) {
    // The keyboard's press is a click of no hand: its detail is 0
    byKeys.current = !e?.detail;
    hadFocus.current = card.current.contains(document.activeElement);
    onTurn();
  }

  useEffect(() => {
    if (was.current === isOpen) return undefined;
    was.current = isOpen;
    if (isOpen) {
      held.current = film.isPlaying();
      film.pause();
      if (byKeys.current) told.current.focus({ preventScroll: true });
    } else {
      if (held.current) film.play();
      if (hadFocus.current) door.current.focus({ preventScroll: true });
    }
    byKeys.current = false;
    hadFocus.current = false;
    setTurning(true);
    return undefined;
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isTurning) return undefined;
    let isHere = true;
    const moves = card.current.querySelector('.face__film');
    afterTransitions(moves, (t) => t.transitionProperty === 'opacity' && t.effect.target === moves).then(() => isHere && setTurning(false));
    return () => {
      isHere = false;
    };
  }, [isTurning, isOpen]);

  useEffect(() => {
    if (plays) film.play(0);
    else film.stop();
  }, [plays]); // eslint-disable-line react-hooks/exhaustive-deps

  useFilmsPlace(card);
  useMiddle(card);
  return { talk, card, door, told, isOpen, isTurning, turn, film: { film, ...place, ...(!film.on && goOn) } };
}

/** Where the film goes as it draws back: onto what stands for it in the corner (.face__rest), told as how far
    (--x, --y) and how small (--k). Where that is, is the design's CSS to say. */
function useFilmsPlace(card) {
  useLayoutEffect(() => {
    const [film, rest] = ['film', 'rest'].map((part) => card.current.querySelector(`.face__${part}`));
    const tell = () => {
      if (!film.offsetWidth) return;
      const { style } = card.current;
      style.setProperty('--k', rest.offsetWidth / film.offsetWidth);
      style.setProperty('--x', `${rest.offsetLeft - film.offsetLeft}px`);
      style.setProperty('--y', `${rest.offsetTop - film.offsetTop}px`);
    };
    tell();
    const watch = new ResizeObserver(tell);
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [card]);
}

/** Where there is no pointer to come near with, the card in the middle of the screen is the one that is near (data-near). */
function useMiddle(card) {
  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return undefined;
    const watch = new IntersectionObserver(([{ isIntersecting }]) => card.current?.toggleAttribute('data-near', isIntersecting), { rootMargin: '-50% 0px -49.9% 0px' });
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [card]);
}
