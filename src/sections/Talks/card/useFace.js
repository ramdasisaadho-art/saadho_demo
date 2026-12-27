import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { usePlaying } from '#components/talks/usePlaying.js';
import { afterTransitions } from '#lib/motion.js';
import { beginsWith } from '#lib/talks/tell.js';
import { useIsCut } from './useIsCut.js';

/**
 * A talk's card of two faces, whichever way its closed one is drawn (FaceCard.jsx): its film, which is held while
 * the details are read and goes on from the same second, and where the keyboard goes.
 * talk, goOn:      the talk, and { from, done } where its film was left part way
 * isOpen, onTurn:  which face is up, and what a press asks for, where another says so; else the card keeps it itself
 * Returns what FaceCard takes, and for the design itself: playing: how its film plays (usePlaying), box: a ref to what
 * holds that, isOpen, turn (onClick), door: a ref for what opens it, and doorOn: for what does while
 * its film plays (FaceSays),
 * says, isCut: a ref to the place its first words have on the closed card, and whether they are more than that has room for;
 * hold(): on the open card, holds a film that has come back to it, to go on once the card is turned;
 * told: a ref for the words that are read, and onward: for those that go on beside them, where they do.
 */
export function useFace({ talk, goOn, isOpen: given, onTurn }) {
  const card = useRef(null);
  const box = useRef(null);
  const door = useRef(null);
  const doorOn = useRef(null);
  const told = useRef(null);
  const onward = useRef(null);
  const held = useRef(false);
  const hadFocus = useRef(false);
  const [own, setOwn] = useState(false);
  const isOpen = given ?? own;
  const was = useRef(isOpen);
  // Reduced motion: what would travel is out of sight while it changes place
  const [isTurning, setTurning] = useState(false);
  const { says, isCut } = useIsCut(beginsWith(talk));
  const playing = usePlaying(talk);
  const { film, ...place } = playing.film;

  function turn() {
    hadFocus.current = card.current.contains(document.activeElement);
    // Read on in, they aren't where the closed card has them: they go, and its own come
    card.current.toggleAttribute('data-read-on', told.current.scrollTop > 0);
    // Pressed again half way, what moves turns back at once
    card.current.toggleAttribute('data-caught', card.current.querySelector('.face__film').getAnimations().length > 0);
    if (onTurn) onTurn();
    else setOwn(!own);
  }

  function hold() {
    held.current = film.isPlaying();
    film.pause();
    // What its end shows is for the large picture
    if (film.isOver) film.stop();
  }

  useEffect(() => {
    if (was.current === isOpen) return undefined;
    was.current = isOpen;
    if (isOpen) {
      hold();
      // The words are what the keys move next, and Esc leads back from there. After a press by hand no ring shows round them
      (onward.current?.offsetParent ? onward : told).current.focus({ preventScroll: true });
    } else {
      if (held.current) film.play();
      if (hadFocus.current) (film.on && doorOn.current ? doorOn : door).current.focus({ preventScroll: true });
    }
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

  usePlaces(card);
  return { talk, card, box, playing, door, doorOn, told, onward, says, isCut, isOpen, isTurning, turn, hold, film: { film, ...place, ...(!film.on && goOn) } };
}

// TODO(perf, mid): each card measures and then writes as it is made, so the next one's measuring lays the page out anew; and each has
// a ResizeObserver of its own, as each useIsCut.js has: 848 parts observed at 206 cards. A window 20px narrower costs 95 ms at 200 cards, 454 on a
// phone's width. One observer for all cards, which reads all that changed and then writes all in one frame, would do for both hooks;
// or measure only as a card is pressed or neared, for --k, --x and --y are of use only then (not on the closed card: check the design's CSS).
/** Where what moves goes to: the film onto what stands for it in the corner (.face__rest), told as how far (--x, --y)
    and how small (--k); and how far from the card's corner the words are that rise (--from-left, --from-top). Where
    all that is, is the design's CSS to say. */
function usePlaces(card) {
  useLayoutEffect(() => {
    const el = card.current;
    const [film, rest, words] = ['.face__film', '.face__rest', '.face-rises'].map((part) => el.querySelector(part));
    const tell = () => {
      if (!film.offsetWidth) return;
      el.style.setProperty('--k', rest.offsetWidth / film.offsetWidth);
      el.style.setProperty('--x', `${rest.offsetLeft - film.offsetLeft}px`);
      el.style.setProperty('--y', `${rest.offsetTop - film.offsetTop}px`);
      if (!words) return;
      el.style.setProperty('--from-left', `${words.offsetLeft}px`);
      el.style.setProperty('--from-top', `${words.offsetTop}px`);
    };
    tell();
    // In the next frame: what it says changes the card again
    const watch = new ResizeObserver(() => requestAnimationFrame(tell));
    [el, words].forEach((part) => part && watch.observe(part));
    return () => watch.disconnect();
  }, [card]);
}
