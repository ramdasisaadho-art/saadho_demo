import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { timeOf } from '#lib/talks/tell.js';
import { useClock } from '../useClock.js';
import { playerOf } from './player.js';

/** Stops what is playing now: there is one at a time. */
let stopOther = null;

/**
 * A talk's film with a silent player in YouTube's place (player.js), and a clock: what usePlaying gives a page.
 * Returns { isOn, isPlaying, second, clock, play, pause, …, stop(), film: what <Film> takes as its `film` }.
 */
export function useStandIn(talk) {
  const { film: playing, goTo } = useClock(talk.seconds);
  const { isOn, isPlaying, second, play: start, pause } = playing;
  const frame = useRef(null);
  const [begun, setBegun] = useState(false);
  const stop = useCallback(() => goTo(0), [goTo]);
  const play = useCallback(
    (at) => {
      if (stopOther !== stop) stopOther?.();
      stopOther = stop;
      start(at);
    },
    [start, stop],
  );

  const tell = () => frame.current?.contentWindow?.postMessage({ told: true, isPlaying, second: second ?? 0, time: timeOf(second ?? 0) }, '*');
  useEffect(tell);
  useEffect(() => {
    if (!isOn) return undefined;
    const heard = ({ source, data }) => {
      if (source !== frame.current?.contentWindow || data !== 'turn') return;
      if (isPlaying) pause();
      else play();
    };
    window.addEventListener('message', heard);
    return () => window.removeEventListener('message', heard);
  }, [isOn, isPlaying, play, pause]);
  useEffect(() => {
    if (!isOn) setBegun(false);
  }, [isOn]);
  useEffect(() => () => {
    if (stopOther === stop) stopOther = null;
  }, [stop]);

  const srcDoc = useMemo(() => playerOf(talk), [talk]);
  const onLoad = () => {
    setBegun(true);
    tell();
  };
  return { ...playing, play, stop, film: { on: isOn, begun: isOn && begun, play, pause, stop, frame: isOn && { ref: frame, title: talk.title, srcDoc, onLoad } } };
}
