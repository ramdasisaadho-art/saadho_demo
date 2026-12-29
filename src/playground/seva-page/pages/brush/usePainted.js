import { useEffect, useState } from 'react';
import { useArrival } from '#lib/hooks.js';

/** The pictures a mask is made of, once they are there. */
const masksOf = (el) =>
  [...getComputedStyle(el).maskImage.matchAll(/url\("(.+?)"\)/g)].map(([, src]) => {
    const image = new Image();
    // As CSS asks for a mask, so that it is fetched once
    image.crossOrigin = 'anonymous';
    image.src = src;
    return image.decode();
  });

/**
 * When something is painted on (painted.css): once one has come to it, and all it is made of is there, so that no stroke is laid without its
 * photograph. What fails to come keeps nothing waiting.
 * ref: what holds the strokes (`.seva-brush-stroke`)
 * Returns what to write on it: { 'data-painted', 'data-arrived' }
 */
export function usePainted(ref) {
  const { arrived, mark } = useArrival(ref, 0.2);
  const [isHere, setHere] = useState(false);
  useEffect(() => {
    let isWanted = true;
    const strokes = [...ref.current.querySelectorAll('.seva-brush-stroke')];
    const photos = strokes.filter((el) => el.decode).map((el) => el.decode());
    Promise.allSettled([...photos, ...strokes.flatMap(masksOf)]).then(() => isWanted && setHere(true));
    return () => {
      isWanted = false;
    };
  }, [ref]);
  return { 'data-painted': (arrived && isHere) || undefined, 'data-arrived': mark };
}
