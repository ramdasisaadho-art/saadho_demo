import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { Faces } from './Faces.jsx';
import './doors-row.css';

/** No pill: a large sign and its word in the serif, on a line of the brush. */
export const DoorsRow = ({ words, whatsapp, copying, onCopy }) => (
  <ul className="doors-row">
    <li>
      <a className="doors-row__one t-heading" {...whatsapp}><BrandIcon name="whatsapp" /><span>{words.whatsapp}</span></a>
    </li>
    <li>
      <button type="button" className="doors-row__one t-heading" onClick={onCopy}><Faces words={words} isCopied={copying === 'copied'} /></button>
    </li>
  </ul>
);
