import { cx } from '#lib/cx.js';
import { BrandIcon } from './BrandIcon.jsx';
import { withIconDesign } from './iconDesign.jsx';
import './brand-sign.css';

/**
 * A brand's mark on its round ground, a small lamp: near, its light comes up and the brush goes round it once;
 * pressed, it sinks; let go, a drop's ring goes out. It stands in a link or button with data-greets.
 * name:   BrandIcon's
 * ground: ring, a thin line on the bare paper (the footer) | disc, gold (the share menu). Lit, both look alike
 */
export const BrandSign = withIconDesign(({ name, ground = 'ring', className }) => (
  <span className={cx('brand-sign', `brand-sign--${ground}`, className)}>
    <span className="brand-sign__drop" />
    <BrandIcon name={name} />
  </span>
), ({ ground = 'ring', name }) => ground === 'ring' ? `social-${name}` : null);
