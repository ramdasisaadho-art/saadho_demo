import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { fetched } from '#lib/fetched.js';
import { isByKeys } from '#lib/links.js';
import { afterTransitions } from '#lib/motion.js';
import { useFetched } from '#lib/useFetched.js';
import { useTalksContext } from '../TalksContext.js';
import { askedNow, followStep, stepIn, stepOut, theaterNow } from './step.js';

const importTheater = () => import('./Theater.jsx');
/** What is said in a talk (pages/talks/read/). */
export const saidIn = ({ id }) => fetched(`/talks/read/${id}.json`);

/** Known only once the film runs, the sentence it was to begin at is worth going on to where it is more than so many seconds away. */
const WORTH = 0.5;

/* The one card whose way there a hand came near last: only its theater stands ready, unseen */
let nearest = null;
const listeners = new Set();
const follow = (tell) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};
const comeNear = (id) => {
  nearest = id;
  listeners.forEach((tell) => tell());
};
const never = () => false;
const ALONE = {};

/**
 * The way from a talk among others, a card or a row, into the theater, where his words run beside the film over the valley, and back. It is
 * the same theater as on the talk's own page (Theater.jsx). Its code and his words are fetched as a hand or the keyboard comes near the way
 * there, or at the press; the player is made in the press itself, which is what lets it begin with its sound.
 * What is open is the browser's step (step.js): a press only asks for it, and so do ×, Esc and Back.
 * talk, playing: the talk, and its film (usePlaying);  from: the second that begins at if nothing else is said
 * box:   a ref to what is lifted: the film alone lies in it, and what it stands in has its size
 * q:     the words that were searched for, lit where he says them (may be left out)
 * card:  what stands under the theater, told of it: goesIn(), isThere(), once the film has come to rest over the page, and comesOut()
 * Returns null for a talk that has no words to read, else
 *   to(moment)  the props of what leads there: { onClick, onPointerEnter, … }. moment: { at, begins, find() } where it is a moment in the talk:
 *               the second it is told with, the one his sentence begins at once that is known, and what finds that; else where the film is
 *   ref         for the one of those that the keyboard comes back to, if what was pressed is out of sight
 *   isUp        its film is over the page: on its way there, there, or on its way home
 *   drawn       the theater, to be drawn beside the card
 */
export function useTheater({ talk, playing, from = 0, box, q, card = ALONE }) {
  const { features } = useTalksContext();
  const isIn = useSyncExternalStore(followStep, () => theaterNow() === talk.id, never);
  const isNear = useSyncExternalStore(follow, () => nearest === talk.id, never);
  const [Theater, fetchTheater] = useFetched(importTheater);
  const [isUp, setUp] = useState(false);
  const button = useRef(null);
  const pressed = useRef(null);
  const byKeys = useRef(false);

  const near = useCallback(
    (moment) => {
      fetchTheater();
      saidIn(talk).catch(() => {});
      moment?.find().catch(() => {});
      comeNear(talk.id);
    },
    [fetchTheater, talk],
  );

  // What was asked for while its code is on the way: { asked }
  const [waits, wait] = useState(null);
  // Where he was let begin before his sentence was known: { at, begins }
  const [late, setLate] = useState(null);
  const latest = useRef(null);
  const enter = (e, moment) => {
    byKeys.current = isByKeys(e);
    pressed.current = e.currentTarget;
    const at = moment && (moment.begins ?? moment.at);
    // Before anything else: this is the press the player needs
    if (moment) playing.play(at);
    else if (!playing.isOn) playing.play(from);
    else if (!playing.isPlaying && !playing.isWaiting) playing.play();
    near(moment);
    latest.current = moment;
    setLate(null);
    if (moment && moment.begins === undefined) moment.find().then((begins) => latest.current === moment && setLate({ at, begins }), () => {});
    const asked = q ? { q, at: Math.floor(Math.max(at ?? playing.second ?? from, moment?.at ?? 0)) } : null;
    if (Theater) stepIn(talk.id, asked);
    else wait({ asked });
  };
  // Until its code is there the film plays in the card; stopped meanwhile, it stays there
  useEffect(() => {
    if (!waits || !Theater) return;
    wait(null);
    if (playing.isOn) stepIn(talk.id, waits.asked);
  }, [waits, Theater, playing.isOn, talk.id]);
  // The player goes to a place only once it runs. Never back, nor from somewhere one has gone meanwhile
  const { isPlaying, clock, play } = playing;
  useEffect(() => {
    if (!late || !isPlaying) return;
    setLate(null);
    if (clock() >= Math.floor(late.at) && clock() < late.begins - WORTH) play(late.begins);
  }, [late, isPlaying, clock, play]);

  const now = useRef(null);
  useEffect(() => {
    now.current = { card, isIn };
  });
  // What the sheet hears of it (useReadingSheet.js, `door`), and what was searched for by who went in
  const [turns, setTurns] = useState({ pressed: null, left: null, asked: null });
  const wasIn = useRef(false);
  useEffect(() => {
    if (wasIn.current === isIn) return;
    wasIn.current = isIn;
    const by = { byKeys: byKeys.current };
    byKeys.current = false;
    if (isIn) {
      near();
      now.current.card.goesIn?.();
      setTurns({ pressed: by, left: null, asked: askedNow() });
      return;
    }
    // The window has another size than before: its card is brought where the film can be seen to come home
    if (isOut(box.current.parentElement)) box.current.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
    now.current.card.comesOut?.();
    setTurns(({ asked }) => ({ pressed: null, left: by, asked }));
  }, [isIn, near, box]);
  const door = useMemo(
    () => ({
      pressed: turns.pressed,
      left: turns.left,
      button: {
        get current() {
          return isInSight(pressed.current) ? pressed.current : button.current;
        },
      },
      setOpen() {},
      onLeave(keys) {
        byKeys.current = keys;
        stepOut();
      },
    }),
    [turns],
  );

  useEffect(() => {
    if (!isIn) return undefined;
    const was = document.title;
    document.title = `${talk.title}${was.match(/ · [^·]*$/)?.[0] ?? ''}`;
    return () => (document.title = was);
  }, [isIn, talk.title]);

  useEffect(() => {
    if (isUp) afterTransitions(box.current, (motion) => motion.effect.target === box.current).then(() => now.current.isIn && now.current.card.isThere?.());
  }, [isUp, box]);

  if (!features.read || talk.isUnread) return null;
  return {
    to(moment) {
      const comes = () => near(moment);
      return { onClick: (e) => enter(e, moment), onPointerEnter: comes, onPointerDown: comes, onFocus: comes };
    },
    ref: button,
    isUp,
    drawn: Theater && (isNear || isIn || isUp) && <Theater talk={talk} playing={playing} box={box} door={door} asked={turns.asked} isIn={isIn} onUp={setUp} />,
  };
}

/** Nothing of it is on the screen. */
function isOut(el) {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom <= 0 || top >= window.innerHeight;
}

/** The keyboard can come to it. */
const isInSight = (el) => Boolean(el?.isConnected && !el.closest('[inert]') && el.checkVisibility({ visibilityProperty: true }));
