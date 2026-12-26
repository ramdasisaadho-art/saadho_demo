import { useId } from 'react';
import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { cx } from '#lib/cx.js';
import './written-sign.css';

/* How a hand would write each mark: [its box, the brush's width, its strokes one after another] */
const HANDS = {
  whatsapp: ['-0.09 -0.09 32.18 32.18', 7, ['M4 29 4.6 22A13 13 0 1 1 10 27.5L2 30', 'M11 8.5C9 16 15 21.5 23.5 20']],
  facebook: ['-0.56 1.43 25.31 25.31', 6.5, ['M19 6C13 5.5 11.3 7 11.3 12V25', 'M5 13.9H19']],
  x: ['-4.76 -4.76 33.52 33.52', 8, ['M2.5-2 21.5 26', 'M23-1 0 25']],
  telegram: ['3.51 5.11 15.08 15.08', 6, ['M3.5 13.5 18 7 15.5 18 9 13.5 17 8']],
  email: ['0.6 0.5 22.8 22.8', 7, ['M4 6V17H20V7', 'M2 6 12 13 22 6']],
  youtube: ['0 0 24 24', 7, ['M2 8H22V16H1', 'M3 12H21']],
  linkedin: ['0 0 24 24', 4.6, ['M6 9V20.5', 'M4 5.8H8.5', 'M11.5 9V20.5', 'M11.5 13C12 9 18 8 18.1 13V20.5']],
  instagram: ['0 0 24 24', 3.4, ['M4 12V7Q4 3 8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V11', 'M12 8A4 4 0 1 1 11.9 8', 'M16 6.8H18.5']],
  link: ['0 0 20 20', 3.4, ['M8.4 11.8C9.6 13 11.6 13 12.9 11.8L15.7 9C16.9 7.7 16.9 5.7 15.6 4.5 14.4 3.3 12.4 3.3 11.2 4.5L10 5.7', 'M11.6 8.2C10.4 7 8.4 7 7.1 8.2L4.3 11C3.1 12.3 3.1 14.3 4.4 15.5 5.6 16.7 7.6 16.7 8.8 15.5L10 14.3']],
};

/**
 * The other family, tried and not chosen: nothing in a mark moves; it is written again with the brush, stroke by stroke,
 * over a trace of itself, on the same lamp (brand-sign.css) and by the same clock (brand-icon.css).
 */
export function WrittenSign({ name, ground = 'ring' }) {
  const id = `written${useId().replace(/\W/g, '')}`;
  const [box, width, strokes] = HANDS[name];
  const [x, y, w, h] = box.split(' ');
  return (
    <span className={cx('brand-sign written-sign', `brand-sign--${ground}`)}>
      <span className="brand-sign__drop" />
      <span className="written-sign__trace"><BrandIcon name={name} /></span>
      <svg className="written-sign__ink" viewBox={box} aria-hidden="true" style={{ '--of': strokes.length }}>
        <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
          {strokes.map((d, i) => (
            <path key={d} className="written-sign__stroke" d={d} pathLength="1" strokeWidth={width} style={{ '--i': i }} />
          ))}
        </mask>
        <g mask={`url(#${id})`}>
          <svg x={x} y={y} width={w} height={h} style={{ '--brand': `${w}px` }}><BrandIcon name={name} /></svg>
        </g>
      </svg>
    </span>
  );
}
