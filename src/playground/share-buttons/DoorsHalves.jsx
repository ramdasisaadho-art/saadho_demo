import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { Faces } from './Faces.jsx';
import './doors-halves.css';

/** The two halves of one pill, a stroke of the brush between them. */
export const DoorsHalves = ({ words, whatsapp, copying, onCopy }) => (
  <ul className="doors-halves">
    <li>
      <a className="doors-halves__one t-body-s t-strong" {...whatsapp}><BrandIcon name="whatsapp" /><span>{words.whatsapp}</span></a>
    </li>
    <li>
      <button type="button" className="doors-halves__one t-body-s t-strong" onClick={onCopy}><Faces words={words} isCopied={copying === 'copied'} /></button>
    </li>
  </ul>
);
