import { useLayoutEffect } from 'react';
import { seenRoom } from '#lib/seenRoom.js';

/** Keeps in --seen-top and --seen-height what of the window is seen over a phone's keyboard, so what stands at the foot of `ref` stays in sight while one writes. */
export function useSeenRoom(ref) {
  useLayoutEffect(() => {
    const view = window.visualViewport;
    const tell = () => {
      const { top, height } = seenRoom();
      ref.current.style.setProperty('--seen-top', `${top}px`);
      ref.current.style.setProperty('--seen-height', `${height}px`);
    };
    tell();
    view.addEventListener('resize', tell);
    view.addEventListener('scroll', tell);
    return () => {
      view.removeEventListener('resize', tell);
      view.removeEventListener('scroll', tell);
    };
  }, [ref]);
}
