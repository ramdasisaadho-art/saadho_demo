import { useLayoutEffect } from 'react';
import { ms, prefersReducedMotion } from '#lib/motion.js';

const WAY = 'var(--dur-bloom) var(--ease-unfold)';

/**
 * The film on its sheet: its corners are the sheet's (--corner), however much smaller it is drawn, and it may have a second
 * place there. useEvening moves the film's box to the first; this takes the film within its box from there to the second and
 * back, so the one never disturbs the other, and either turns round halfway. The second lies within the first (the box is
 * clipped). The player is neither moved in the page's elements nor laid out again.
 * sheet, place, other, box: refs, `other` for a design with two;  isOther: it stands in the second;  isOpen: the sheet is
 */
export function useFilmPlaces({ sheet, place, other, box, isOther = false, isOpen }) {
  useLayoutEffect(() => {
    const film = box.current.querySelector('.film');
    if (!film) return;
    if (!isOpen) {
      Object.assign(film.style, { translate: '', scale: '', borderRadius: '' });
      return;
    }
    const put = () => {
      const first = place.current.getBoundingClientRect();
      const drawn = first.width / box.current.offsetWidth;
      const to = isOther ? other.current.getBoundingClientRect() : first;
      const by = to.width / first.width;
      // From edge to edge it has none
      const isFree = to.width < sheet.current.clientWidth - 1;
      const corner = (isFree && parseFloat(getComputedStyle(sheet.current).getPropertyValue('--corner'))) || 0;
      Object.assign(film.style, {
        translate: `${(to.left - first.left) / drawn}px ${(to.top - first.top) / drawn}px`,
        scale: String(by),
        borderRadius: `${corner / drawn / by}px`,
      });
    };
    const isStill = prefersReducedMotion();
    Object.assign(film.style, { transformOrigin: '0 0', transition: isStill ? '' : ['translate', 'scale', 'border-radius'].map((one) => `${one} ${WAY}`).join(', ') });
    put();
    // It doesn't travel: its light comes up in the other place
    if (isStill && other) film.animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: 'ease' });
    const seen = new ResizeObserver(put);
    seen.observe(place.current);
    if (other) seen.observe(other.current);
    return () => seen.disconnect();
  }, [sheet, place, other, box, isOther, isOpen]);
}
