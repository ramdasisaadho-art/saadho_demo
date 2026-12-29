import { GiftButtons } from './GiftButtons.jsx';
import { SankalpPart } from './SankalpPart.jsx';
import './sankalp-prayer.css';

/** The prayer: the sentence once more, now with its last words. words: `prayer`;  sentence: it (Sankalp.jsx) */
export const SankalpPrayer = ({ words: { heading, text, button }, sentence, onGive, buttonRef }) => (
  <SankalpPart id="prayer" className="sankalp-prayer" title={heading}>
    <p className="sankalp-prayer__text t-lede">{text}</p>
    <div className="sankalp-prayer__sentence">{sentence}</div>
    <GiftButtons buttons={[button]} onGive={onGive} buttonRef={buttonRef} />
  </SankalpPart>
);
