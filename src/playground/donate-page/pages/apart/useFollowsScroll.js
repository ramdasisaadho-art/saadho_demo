import { useEffect } from 'react';

/**
 * Where the browser has no scroll timelines: how far one has scrolled through `track`, 0 to 1, as --apart-at, by which its animations are held
 * (apart-opening.css). In a window lower than what stays in it, it begins when all of that has been seen. Everywhere else CSS does it alone, and nothing runs here.
 */
export function useFollowsScroll(track) {
  useEffect(() => {
    if (CSS.supports('animation-timeline: view()')) return undefined;
    const follow = () => {
      const { top, height } = track.current.getBoundingClientRect();
      const hidden = Math.max(0, track.current.firstElementChild.offsetHeight - window.innerHeight);
      track.current.style.setProperty('--apart-at', Math.min(1, Math.max(0, (-top - hidden) / (height - window.innerHeight - hidden))));
    };
    follow();
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
    };
  }, [track]);
}
