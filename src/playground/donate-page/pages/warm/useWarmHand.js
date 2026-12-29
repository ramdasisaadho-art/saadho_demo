import { useEffect } from 'react';

/** How large a finger's warmth is, and a pointer's, in CSS px. */
const FINGER = 40;
const POINTER = 34;
/** A flick to the side: so far, in so short a time. */
const FLICK_PX = 46;
const FLICK_MS = 380;

/**
 * What lies on the picture warms it: a finger, also one that goes on to scroll the page, or a pointer that moves there. It only listens (passive): the page
 * scrolls as ever. A quick flick to the side asks for the next, or the one before: onFlick(1 | -1).
 * area: ref to what is touched;  picture: ref to the WarmPicture;  warm: its warmth (warmth.of(key))
 */
export function useWarmHand(area, picture, warm, onFlick) {
  useEffect(() => {
    const el = area.current;
    const ends = new AbortController();
    const on = (type, listener) => el.addEventListener(type, listener, { passive: true, signal: ends.signal });
    let from = null;
    let rest = 0;

    const lies = (x, y, wide) => {
      if (!picture.current) return;
      const [across, down, px] = picture.current.place(x, y);
      warm.touch(across, down, wide * px, performance.now());
      picture.current.wake();
    };
    const goes = () => {
      clearTimeout(rest);
      warm.leave();
    };

    on('touchstart', ({ touches }) => {
      if (touches.length > 1) return goes();
      const [{ clientX: x, clientY: y }] = touches;
      from = { x, y, at: performance.now() };
      lies(x, y, FINGER);
    });
    on('touchmove', ({ touches }) => touches.length === 1 && lies(touches[0].clientX, touches[0].clientY, FINGER));
    on('touchend', ({ changedTouches: [{ clientX, clientY }] }) => {
      goes();
      if (!from) return;
      const [x, y] = [clientX - from.x, clientY - from.y];
      if (performance.now() - from.at < FLICK_MS && Math.abs(x) > FLICK_PX && Math.abs(x) > 1.8 * Math.abs(y)) onFlick(x < 0 ? 1 : -1);
      from = null;
    });
    on('touchcancel', goes);
    on('pointermove', ({ pointerType, clientX, clientY }) => {
      if (pointerType === 'touch') return;
      lies(clientX, clientY, POINTER);
      // (a pointer that only stands there does not go on warming)
      clearTimeout(rest);
      rest = setTimeout(goes, 900);
    });
    on('pointerleave', goes);
    return () => {
      goes();
      ends.abort();
    };
  }, [area, picture, warm, onFlick]);
}
