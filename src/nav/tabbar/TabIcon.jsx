import { memo, useEffect } from 'react';
import cross from '#assets/icons/tabbar/menu-logo-waves-close.svg?url';
import goldCross from '#assets/icons/tabbar/gold/menu-logo-waves-close.svg?url';
import { loadTabBrushes } from './tabBrushes.js';
import './tab-icon.css';

// The drawing, its placement on the 340 × 266 artboard, and the strokes in
// gradient order. Keep their pivots in the original artist's coordinates.
const brushes = {
  home: ['home', 'translate(-2 -2) scale(.76 .79)', ['roof', 'seed', 'ground']],
  satsang: ['sun', 'translate(-1 2) scale(.76 .77)', ['ray', 'ray-near', 'ray-far', 'horizon', 'ray-near', 'ray-far', 'sun', 'wave', 'ripple']],
  sadhana: ['lotus', 'translate(-69 -51) scale(1.04)', ['bud', 'petal-left', 'petal-right', 'bowl', 'heart']],
  namo: ['palms', 'translate(-5 2) scale(.78)', ['palm-left', 'palm-right', 'wrist']],
  menu: ['menu-logo-waves', undefined, ['upper', 'lower']],
};

/** Each stroke moves as one, even while its paints change with the glass.
 * The coin keeps its apricot on every ground. */
export const TabIcon = memo(function TabIcon({ ref, name, coin }) {
  useEffect(() => void loadTabBrushes(), []);
  const [file, transform, strokes] = brushes[name];
  const menu = name === 'menu';
  const paint = (tone, i) => `#${tone}-${file}-${i}`;
  return (
    <span ref={ref} className="tab-icon" data-icon={name} aria-hidden="true">
      <svg viewBox="0 0 340 266" focusable="false">
        <g transform={transform} className={menu ? 'tab-icon__waves' : undefined}>
          {strokes.map((stroke, i) => (
            <g key={i} data-stroke={stroke}>
              {coin ? (
                <use href={paint('apricot', i)} />
              ) : (
                <>
                  <use className="tab-icon__umber" href={paint('umber', i)} />
                  <use className="tab-icon__gold" href={paint('gold', i)} />
                  {!menu && <use className="tab-icon__tint" href={paint('ink', i)} />}
                </>
              )}
            </g>
          ))}
        </g>
        {menu && (
          <g className="tab-icon__cross">
            <image className="tab-icon__umber" href={cross} width="340" height="266" />
            <image className="tab-icon__gold" href={goldCross} width="340" height="266" />
          </g>
        )}
      </svg>
    </span>
  );
});
