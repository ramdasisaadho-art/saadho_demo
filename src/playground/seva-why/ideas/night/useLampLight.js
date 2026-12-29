import { useEffect, useState } from 'react';

/** How long each has been in the window when the light comes, in ms. Whoever scrolls on comes to the people first; whoever stays with the words has it soon too. */
const STAYS = { people: 0, last: 900, two: 2000 };

/**
 * When the lamp is lit: 'waits', 'comes' (once, by itself), 'is' (lit already as one comes to it: after a leap past it, or from below).
 *
 * seen: { people, last, two }, refs: the people's faces, the last sentence, the paragraph. Each counts once all of it is in the window, clear of
 * its foot. (Keep it the same object.)
 *
 * What has gone by over the window counts as seen, however fast one went.
 */
export function useLampLight(seen) {
  const [light, setLight] = useState('waits');
  useEffect(() => {
    if (light !== 'waits') return undefined;
    const stays = new Map();
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          clearTimeout(stays.get(target));
          if (!isIntersecting) continue;
          const name = Object.keys(STAYS).find((key) => seen[key].current === target);
          if (name === 'people') setLight(boundingClientRect.top < 0 ? 'is' : 'comes');
          else stays.set(target, setTimeout(setLight, STAYS[name], 'comes'));
        }
      },
      { rootMargin: '1000000px 0px -14% 0px', threshold: 1 },
    );
    for (const key of Object.keys(STAYS)) watch.observe(seen[key].current);
    return () => {
      stays.forEach(clearTimeout);
      watch.disconnect();
    };
  }, [light, seen]);
  return light;
}
