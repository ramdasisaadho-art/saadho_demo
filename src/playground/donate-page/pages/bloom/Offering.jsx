import { cx } from '#lib/cx.js';
import { Flower } from './Flower.jsx';
import { FOUR, LEAF } from './pictures.js';
import './offering.css';

/**
 * The offering: marigolds on a leaf. It is decoration: nobody is told of it. Its parent says how wide it is and where it lies.
 * The four round it are those that stay as one scrolls, and turn out to be the four gifts (useGoesOver.js: data-from).
 */
export function Offering({ className }) {
  return (
    <div className={cx('bloom-offering', className)} aria-hidden="true">
      <img className="bloom-offering__leaf" src={LEAF.src} width={LEAF.width} height={LEAF.height} alt="" decoding="async" />
      <span className="bloom-offering__place bloom-offering__place--midst">
        <Flower hue="gold" />
      </span>
      {/* (over it, as they are once they leave) */}
      {FOUR.map(({ hue, turn }, i) => (
        <span key={i} className="bloom-offering__place" data-from={i}>
          <Flower hue={hue} turn={turn} />
        </span>
      ))}
    </div>
  );
}
