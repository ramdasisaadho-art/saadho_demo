import { useEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { token } from '#lib/motion.js';
import { brushed } from './brushed.js';
import { colourOf, mixed } from '#components/articles/ink/colour.js';
import { turnsOf } from '#components/articles/ink/turns.js';
import './shaped-stroke.css';

/** The stroke as a picture, worked out in small portions; null if it was no longer wanted. */
async function pictureOf(shape, place, seed, fine, signal) {
  const [across, down] = [Math.round(place.width * fine), Math.round(place.height * fine)];
  const picture = new ImageData(across, down);
  const white = mixed(colourOf(token('--surface')), [255, 255, 255], 0.6);
  const rim = mixed(white, colourOf(token('--ochre')), 0.3);
  const at = brushed({ ...shape(place), seed, box: [0, 0, place.width] });
  const goesOn = turnsOf(signal);
  for (let j = 0; j < down; j++) {
    if (!(await goesOn())) return null;
    for (let i = 0; i < across; i++) {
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
 * One white stroke of a broad brush in a shape of its own, solid under all the words of a quotation (Painted.jsx). Painted once, a screen
 * before one comes to it, and then uncovered the way the brush went. When its box changes, the old one stays until the new one is there.
 * shape    how the hand goes round the words (shapes.js)
 * Its box is the picture's, and its padding what the stroke goes beyond the words on each side.
 */
export function ShapedStroke({ shape, className }) {
  const ref = useRef(null);
  const [isPainted, setPainted] = useState(false);
  useEffect(() => {
    const box = ref.current;
    const canvas = box.firstChild;
    const nth = [...document.querySelectorAll('.quotation')].indexOf(box.closest('.quotation'));
    let [isNear, was, painting] = [false, '', new AbortController()];
    const paint = async () => {
      const [width, height] = [box.offsetWidth, box.offsetHeight];
      const { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(box);
      const place = { left: parseFloat(paddingLeft), right: width - parseFloat(paddingRight), top: parseFloat(paddingTop), bottom: height - parseFloat(paddingBottom), width, height };
      const is = Object.values(place).join();
      if (!isNear || !height || was === is) return;
      was = is;
      painting.abort();
      painting = new AbortController();
      const picture = await pictureOf(shape, place, 5 + nth * 7, Math.min(2, Math.max(1.5, devicePixelRatio)), painting.signal);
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
    size.observe(box, { box: 'border-box' });
    near.observe(box);
    return () => {
      size.disconnect();
      near.disconnect();
      painting.abort();
    };
  }, [shape]);
  return (
    <span ref={ref} className={cx('shaped-stroke', isPainted && 'is-painted', className)} aria-hidden="true">
      <canvas className="shaped-stroke__paint" />
    </span>
  );
}
