import { useEffect } from 'react';

/** The thread is drawn again once it would be longer by this much of itself. */
const STEP = 0.002;

/**
 * The thread fills as he speaks: --part on the passage being said is how much of it has been, from the film's
 * own clock, in every frame.
 * list: a ref to the passages;  passage: the one being said, { at, until }, and i, its number; -1 for none
 */
export function useThread(list, passage, i, { isPlaying, clock, second }) {
  useEffect(() => {
    const el = list.current?.children[i];
    if (!el) return;
    let drawn = -1;
    let frame;
    const draw = (now) => {
      const part = Math.min(1, Math.max(0, (now - passage.at) / (passage.until - passage.at)));
      if (Math.abs(part - drawn) < STEP) return;
      drawn = part;
      el.style.setProperty('--part', part.toFixed(4));
    };
    const run = () => {
      draw(clock());
      frame = requestAnimationFrame(run);
    };
    if (isPlaying) run();
    else draw(second ?? 0);
    return () => cancelAnimationFrame(frame);
  }, [list, passage, i, isPlaying, clock, isPlaying ? null : second]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = list.current?.children[i];
    return () => el?.style.removeProperty('--part');
  }, [list, passage, i]);
}
