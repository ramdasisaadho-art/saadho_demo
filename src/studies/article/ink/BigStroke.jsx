import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { token } from '#lib/motion.js';
import { bigStroke } from './bigBrush.js';
import { colourOf, mixed } from './colour.js';
import { turnsOf } from './turns.js';
import './big-stroke.css';

/** No higher than this share of its length: more would be a painted patch and no stroke. The words then stand out over it and under it. */
const HIGHEST = 0.7;
/** One that is solid is there for the words to stand on: it may be higher. */
const HIGHEST_SOLID = 0.86;

/** The stroke as a picture, worked out in small portions; null if it was no longer wanted. */
async function pictureOf(how, fine, signal) {
  const [across, down] = [Math.round(how.width * fine), Math.round(how.height * fine)];
  const picture = new ImageData(across, down);
  const white = mixed(colourOf(token('--surface')), [255, 255, 255], 0.6);
  const rim = mixed(white, colourOf(token('--ochre')), 0.3);
  const painted = bigStroke(how);
  // (worked out as if every stroke went to the right)
  const at = how.way === 'left' ? (x, y) => painted(how.width - x, y) : painted;
  const goesOn = turnsOf(signal);
  // (column by column: a column has much in common)
  for (let i = 0; i < across; i++) {
    if (!(await goesOn())) return null;
    for (let j = 0; j < down; j++) {
      const [much, dried] = at((i + 0.5) / fine, (j + 0.5) / fine);
      if (much === 0) continue;
      const to = (j * across + i) * 4;
      for (let c = 0; c < 3; c++) picture.data[to + c] = white[c] + (rim[c] - white[c]) * dried;
      picture.data[to + 3] = much * 255;
    }
  }
  return picture;
}

/** Which of the page's quotations something stands in, from 0. */
export const nthOf = (el) => [...document.querySelectorAll('.quotation')].indexOf(el.closest('.quotation'));

/**
 * One white stroke of a very large brush, under the words of a quotation (Painted.jsx). It is painted once, a screen before one comes to it,
 * and then only uncovered, the way the brush went. When its box changes, the old one stays until the new one is there.
 * way      where the brush goes: 'right', or 'left', and then its box's padding is at its left
 * brush    how the brush is held: what bigStroke() takes (bigBrush.js), but its size; full there is a share of the words' width, and seed is left out unless
 *          its strokes are to be others than those of the same brush elsewhere on the page
 * Its box has the words' width and, as its padding at the end, what it goes on beyond them.
 */
export function BigStroke({ brush, way = 'right', className }) {
  const ref = useRef(null);
  const [isPainted, setPainted] = useState(false);
  useEffect(() => {
    const box = ref.current;
    const canvas = box.firstChild;
    const nth = nthOf(box);
    let [isNear, was, painting] = [false, '', new AbortController()];
    const paint = async () => {
      const [width, room] = [box.offsetWidth, box.offsetHeight];
      const height = Math.min(room, Math.round(width * (brush.solid ? HIGHEST_SOLID : HIGHEST)));
      const words = width - parseFloat(getComputedStyle(box).getPropertyValue(way === 'left' ? 'padding-left' : 'padding-right'));
      if (!isNear || !height || was === `${width} ${height} ${words}`) return;
      was = `${width} ${height} ${words}`;
      painting.abort();
      painting = new AbortController();
      const picture = await pictureOf({ ...brush, way, width, height, full: words * brush.full, seed: (brush.seed ?? 3) + nth * 7 }, Math.min(2, Math.max(1.5, devicePixelRatio)), painting.signal);
      if (!picture) return;
      canvas.width = picture.width;
      canvas.height = picture.height;
      canvas.style.height = `${height}px`;
      canvas.getContext('2d').putImageData(picture, 0, 0);
      setPainted(true);
    };
    const size = new ResizeObserver(paint);
    const near = new IntersectionObserver((seen) => {
      isNear = seen.at(-1).isIntersecting;
      paint();
    }, { rootMargin: '100% 0px' });
    size.observe(box);
    near.observe(box);
    return () => {
      size.disconnect();
      near.disconnect();
      painting.abort();
    };
  }, [brush, way]);
  return (
    <span ref={ref} className={cx('big-stroke', isPainted && 'is-painted', className)} data-way={way} aria-hidden="true">
      <canvas className="big-stroke__paint" />
    </span>
  );
}
