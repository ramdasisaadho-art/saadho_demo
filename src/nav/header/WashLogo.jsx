import { useId } from 'react';
import { LOGO_PATH, LOGO_VIEWBOX, MARK_PATH } from '#components/icons/logoPaths.js';
import './wash-logo.css';

// The logo's own outlines, in four: the letters, and above the two a's the drop and the two waves under it, which move
const letters = LOGO_PATH.replace(MARK_PATH, '');
const [drop, upper, lower] = MARK_PATH.split(/(?=M )/);

const [x, y, width, height] = LOGO_VIEWBOX.split(' ').map(Number);
const FIELD = { x, y, width, height };
// Where the ripple begins, at the drop, and how far it goes. The gold is the circle's rim, so its plain middle
// (up to .76, below) is what has to reach the last o: at rest nothing but the ink is seen
const RIPPLE = { cx: 178, cy: 34, r: 326 };

// The two inks, each with what it turns to on its way to the gold
const INKS = {
  clay: ['var(--clay-600)', 'var(--clay-500)'],
  cream: ['var(--on-dark)', 'var(--pigment-ash)'],
};

/**
 * The header's logo: clay on light, cream on dark, and between the two a ripple. The drop above the a's stirs, its waves
 * follow, and the new ink spreads from there through the letters behind a rim of gold. At rest it is <Logo /> exactly.
 *
 * All of it is CSS (wash-logo.css). Whoever holds it says what it lies on: --logo-on-dark, 1 or 0, and --tone-delay,
 * if the change is to wait.
 *
 * The colours are painted as whole areas, one over the other, and the letters are cut out of them. They are a group of
 * their own (wash-logo__paint) within what is cut: Safari would else cut each area by itself, their soft edges would add
 * up, and the logo would stand there bolder than it is, with a warm rim.
 */
export function WashLogo() {
  const id = useId();
  return (
    <svg className="wash-logo" viewBox={LOGO_VIEWBOX} role="img" aria-label="Saadho">
      <defs>
        <path id={`${id}letters`} d={letters} clipRule="evenodd" />
        <clipPath id={`${id}shape`}>
          <use href={`#${id}letters`} />
          <path className="wash-logo__mark" d={drop} />
          <path className="wash-logo__mark wash-logo__mark--upper" d={upper} />
          <path className="wash-logo__mark wash-logo__mark--lower" d={lower} />
        </clipPath>
        {Object.entries(INKS).map(([ink, [plain, warm]]) => (
          <radialGradient key={ink} id={id + ink}>
            <stop offset=".76" stopColor={plain} />
            <stop offset=".81" stopColor={warm} />
            <stop offset=".91" stopColor="var(--pigment-gold)" />
            <stop offset="1" stopColor="var(--pigment-gold)" stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <g clipPath={`url(#${id}shape)`}>
        <g className="wash-logo__paint">
          <rect className="wash-logo__ground" {...FIELD} />
          {Object.keys(INKS).map((ink) => (
            <circle key={ink} className={`wash-logo__ink wash-logo__ink--${ink}`} {...RIPPLE} fill={`url(#${id}${ink})`} />
          ))}
          <use className="wash-logo__edge" href={`#${id}letters`} />
        </g>
      </g>
    </svg>
  );
}
