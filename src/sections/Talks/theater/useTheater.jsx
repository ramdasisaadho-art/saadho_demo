import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { fetched } from '#lib/fetched.js';
import { isByKeys } from '#lib/links.js';
import { afterTransitions } from '#lib/motion.js';
import { useFetched } from '#lib/useFetched.js';
import { followStep, stepIn, stepOut, theaterNow } from './step.js';

const importTheater = () => import('./Theater.jsx');
/** What is said in a talk (pages/talks/read/). */
export const saidIn = ({ id }) => fetched(`/talks/read/${id}.json`);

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

/**
 * The way from a talk's card in the list into the theater, where his words run beside the film over the valley, and back. It is the same
 * theater as on the talk's own page (Theater.jsx). Its code and his words are fetched as a hand or the keyboard comes near the way there,
 * or at the press; the player is made in the press itself, which is what lets it begin with its sound.
 * What is open is the browser's step (step.js): a press only asks for it, and so do ×, Esc and Back.
 * Given useFace's. Returns null for a talk that has no words to read, else
 *   way      the props of what leads there: { ref, onClick, onPointerEnter, … }
 *   theater  to be drawn within the card
 */
export function useTheater({ talk, playing, film: { from = 0 }, box, isOpen, turn }) {
  const { features } = useTalksContext();
  const isIn = useSyncExternalStore(followStep, () => theaterNow() === talk.id, never);
  const isNear = useSyncExternalStore(follow, () => nearest === talk.id, never);
  const [Theater, fetchTheater] = useFetched(importTheater);
  // Its film is over the page: on its way there, there, or on its way home
  const [isUp, setUp] = useState(false);
  const button = useRef(null);
  const byKeys = useRef(false);

  const near = useCallback(() => {
    fetchTheater();
    saidIn(talk).catch(() => {});
    comeNear(talk.id);
  }, [fetchTheater, talk]);

  const [isAsked, ask] = useState(false);
  const enter = (e) => {
    byKeys.current = isByKeys(e);
    // Before anything else: this is the press the player needs
    if (!playing.isOn) playing.play(from);
    else if (!playing.isPlaying && !playing.isWaiting) playing.play();
    near();
    if (Theater) stepIn(talk.id);
    else ask(true);
  };
  // Until its code is there the film plays in the card; stopped meanwhile, it stays there
  useEffect(() => {
    if (!isAsked || !Theater) return;
    ask(false);
    if (playing.isOn) stepIn(talk.id);
  }, [isAsked, Theater, playing.isOn, talk.id]);

  // What the sheet hears of it (useReadingSheet.js, `door`)
  const [turns, setTurns] = useState({ pressed: null, left: null });
  const wasIn = useRef(false);
  useEffect(() => {
    if (wasIn.current === isIn) return;
    wasIn.current = isIn;
    const by = { byKeys: byKeys.current };
    byKeys.current = false;
    if (isIn) near();
    // The window has another size than before: its card is brought where the film can be seen to come home
    else if (isOut(box.current.parentElement)) box.current.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
    setTurns(isIn ? { pressed: by, left: null } : { pressed: null, left: by });
  }, [isIn, near, box]);
  const door = useMemo(
    () => ({
      ...turns,
      button,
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

  // Gone in from the open card, it is closed behind the theater: one comes back to the film
  const closes = useRef(null);
  useEffect(() => {
    closes.current = () => isIn && isOpen && turn();
  });
  useEffect(() => {
    if (isUp) afterTransitions(box.current, (motion) => motion.effect.target === box.current).then(() => closes.current());
  }, [isUp, box]);

  if (!features.read || talk.isUnread) return null;
  return {
    way: { ref: button, onClick: enter, onPointerEnter: near, onPointerDown: near, onFocus: near },
    theater: Theater && (isNear || isIn || isUp) && <Theater talk={talk} playing={playing} box={box} door={door} isIn={isIn} onUp={setUp} />,
  };
}

/** Nothing of it is on the screen. */
function isOut(el) {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom <= 0 || top >= window.innerHeight;
}
