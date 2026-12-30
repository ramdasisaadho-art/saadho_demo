import { cx } from '#lib/cx.js';
import './stars.css';

/** Where each stands, in hundredths of the sky, and how large it is: round the words, never behind them. `wide`: only where there is room beside those. */
const SKY = [
  { x: 9, y: 9, size: 5 }, { x: 24, y: 17, size: 3 }, { x: 38, y: 7, size: 4 }, { x: 55, y: 14, size: 3 }, { x: 71, y: 6, size: 5 }, { x: 88, y: 15, size: 4 },
  { x: 95, y: 5, size: 3 }, { x: 47, y: 3, size: 3 }, { x: 4, y: 68, size: 3 }, { x: 95, y: 74, size: 4 }, { x: 14, y: 79, size: 5, wide: true }, { x: 83, y: 86, size: 3 },
  { x: 7, y: 30, size: 3, wide: true }, { x: 15, y: 44, size: 6, wide: true }, { x: 25, y: 34, size: 3, wide: true }, { x: 20, y: 61, size: 4, wide: true },
  { x: 30, y: 52, size: 3, wide: true }, { x: 72, y: 31, size: 3, wide: true }, { x: 81, y: 41, size: 5, wide: true }, { x: 91, y: 34, size: 3, wide: true },
  { x: 75, y: 57, size: 3, wide: true }, { x: 87, y: 62, size: 4, wide: true },
];
/** One touch of the brush, as the painting's own stars are */
const TOUCH = 'M5.2 .6Q7.4 .3 8.6 2.2Q9.9 4.1 9.2 6.2Q8.4 8.6 6 9.2Q3.6 9.8 1.9 8Q.2 6.1 .9 3.7Q1.7 1 5.2 .6Z';

/** The night sky over the valley: once it is lit (isOut), one star after another. */
export function Stars({ isOut }) {
  return (
    <div className={cx('day-stars', isOut && 'is-out')} aria-hidden="true">
      {SKY.map(({ x, y, size, wide }, i) => (
        <svg
          key={`${x} ${y}`}
          className={cx('day-stars__one', wide && 'day-stars__one--wide')}
          viewBox="0 0 10 10"
          style={{ left: `${x}%`, top: `${y}%`, width: size, rotate: `${i * 67}deg`, '--turn': (i * 7) % SKY.length }}
        >
          <path d={TOUCH} />
        </svg>
      ))}
    </div>
  );
}
