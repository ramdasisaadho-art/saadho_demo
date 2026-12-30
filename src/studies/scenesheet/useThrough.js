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
 * Lets one see through what is written in the mist. The lines are on the pane once as text; the same lines in the mist are laid upon them (--lines-x, -y, -w), and
 * each is painted with the scene behind it, at the very place where it lies (--x, --y: from its own corner to the scene's). The mist is told where they stand
 * (--x1, --y1, --w1, --h1 …, in the scene), so that it clears there, and the section where the last one ends (--foot), so that it stays in the window with all
 * of them in sight. Measured again whenever the pane or a line changes its size.
 */
export function useThrough(pane) {
  useLayoutEffect(() => {
    const whole = pane.current;
    const [scene] = whole.children;
    const [text, copy] = whole.querySelectorAll('.scene-misted__lines');
    const letters = (lines) => [...lines.querySelectorAll('.scene-misted__letters')];
    const write = (el, values) => Object.entries(values).forEach(([name, value]) => el.style.setProperty(`--${name}`, `${value}px`));
    const measure = () => {
      const top = scene.offsetTop;
      const lines = placeIn(whole, text);
      const places = letters(text).map((line) => placeIn(whole, line));
      write(copy, { 'lines-x': lines.x, 'lines-y': lines.y - top, 'lines-w': lines.width });
      letters(copy).forEach((line, i) => write(line, { x: -places[i].x, y: top - places[i].y }));
      letters(text).forEach((line, i) => write(line.parentElement, { long: places[i].width }));
      places.forEach(({ x, y, width, height }, i) => write(whole, { [`x${i + 1}`]: x + width / 2, [`y${i + 1}`]: y + height / 2 - top, [`w${i + 1}`]: width, [`h${i + 1}`]: height }));
      write(whole.parentElement, { foot: places.at(-1).y + places.at(-1).height });
      whole.dataset.found = '';
    };
    const sizes = new ResizeObserver(measure);
    [whole, ...letters(text)].forEach((el) => sizes.observe(el));
    return () => sizes.disconnect();
  }, [pane]);
}
