import { useLayoutEffect, useRef, useState } from 'react';
import { Ink } from '#components/ink/Ink.jsx';
import { Painted } from '#components/articles/ink/Painted.jsx';
import './quote-wash.css';

/** How broad the brush is, about, px, and how much of it goes over the pass before. */
const BRUSH = 104;
const OVER = 0.16;

const pass = (isBack) => (width, height) => ({
  line: (s) => [width * (isBack ? 1 - s : s), height * (0.5 + 0.035 * Math.sin(s * 3.4 + (isBack ? 2 : 0)))],
  length: width,
  breadth: (s) => height * (0.93 + 0.05 * Math.sin(s * 4 + 1)),
  dries: 0.66,
  hair: 3.4,
  nose: 0.3,
  ragged: 14,
});

/** The words on a pale wash: a broad brush goes there and back, as often as they need, and leaves some gold where it went twice. */
export function QuoteWash(props) {
  const room = useRef(null);
  const [passes, setPasses] = useState(0);
  useLayoutEffect(() => {
    const el = room.current;
    const measure = () => setPasses(Math.max(1, Math.round(el.offsetHeight / (BRUSH * (1 - OVER)))));
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const strokes = (
    <>
      <span className="quote-wash__room" ref={room} />
      {Array.from({ length: passes }, (_, i) => (
        <Ink key={`${i} of ${passes}`} className="quote-wash__pass" way={i % 2 ? 'left' : 'right'} draw={pass(i % 2 === 1)} seed={4 + i * 3} gold={i > 0 && (i % 2 ? [[0.74, 0.95], [0.02, 0.36]] : [[-0.95, -0.74], [0.66, 1]])} style={{ '--nth': i, '--of': passes }} />
      ))}
    </>
  );
  return <Painted {...props} className={`quote-wash ${props.className}`} strokes={strokes} />;
}
