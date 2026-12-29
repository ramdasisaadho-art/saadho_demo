import { useEffect, useRef, useState } from 'react';
import { colourOf, mixed } from '#components/ink/colour.js';
import { turnsOf } from '#components/ink/turns.js';
import { cx } from '#lib/cx.js';
import { token } from '#lib/motion.js';
import { strokeOn } from './brushWays.js';
import './big-stroke.css';
/** The stroke (at: what bigStroke() gives, bigBrush.js) as a picture, worked out in small portions; null if it was no longer wanted. */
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

/** Which of the page's quotations something stands in, from 0. */
export const nthOf = (el) => [...document.querySelectorAll('.quotation')].indexOf(el.closest('.quotation'));

/**
 * One white stroke of a very large brush, under the words of a quotation (Painted.jsx). It is painted once, a screen before one comes to it,
 * and then only uncovered, the way the brush went. When its box changes, the old one stays until the new one is there.
 * brush    how the brush is held, and which way it goes: what strokeOn() takes (brushWays.js), but its size. seed is left out unless its strokes are to
 *          be others than those of the same brush elsewhere on the page
 * Its padding is the room round the words on all sides: where the brush is set down, and where it runs dry.
 */
export function BigStroke({ brush, className }) {
  const ref = useRef(null);
  const [isPainted, setPainted] = useState(false);
  useEffect(() => {
    const box = ref.current;
    const canvas = box.firstChild;
    const nth = nthOf(box);
    let [isNear, was, painting] = [false, '', new AbortController()];
    const paint = async () => {
      const [width, room] = [box.offsetWidth, box.offsetHeight];
      const { paddingTop, paddingRight, paddingBottom, paddingLeft } = getComputedStyle(box);
      const words = { left: parseFloat(paddingLeft), top: parseFloat(paddingTop), right: width - parseFloat(paddingRight), bottom: room - parseFloat(paddingBottom) };
      const now = [width, room, ...Object.values(words)].join(' ');
      if (!isNear || !room || was === now) return;
      was = now;
      painting.abort();
      painting = new AbortController();
      const [height, at] = strokeOn({ ...brush, width, height: room, words, seed: (brush.seed ?? 3) + nth * 7 });
      const picture = await pictureOf(at, { width, height }, Math.min(2, Math.max(1.5, devicePixelRatio)), painting.signal);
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
    <span ref={ref} className={cx('big-stroke', isPainted && 'is-painted', className)} aria-hidden="true">
      <canvas className="big-stroke__paint" />
    </span>
  );
}
