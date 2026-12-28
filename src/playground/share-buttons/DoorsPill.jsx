import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { cx } from '#lib/cx.js';
import { Faces } from './Faces.jsx';
import '../tools/shared/brand-colours.css';
import './doors-pill.css';

/** Two pills, sign and word together in their middle. look: clay (rust, flat) | paper (white, rust signs) | green (white, WhatsApp's own) */
export const DoorsPill = ({ look, words, whatsapp, copying, onCopy }) => (
  <ul className={cx('doors-pill', `doors-pill--${look}`)}>
    <li>
      <a className="doors-pill__one doors-pill__one--first t-body-s t-strong" {...whatsapp}><BrandIcon name="whatsapp" /><span>{words.whatsapp}</span></a>
    </li>
    <li>
      <button type="button" className="doors-pill__one t-body-s t-strong" onClick={onCopy}><Faces words={words} isCopied={copying === 'copied'} /></button>
    </li>
  </ul>
);
