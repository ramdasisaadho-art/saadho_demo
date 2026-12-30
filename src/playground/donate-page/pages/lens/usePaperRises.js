import { useEffect, useLayoutEffect, useRef } from 'react';
import { ms, token } from '#lib/motion.js';

/**
 * The paper at the stage's foot is as high as what stands on it. When that changes, all of it glides to its new height; what lies on the photograph stays.
 * now: what its height depends on. Returns a ref for the paper; what lies on it says `data-on-paper`
 */
export function usePaperRises(now) {
  const paper = useRef(null);
  const height = useRef(0);
  useEffect(() => {
    const seen = new ResizeObserver(() => void (height.current = paper.current?.offsetHeight ?? 0));
    seen.observe(paper.current);
    return () => seen.disconnect();
  }, []);
  useLayoutEffect(() => {
    const by = (paper.current.offsetHeight - height.current) * token('--motion');
    if (!height.current || Math.abs(by) < 1) return;
    height.current = paper.current.offsetHeight;
    const glide = { duration: ms('--dur-unfold'), easing: token('--ease-unfold') };
    for (const el of paper.current.querySelectorAll('[data-on-paper]')) {
      if (getComputedStyle(el).position !== 'absolute') el.animate({ translate: [`0 ${by}px`, '0 0'] }, glide);
    }
  }, [now]);
  return paper;
}
