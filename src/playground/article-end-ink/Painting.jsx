import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { token } from '#lib/motion.js';
import { colourOf, mixed } from '#components/articles/ink/colour.js';
import { turnsOf } from '#components/articles/ink/turns.js';

/** The picture, worked out in small portions; null if it was no longer wanted. */
async function pictureOf({ pigment, at }, width, height, fine, signal) {
  const [across, down] = [Math.round(width * fine), Math.round(height * fine)];
  const picture = new ImageData(across, down);
  const [thin, full] = pigment.map((name) => colourOf(token(name)));
  const goesOn = turnsOf(signal);
  for (let row = 0; row < down; row++) {
    if (!(await goesOn())) return null;
    for (let column = 0; column < across; column++) {
      const [much, deep = much] = at((column + 0.5) / fine, (row + 0.5) / fine);
      if (much < 0.01) continue;
      const to = (row * across + column) * 4;
      picture.data.set(mixed(thin, full, deep), to);
      picture.data[to + 3] = much * 255;
    }
  }
  return picture;
}

/**
 * One painted thing as large as its box, grain by grain. It is painted once, a screen before one comes to it, and then only uncovered: how,
 * says the CSS of whoever uses it, from `is-painted` on.
 * painting  { fine, pigment, draw }: how many points to a px at least; two colours of the theme by name, thin and full; and
 *           draw(width, height), which gives (x, y) => [how much ink lies there, how deep its colour is], each 0 to 1
 */
export function Painting({ painting, className }) {
  const ref = useRef(null);
  const [isPainted, setPainted] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    let [isNear, was, painter] = [false, '', new AbortController()];
    const paint = async () => {
      const [width, height] = [canvas.offsetWidth, canvas.offsetHeight];
      if (!isNear || !width || was === `${width} ${height}`) return;
      was = `${width} ${height}`;
      painter.abort();
      painter = new AbortController();
      const { fine = 1.5, pigment, draw } = painting;
      const picture = await pictureOf({ pigment, at: draw(width, height) }, width, height, Math.max(fine, Math.min(2, devicePixelRatio)), painter.signal);
      if (!picture) return;
      canvas.width = picture.width;
      canvas.height = picture.height;
      canvas.getContext('2d').putImageData(picture, 0, 0);
      setPainted(true);
    };
    const size = new ResizeObserver(paint);
    const near = new IntersectionObserver((seen) => {
      isNear = seen.at(-1).isIntersecting;
      paint();
    }, { rootMargin: '100% 0px' });
    size.observe(canvas);
    near.observe(canvas);
    return () => {
      size.disconnect();
      near.disconnect();
      painter.abort();
    };
  }, [painting]);
  return <canvas ref={ref} className={cx(className, isPainted && 'is-painted')} aria-hidden="true" />;
}
