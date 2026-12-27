import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { pieceAt } from '../piecesOf.js';
import { useOpenRoom } from './useOpenRoom.js';
import { restIn, useWordsAlong } from './useWordsAlong.js';

/** Once the words have lain still for so long after a hand, they come to rest on a sentence. */
const STILL_MS = 170;
/** How far up and down on the keyboard go, as a part of the room. */
const LINE = 0.3;

/**
 * Words that stand under each other in a room and flow through it (useWordsAlong). While he speaks they go along with him, and a
 * hand that moves them reads on by itself. At rest they are like a dial: the sentence that comes to where the lit one rests is
 * lit, and there he begins.
 * more: { step, opened }, as useOpenRoom takes them
 * Returns { open, along, room, list }: useOpenRoom's, useWordsAlong's, and refs for the room and the words in it.
 */
export function useFlow(given, { opened, ...more } = {}) {
  const room = useRef(null);
  const list = useRef(null);
  const latest = useRef(null);
  const isHand = useRef(false);
  // The sentence that lies where the lit one would rest
  const seen = useRef(0);
  const toNow = useCallback(() => {
    isHand.current = false;
    latest.current.along.back();
  }, []);
  const open = useOpenRoom(given, {
    ...more,
    toNow,
    opened() {
      toNow();
      latest.current.along.put(latest.current.now);
      opened?.();
    },
    read(by) {
      latest.current.along.free();
      isHand.current = true;
      room.current.scrollBy({ top: by * LINE * room.current.clientHeight, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    },
  });
  const { reading, here, led } = open;
  const { now, isOpen, pieces, looked } = reading;
  const isHeld = led !== null;
  const along = useWordsAlong({ room, list, now, isOn: isOpen && Boolean(pieces), isHeld, looked: led ?? undefined, look: looked?.n, isPlaying: here.runs });
  useLayoutEffect(() => {
    latest.current = { along, now, here, isHeld };
  });

  // At rest a hand turns the dial
  useEffect(() => {
    if (!isOpen) return;
    const el = room.current;
    const heard = new AbortController();
    const on = (name, does) => el.addEventListener(name, does, { passive: true, signal: heard.signal });
    let timer;
    let isDown = false;
    const settle = () => {
      if (!isHand.current || latest.current.here.runs) return;
      if (isDown) return (timer = setTimeout(settle, STILL_MS));
      toNow();
    };
    const turn = () => {
      const { here, now, isHeld } = latest.current;
      if (!isHand.current || here.runs || isHeld) return;
      if (seen.current !== now) here.go(seen.current);
      clearTimeout(timer);
      timer = setTimeout(settle, STILL_MS);
    };
    const hand = () => (isHand.current = true);
    on('wheel', hand);
    on('touchmove', hand);
    on('touchstart', () => (isDown = true));
    ['touchend', 'touchcancel'].forEach((name) => on(name, () => (isDown = false)));
    on('scroll', () => {
      if (!list.current) return;
      // TODO(perf, low): at each scroll event of the sheet atRest looks up every sentence and asks one after another where it lies, after
      // reading the room's style: up to some hundreds in a long talk. Not measured: a guess. Keep their places once they are laid out (new with
      // the room's size, the language and the fonts), and halve the list to find the one, as sections/Talks/bar/useReading.js does.
      seen.current = atRest(el, list.current);
      turn();
    });
    return () => {
      clearTimeout(timer);
      heard.abort();
    };
  }, [isOpen, toNow]);

  // He is stopped while one reads elsewhere: that is where one is
  const { runs, go } = here;
  const { isFree } = along;
  useEffect(() => {
    if (runs || !isFree || !isOpen || !pieces || latest.current.isHeld) return;
    go(atRest(room.current, list.current));
    const wait = setTimeout(() => !isHand.current || toNow(), 4 * STILL_MS);
    return () => clearTimeout(wait);
  }, [runs]); // eslint-disable-line react-hooks/exhaustive-deps -- only as he is stopped

  // In the other language one stays where one was: its sentences are others, but their times are the same. The first ones may come once
  // the sheet is open
  const { put } = along;
  const read = useRef(pieces);
  useLayoutEffect(() => {
    const before = read.current;
    read.current = pieces;
    if (!isOpen || !pieces || before === pieces) return;
    put(before && isFree ? pieceAt(pieces, before[Math.min(seen.current, before.length - 1)].at) : now);
    list.current.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
  }, [isOpen, pieces, isFree, put, now]);

  // The word was found, and while he goes on one stays there
  const wasHeld = useRef(false);
  useLayoutEffect(() => {
    if (wasHeld.current && !isHeld && runs && isOpen) along.free();
    wasHeld.current = isHeld;
  });
  return { open, along, room, list };
}

/** The number of the sentence that lies where the lit one rests. */
export function atRest(room, list) {
  const at = restIn(room, list).resting(room.scrollTop);
  const all = [...list.querySelectorAll('[data-piece]')];
  const n = all.findIndex((el) => el.offsetTop + el.offsetHeight > at);
  return n < 0 ? all.length - 1 : n;
}
