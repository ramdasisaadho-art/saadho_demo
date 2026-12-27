import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useWordsAlong } from '#studies/talk/useWordsAlong.js';
import { useOpenRoom } from './useOpenRoom.js';
import { prefersReducedMotion } from '#lib/motion.js';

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
      const n = atRest(el, list.current);
      if (n !== null && n !== now) here.go(n);
      clearTimeout(timer);
      timer = setTimeout(settle, STILL_MS);
    };
    const hand = () => {
      isHand.current = true;
      turn();
    };
    on('wheel', hand);
    on('touchmove', hand);
    on('touchstart', () => (isDown = true));
    ['touchend', 'touchcancel'].forEach((name) => on(name, () => (isDown = false)));
    on('scroll', turn);
    return () => {
      clearTimeout(timer);
      heard.abort();
    };
  }, [isOpen, toNow]);

  // He is stopped while one reads elsewhere: that is where one is
  const { runs, go } = here;
  const { isFree } = along;
  useEffect(() => {
    if (runs || !isFree || !isOpen || latest.current.isHeld) return;
    const n = atRest(room.current, list.current);
    if (n !== null) go(n);
    const wait = setTimeout(() => !isHand.current || toNow(), 4 * STILL_MS);
    return () => clearTimeout(wait);
  }, [runs]); // eslint-disable-line react-hooks/exhaustive-deps -- only as he is stopped

  // The word was found, and while he goes on one stays there
  const wasHeld = useRef(false);
  useLayoutEffect(() => {
    if (wasHeld.current && !isHeld && runs && isOpen) along.free();
    wasHeld.current = isHeld;
  });
  return { open, along, room, list };
}

/** The number of the sentence that lies where the lit one rests (--rest, how far down the room). */
export function atRest(room, list) {
  const at = room.scrollTop + room.clientHeight * Number(getComputedStyle(room).getPropertyValue('--rest'));
  const all = [...list.querySelectorAll('[data-piece]')];
  const one = all.find((el) => el.offsetTop + el.offsetHeight > at) ?? all.at(-1);
  return one ? Number(one.dataset.piece) : null;
}
