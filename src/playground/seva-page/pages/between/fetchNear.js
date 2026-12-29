import { NEAR } from '#lib/near.js';

/**
 * Has the photographs in an element fetched as one comes near it: also those that aren't seen yet, because what they stand in hasn't opened (a browser
 * leaves a lazy one alone until it is seen). So they are there at the press. Returns what ends it, for an effect.
 */
export function fetchNear(el) {
  const watch = new IntersectionObserver(([{ isIntersecting }]) => {
    if (!isIntersecting) return;
    watch.disconnect();
    for (const photo of el.querySelectorAll('img[loading="lazy"]')) photo.loading = 'eager';
  }, NEAR);
  watch.observe(el);
  return () => watch.disconnect();
}
