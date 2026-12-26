import { useLayoutEffect } from 'react';

/**
 * Where each bead of a row stands, for a design with one light under all of them. It writes, in px from the row's left end:
 *   --x              on each bead's place: where it begins
 *   --lit-l, --lit-r on the row: from where to where the lit one goes (left as they were, once none is)
 *   --hang           on the row: how far the last one stands out over its end
 * row: a ref to what slides;  lit: which is lit, as a word;  isAsked: whether any of it is wanted
 */
export function useWhere(row, lit, isAsked) {
  useLayoutEffect(() => {
    if (!isAsked) return undefined;
    const beads = row.current.firstElementChild;
    const measure = () => {
      const all = [...beads.querySelectorAll(':scope > [data-place]')];
      all.forEach((one) => one.style.setProperty('--x', `${one.offsetLeft}px`));
      const last = all.at(-1);
      const wide = (one) => Math.max(one.offsetWidth, parseFloat(one.querySelector('[data-wide]')?.style.getPropertyValue('--all')) || 0);
      const say = (name, px) => row.current.style.setProperty(name, `${px}px`);
      const one = all.find((place) => place.dataset.lit !== undefined);
      if (one) {
        say('--lit-l', one.offsetLeft);
        say('--lit-r', one.offsetLeft + (one.querySelector('[data-wide]') ? wide(one) : one.offsetWidth));
      }
      say('--hang', one === last ? Math.max(0, wide(last) - last.offsetWidth) : 0);
    };
    measure();
    // In the next frame: what is written may change what is watched
    let next = 0;
    const watch = new ResizeObserver(() => {
      cancelAnimationFrame(next);
      next = requestAnimationFrame(measure);
    });
    watch.observe(beads);
    return () => {
      cancelAnimationFrame(next);
      watch.disconnect();
    };
  }, [row, lit, isAsked]);
}
