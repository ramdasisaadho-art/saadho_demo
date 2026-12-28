import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { print } from '#components/icons/brushDrawings.js';
import './share-stamp.css';

/** The footer's clay under the original brand artwork, at the panel's own size. */
export function ShareStamp({ name }) {
  return (
    <span className="share-stamp">
      <svg className="share-stamp__paint" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <path fill="url(#icon-clay-print)" d={print.path} />
        <path fill="var(--pigment-ash)" opacity=".86" d={print.light} />
      </svg>
      <BrandIcon name={name} className="share-stamp__sign" />
    </span>
  );
}
