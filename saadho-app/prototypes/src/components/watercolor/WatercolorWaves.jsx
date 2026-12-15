import { useId } from 'react';
import { cx } from '../../lib/cx.js';
import { WAVES } from './waves.js';
import './watercolor-waves.css';

/**
 * Watercolour waves, painted by the browser in SVG rather than shipped as a picture
 * (waves.js): washes of pigment on a warm sheet, each with what water does to paint as it
 * dries. Its edge wanders from the drawn curve (a slow noise displaces it); the pigment
 * gathers at that edge into a fine dark rim and thins towards the middle; it settles
 * unevenly, in clouds; and it granulates on the paper's tooth. The washes glaze one another
 * (multiply), as transparent paint does, and the page's grain lies over them all.
 *
 * Decorative. It fills its parent (which is positioned), cropped to cover it, in the painting
 * for the shape of the box: the wide one, or the tall one in a box held upright (a container
 * query, so it follows the box, not the screen). Only that one is painted. Nothing in it
 * moves, so the browser paints it once and keeps it; a parent fades it in.
 */
export function WatercolorWaves({ className }) {
  const id = `waves-${useId().replace(/[^\w-]/g, '')}`;
  return (
    <div className={cx('watercolor-waves', className)} aria-hidden="true">
      {Object.entries(WAVES).map(([shape, { width, height, washes }]) => (
        <svg
          key={shape}
          className={`watercolor-waves__painting watercolor-waves__painting--${shape}`}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio={FRAMING[shape]}
          focusable="false"
        >
          <defs>
            {washes.map((wash, i) => (
              <Water key={i} id={`${id}-${shape}-${i}`} wash={wash} seed={i} />
            ))}
          </defs>
          <rect className="watercolor-waves__sheet" width={width} height={height} />
          {washes.map((wash, i) => (
            <path
              key={i}
              className="watercolor-waves__wash"
              d={wash.d}
              fill={`url(#${id}-${shape}-${i}-pigment)`}
              filter={`url(#${id}-${shape}-${i}-water)`}
            />
          ))}
        </svg>
      ))}
    </div>
  );
}

// How each painting is cropped to cover its box: the wide one keeps its left, where the paint
// is; the tall one its foot, where the waves are
const FRAMING = { wide: 'xMinYMid slice', tall: 'xMidYMax slice' };

/**
 * One wash's pigment (a gradient across the sheet) and its water (the filter that makes the
 * flat shape paint). Each wash has its own seeds, so no two wander or settle alike.
 */
function Water({ id, wash, seed }) {
  const { reach, pigment, pool, hold, rim, wander, clouds } = wash;
  return (
    <>
      <linearGradient id={`${id}-pigment`} gradientUnits="userSpaceOnUse" x1={reach[0]} y1="0" x2={reach[1]} y2="0">
        {pigment.map(([at, name, strength], i) => (
          <stop key={i} offset={at} style={{ stopColor: `var(--pigment-${name})`, stopOpacity: strength }} />
        ))}
      </linearGradient>
      <filter id={`${id}-water`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        {/* The edge wanders, and is softened a touch where the paper drank it */}
        <feTurbulence type="fractalNoise" baseFrequency={wander[1]} numOctaves="3" seed={seed * 7 + 3} result="slope" />
        <feDisplacementMap in="SourceGraphic" in2="slope" scale={wander[0]} xChannelSelector="R" yChannelSelector="G" result="wet" />
        <feGaussianBlur in="wet" stdDeviation="0.6" result="shape" />
        {/* Darkest at its edge, thinning towards its middle: the shape less what a wide blur of
            it holds there, with `hold` of it left in the middle */}
        <feGaussianBlur in="shape" stdDeviation={pool} result="middle" />
        <feComposite in="shape" in2="middle" operator="arithmetic" k2="1" k3={hold - 1} result="pooled" />
        <feGaussianBlur in="pooled" stdDeviation="1.2" result="body" />
        {/* The fine dark rim along the edge: the shape less a slight blur of it */}
        <feGaussianBlur in="shape" stdDeviation="2.2" result="near" />
        <feComposite in="shape" in2="near" operator="arithmetic" k2={1.5 * rim} k3={-1.5 * rim} result="rim" />
        {/* Settling in clouds: the body, masked by a slow noise */}
        <feTurbulence type="fractalNoise" baseFrequency={clouds[0]} numOctaves="3" seed={seed * 13 + 5} result="cloudNoise" />
        <feColorMatrix in="cloudNoise" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${clouds[1]} 0 0 0 ${0.55 - clouds[1] / 2}`} result="clouds" />
        <feComposite in="body" in2="clouds" operator="in" result="settled" />
        <feMerge result="paint">
          <feMergeNode in="settled" />
          <feMergeNode in="rim" />
        </feMerge>
        {/* Granulating on the paper's tooth: a fine noise takes a little from it everywhere */}
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed={seed + 2} result="toothNoise" />
        <feColorMatrix in="toothNoise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.1 0 0 0 0.35" result="tooth" />
        <feComposite in="paint" in2="tooth" operator="in" />
      </filter>
    </>
  );
}
