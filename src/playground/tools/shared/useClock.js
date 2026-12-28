import { useCallback, useEffect, useRef, useState } from 'react';

const TICK_MS = 250;
const NOTHING = () => {};
/** ?clock=0: it stands, for a picture. */
const STANDS = new URLSearchParams(window.location.search).get('clock') === '0';

/** A film that is a clock: what usePlaying gives a page (components/talks/usePlaying.js).
    seconds: how long it is;  first: how it is found, { isOn, isOver, second };  end: the second it is at once it is over
    smooth: keep fractions of a second where the hand of a short clock would otherwise jump. */
export function useClock(seconds, { first, end = 0, smooth = false } = {}) {
  const [film, set] = useState({ isOn: false, isPlaying: false, isOver: false, second: null, ...first });
  const told = useRef({ second: film.second ?? 0, when: 0, runs: false });
  const clock = useCallback(() => {
    const { second, when, runs } = told.current;
    return Math.min(seconds, second + (runs ? (performance.now() - when) / 1000 : 0));
  }, [seconds]);
  /** To a second of it: running, held, or not yet begun (isOn: false). */
  const goTo = useCallback((second, { isPlaying = false, isOn = isPlaying, isOver = false } = {}) => {
    told.current = { second, when: performance.now(), runs: isPlaying && !STANDS };
    set({ isOn, isPlaying, isOver, second: isOn || second ? (smooth ? second : Math.floor(second)) : null });
  }, [smooth]);
  const play = useCallback((at) => goTo(at ?? clock(), { isPlaying: true }), [goTo, clock]);
  const pause = useCallback(() => goTo(clock(), { isOn: true }), [goTo, clock]);
  const { isPlaying } = film;
  useEffect(() => {
    if (!isPlaying) return undefined;
    const tick = setInterval(() => {
      const at = clock();
      if (at >= seconds) goTo(end, { isOver: true });
      else set((was) => ({ ...was, second: smooth ? at : Math.floor(at) }));
    }, TICK_MS);
    return () => clearInterval(tick);
  }, [isPlaying, clock, goTo, seconds, end, smooth]);
  const is = film.isOver ? 'over' : isPlaying ? 'plays' : film.isOn ? 'paused' : 'still';
  return { film: { ...film, is, begun: film.isOn, isWaiting: false, play, pause, clock, subtitles: NOTHING, ready: NOTHING, holdBack: NOTHING }, goTo };
}
