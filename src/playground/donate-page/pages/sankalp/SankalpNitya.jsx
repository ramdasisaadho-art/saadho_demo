import { Quote } from '#components/Quote.jsx';
import { GiftButtons } from './GiftButtons.jsx';
import { NITYA } from './photos.js';
import { SankalpPart } from './SankalpPart.jsx';
import { SankalpPhoto } from './SankalpPhoto.jsx';
import './sankalp-nitya.css';

/** Nitya Dāna: the offering of every month, with its sentence. words: `nitya`;  sentence: the monthly one (Sankalp.jsx) */
export const SankalpNitya = ({ words: { eyebrow, heading, quote, text, button }, sentence, onGive }) => (
  <SankalpPart id="nitya" className="sankalp-nitya" label={eyebrow} title={heading} beside={<SankalpPhoto photo={NITYA} className="sankalp-nitya__plate" />}>
    <Quote className="sankalp-nitya__quote" quote={quote.text} name={quote.name} size="m" marks />
    <p className="sankalp-nitya__text t-body">{text}</p>
    <div className="sankalp-nitya__sentence">{sentence}</div>
    <GiftButtons buttons={[button]} onGive={onGive} />
  </SankalpPart>
);
