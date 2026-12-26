import { useLayoutEffect } from 'react';

/**
 * Where each bead of a row stands, for a design with one light under all of them. It writes, in px from the row's left end:
 *   --x              on each bead's place: where it begins
 *   --lit-l, --lit-r on the row: from where to where the lit one goes (left as they were, once none is)
 * row: a ref to it (BeadRow);  lit: which is lit, as a word
 */
export function useWhere(row, lit) {
  useLayoutEffect(() => {
    const beads = row.current.querySelector('ul');
    const measure = () => {
      const all = [...beads.querySelectorAll('.bead-row__one')];
      all.forEach((one) => one.style.setProperty('--x', `${one.offsetLeft}px`));
      const one = all.find((place) => place.dataset.lit !== undefined);
      if (!one) return;
      // The last is on its way to be as wide as what it carries
      const wide = parseFloat(one.querySelector('.bead--last')?.style.getPropertyValue('--all')) || one.offsetWidth;
      row.current.style.setProperty('--lit-l', `${one.offsetLeft}px`);
      row.current.style.setProperty('--lit-r', `${one.offsetLeft + wide}px`);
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
  }, [row, lit]);
}
