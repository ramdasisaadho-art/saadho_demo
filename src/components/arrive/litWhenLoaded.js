import { comesUp } from '#lib/motion.js';
import { isStill, onItsWay } from './onItsWay.js';
import './arrive.css';

// Loaded sooner than this it was at hand (the browser's cache): its place and the picture are seen as one
const AT_HAND_MS = 60;

/**
 * A picture that comes up by its light once it is loaded, out of the calm colour its place has until then:
 *
 *   <span className="frame" style={{ '--tint': photo.tint }}>        .frame { background: var(--tint, var(--paper-3)); }
 *     <img ref={litWhenLoaded} … />
 *   </span>
 *
 * In React it is the picture's ref; elsewhere call it, litWhenLoaded(img). It gives back what ends it.
 *
 * Only script holds a picture back, so in the built page, without script and in print it is simply there. So is one that had begun
 * to show before script came, one that was at hand, and one that is loaded right after a leap. One that can't be loaded stays away,
 * and leaves its place the colour. The largest picture of the first screen goes without this: nothing may keep it waiting.
 */
export function litWhenLoaded(img) {
  // Its width is known as soon as the first of it has come, and from then on it may be in sight
  if (!img || img.naturalWidth) return undefined;
  const since = performance.now();
  let isHere = true;
  img.dataset.coming = '';
  const light = async () => {
    const wasAtHand = performance.now() - since < AT_HAND_MS;
    await img.decode().catch(() => {});
    if (!isHere) return;
    delete img.dataset.coming;
    // In a thing that waits below the screen it comes up with that (arrives.js)
    if (!wasAtHand && !isStill() && !img.closest('[data-below]')) onItsWay(comesUp(img));
  };
  img.addEventListener('load', light, { once: true });
  return () => {
    isHere = false;
    img.removeEventListener('load', light);
    delete img.dataset.coming;
  };
}
