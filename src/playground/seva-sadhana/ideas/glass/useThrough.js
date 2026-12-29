import { useLayoutEffect } from 'react';

/** Where an element lies in the pane, whatever its size is shown at. */
function placeIn(pane, el) {
  let [x, y] = [0, 0];
  for (let at = el; at && at !== pane; at = at.offsetParent) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y, width: el.offsetWidth, height: el.offsetHeight };
}

/**
 * Lets one see through what is written on the pane: everything in it marked data-through is painted with the scene behind it, at the very place where it lies
 * (--x, --y: from its own corner to the scene's). And tells the mist where each line stands (--x1, --y1, --w1, --h1 …, in the scene), so that it clears there.
 * Measured again whenever the pane or a line changes its size.
 */
export function useThrough(pane) {
  useLayoutEffect(() => {
    const whole = pane.current;
    const scene = whole.querySelector('.glass__scene');
    const lines = [...whole.querySelectorAll('.glass__line')];
    const measure = () => {
      const behind = placeIn(whole, scene);
      for (const el of whole.querySelectorAll('[data-through]')) {
        const { x, y } = placeIn(whole, el);
        el.style.setProperty('--x', `${behind.x - x}px`);
        el.style.setProperty('--y', `${behind.y - y}px`);
      }
      whole.style.setProperty('--scene-w', `${behind.width}px`);
      whole.style.setProperty('--scene-x', `${-behind.x}px`);
      lines.forEach((line, i) => {
        const { x, y, width, height } = placeIn(whole, line.firstElementChild);
        const set = (name, value) => whole.style.setProperty(`--${name}${i + 1}`, `${value}px`);
        set('x', x + width / 2 - behind.x);
        set('y', y + height / 2 - behind.y);
        set('w', width);
        set('h', height);
        line.style.setProperty('--long', `${width}px`);
      });
      whole.dataset.found = '';
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(whole);
    lines.forEach((line) => sizes.observe(line.firstElementChild));
    return () => sizes.disconnect();
  }, [pane]);
}
