import { useEffect } from 'react';

/** Where there is no pointer to come near with, the card in the middle of the screen is the one that is near (data-near). */
export function useMiddle(card) {
  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return undefined;
    const watch = new IntersectionObserver(([{ isIntersecting }]) => card.current?.toggleAttribute('data-near', isIntersecting), { rootMargin: '-50% 0px -49.9% 0px' });
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [card]);
}
