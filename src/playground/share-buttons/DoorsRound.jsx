import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { Faces } from './Faces.jsx';
import './doors-round.css';

/** Round signs as the other places have, only larger. */
export const DoorsRound = ({ words, whatsapp, copying, onCopy }) => (
  <ul className="doors-round">
    <li>
      <a className="doors-round__one t-body-s" {...whatsapp}><span className="doors-round__disc"><BrandIcon name="whatsapp" /></span><span>{words.whatsapp}</span></a>
    </li>
    <li>
      <button type="button" className="doors-round__one doors-round__one--copy t-body-s" onClick={onCopy}><Faces words={words} isCopied={copying === 'copied'} /></button>
    </li>
  </ul>
);
