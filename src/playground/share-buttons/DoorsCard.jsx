import { BrandIcon } from '#components/icons/BrandIcon.jsx';
import { Faces } from './Faces.jsx';
import './doors-card.css';

/** Two small cards, the sign on its round ground and the word right beside it: as the owner's other site has it. */
export const DoorsCard = ({ words, whatsapp, copying, onCopy }) => (
  <ul className="doors-card">
    <li>
      <a className="doors-card__one t-body-s t-strong" {...whatsapp}><span className="doors-card__disc"><BrandIcon name="whatsapp" /></span><span>{words.whatsapp}</span></a>
    </li>
    <li>
      <button type="button" className="doors-card__one t-body-s t-strong" onClick={onCopy}><Faces words={words} isCopied={copying === 'copied'} /></button>
    </li>
  </ul>
);
