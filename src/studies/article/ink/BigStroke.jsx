import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { token } from '#lib/motion.js';
import { bigStroke } from './bigBrush.js';
import { strokeAlong } from './brushWays.js';
import { colourOf, mixed } from './colour.js';
import { turnsOf } from './turns.js';
import './big-stroke.css';

/** No higher than this share of its length: more would be a painted patch and no stroke. The words then stand out over it and under it. */
const HIGHEST = 0.7;
/** The stroke (at: what bigStroke() gives) as a picture, worked out in small portions; null if it was no longer wanted. */
async function pictureOf(at, { width, height }, fine, signal) {
  const [across, down] = [Math.round(width * fine), Math.round(height * fine)];
  const picture = new ImageData(across, down);
  const white = mixed(colourOf(token('--surface')), [255, 255, 255], 0.6);
  const rim = mixed(white, colourOf(token('--ochre')), 0.3);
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

/**
 * One white stroke of a very large brush, under the words of a quotation (Painted.jsx). It is painted once, a screen before one comes to it,
 * and then only uncovered, from left to right. When its box changes, the old one stays until the new one is there.
 * brush    how the brush is held: what bigStroke() takes (bigBrush.js), but its size and seed; full there is a share of the words' width.
 *          With a way in it, it goes another way than from left to right (strokeAlong(), brushWays.js), and is as broad as its words need
 * Its box has the words' width and, as its padding at the end, what it goes on beyond them. With a way, its padding is the room on all sides.
 */
export function BigStroke({ brush, className }) {
  const ref = useRef(null);
  const [isPainted, setPainted] = useState(false);
  useEffect(() => {
    const box = ref.current;
    const canvas = box.firstChild;
    const nth = [...document.querySelectorAll('.quotation')].indexOf(box.closest('.quotation'));
    let [isNear, was, painting] = [false, '', new AbortController()];
    const paint = async () => {
      const [width, room] = [box.offsetWidth, box.offsetHeight];
      const height = brush.way ? room : Math.min(room, Math.round(width * HIGHEST));
      const { paddingTop, paddingRight, paddingBottom, paddingLeft } = getComputedStyle(box);
      const words = { left: parseFloat(paddingLeft), top: parseFloat(paddingTop), right: width - parseFloat(paddingRight), bottom: room - parseFloat(paddingBottom) };
      const now = [width, height, ...Object.values(words)].join(' ');
      if (!isNear || !height || was === now) return;
      was = now;
      painting.abort();
      painting = new AbortController();
      const how = { ...brush, width, height, seed: 3 + nth * 7 };
      const at = brush.way ? strokeAlong({ ...how, words }) : bigStroke({ ...how, full: words.right * brush.full });
      const picture = await pictureOf(at, how, Math.min(2, Math.max(1.5, devicePixelRatio)), painting.signal);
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
  }, [brush]);
  return (
    <span ref={ref} className={cx('big-stroke', brush.way && 'big-stroke--way', isPainted && 'is-painted', className)} aria-hidden="true">
      <canvas className="big-stroke__paint" />
    </span>
  );
}
