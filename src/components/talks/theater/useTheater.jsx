import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { fetched } from '#lib/fetched.js';
import { followers } from '#lib/followers.js';
import { isByKeys } from '#lib/links.js';
import { useFetched } from '#lib/useFetched.js';
import { useTalksContext } from '../TalksContext.js';
import { askedNow, followStep, stepIn, stepOut, theaterNow } from './step.js';

const importTheater = () => import('./Theater.jsx');
/** Where the browser doesn't tell when it is quiet (Safari), it is so long after the page has come alive, in ms. */
const LATER = 1200;
/** The list has many ways in. Fetch the shared code in a quiet moment, without mounting a sheet or asking YouTube for a player. */
export function prepareTheater() {
  if (navigator.connection?.saveData) return undefined;
  const load = () => importTheater().catch(() => {});
  if (!window.requestIdleCallback) {
    const later = setTimeout(load, LATER);
    return () => clearTimeout(later);
  }
  const idle = requestIdleCallback(load);
  return () => cancelIdleCallback(idle);
}

/** What is said in a talk (pages/talks/read/). */
export const saidIn = ({ id }) => fetched(`/talks/read/${id}.json`);

/** Known only once the film runs, the sentence it was to begin at is worth going on to where it is more than so many seconds away. */
const WORTH = 0.5;

/* The one card whose way there a hand came near last: only its theater stands ready, unseen */
let nearest = null;
const { follow, tell } = followers();
const comeNear = (id) => {
  if (nearest === id) return;
  nearest = id;
  tell();
};
const never = () => false;
const ALONE = {};

/**
 * The way from a talk among others, a card or a row, into the theater, where his words run beside the film over the valley, and back. It is
 * the same theater as on the talk's own page (Theater.jsx). Its code and his words are brought together as a hand or the keyboard comes near the way
 * there, and its player as a hand does; or else at the press. The press itself tells it to play, which is what lets it begin with its sound;
 * but it is held back until the theater is there (../phases.js).
 * What is open is the browser's step (step.js): a press only asks for it, and so do ×, Esc and Back.
 * talk, playing: the talk, and its film (usePlaying);  from: the second that begins at if nothing else is said
 * box:   a ref to what is lifted: the film alone lies in it, and what it stands in has its size
 * q:     the words that were searched for, lit where he says them (may be left out)
 * card:  what stands under the theater, told of it: goesIn(), isThere(), once the film has come to rest over the page, and comesOut()
 * leadsBack: the page isn't about the talks, and from the theater one always comes back to it (step.js)
 * Returns null for a talk that has no words to read, else
 *   to(moment)  the props of what leads there: { onClick, onPointerEnter, … }. moment: { at, begins, find() } where it is a moment in the talk:
 *               the second it is told with, the one his sentence begins at once that is known, and what finds that; else where the film is
 *   ref         for the one of those that the keyboard comes back to, if what was pressed is out of sight
 *   isUp        its film is over the page: on its way there, there, or on its way home
 *   drawn       the theater, to be drawn beside the card
 */
export function useTheater({ talk, playing, from = 0, box, q, card = ALONE, leadsBack = false }) {
  const { features } = useTalksContext();
  const isIn = useSyncExternalStore(followStep, () => theaterNow() === talk.id, never);
  const isNear = useSyncExternalStore(follow, () => nearest === talk.id, never);
  const [Theater, fetchTheater] = useFetched(importTheater);
  // Where the theater is, as its sheet tells it
  const [place, tellPlace] = useState('shut');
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

  const secondOf = (moment) => (moment ? (moment.begins ?? moment.at) : from);

  const goIn = useCallback((asked) => stepIn(talk.id, asked, leadsBack ? box.current.parentElement : null), [talk.id, box, leadsBack]);
  // What was asked for while its code is on the way: { asked }
  const [waits, wait] = useState(null);
  // Where he was let begin before his sentence was known: { at, begins }
  const [late, setLate] = useState(null);
  const latest = useRef(null);
  const enter = (e, moment) => {
    byKeys.current = isByKeys(e);
    pressed.current = e.currentTarget;
    const at = moment && secondOf(moment);
    // Before anything else: this is the press the player needs. One that plays already goes on as it is
    playing.holdBack(true);
    if (moment || !playing.isOn) playing.play(secondOf(moment));
    else if (!playing.isPlaying) playing.play();
    near(moment);
    latest.current = moment;
    setLate(null);
    if (moment && moment.begins === undefined) moment.find().then((begins) => latest.current === moment && setLate({ at, begins }), () => {});
    const asked = q ? { q, at: Math.floor(Math.max(at ?? playing.second ?? from, moment?.at ?? 0)) } : null;
    if (Theater) return goIn(asked);
    wait({ asked });
    importTheater().catch(() => wait(null));
  };
  // Its code has come. If another film was started meanwhile, this one has no player any more, and one stays there
  useLayoutEffect(() => {
    if (!waits || !Theater) return;
    wait(null);
    if (playing.hasPlayer) goIn(waits.asked);
  }, [waits, Theater, playing.hasPlayer, goIn]);
  // From the press on the film is held back for the theater, and as that is there it is let go (useReadingSheet.js). If it doesn't come to that,
  // the film plays here
  const isAwaited = Boolean(waits) || isIn;
  const { holdBack } = playing;
  useEffect(() => {
    if (place === 'shut' && !isAwaited) holdBack(false);
  }, [place, isAwaited, holdBack]);
  // The player goes to a place only once it runs. Never back, nor from somewhere one has gone meanwhile
  const { isPlaying, clock, play } = playing;
  useEffect(() => {
    if (!late || !isPlaying) return;
    setLate(null);
    if (clock() >= Math.floor(late.at) && clock() < late.begins - WORTH) play(late.begins);
  }, [late, isPlaying, clock, play]);

  const tellCard = useEffectEvent((what) => card[what]?.());
  useEffect(() => {
    if (place === 'there') tellCard('isThere');
  }, [place]);
  // What the sheet hears of it (useReadingSheet.js, `door`), and what was searched for by who went in
  const [turns, setTurns] = useState({ pressed: null, left: null, asked: null });
  const wasIn = useRef(false);
  useLayoutEffect(() => {
    if (wasIn.current === isIn) return;
    wasIn.current = isIn;
    const by = { byKeys: byKeys.current };
    byKeys.current = false;
    if (isIn) {
      near();
      tellCard('goesIn');
      setTurns({ pressed: by, left: null, asked: askedNow() });
      return;
    }
    // The window has another size than before: its card is brought where the film can be seen to come home
    if (isOut(box.current.parentElement)) box.current.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
    tellCard('comesOut');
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
      tell: tellPlace,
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

  if (!features.read || talk.isUnread) return null;
  const isUp = place !== 'shut';
  return {
    to(moment) {
      const comes = () => near(moment);
      // Not for the keyboard, which goes through all of them
      const hand = () => {
        comes();
        playing.ready(secondOf(moment));
      };
      return { onClick: (e) => enter(e, moment), onPointerEnter: hand, onPointerDown: hand, onFocus: comes };
    },
    ref: button,
    isUp,
    drawn: Theater && (isNear || isIn || isUp) && <Theater talk={talk} playing={playing} box={box} door={door} asked={turns.asked} isIn={isIn} />,
  };
}

/** Nothing of it is on the screen. */
function isOut(el) {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom <= 0 || top >= window.innerHeight;
}

/** The keyboard can come to it. */
const isInSight = (el) => Boolean(el?.isConnected && !el.closest('[inert]') && el.checkVisibility({ visibilityProperty: true }));
