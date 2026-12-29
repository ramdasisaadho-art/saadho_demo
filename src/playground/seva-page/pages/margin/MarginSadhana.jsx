import { BrushedWords } from '#components/brushed/BrushedWords.jsx';
import { MarginPart, MarginPhoto } from './MarginPart.jsx';
import { photoOf } from './photos.js';
import './margin-sadhana.css';

/** What stands in quotation marks are Gurudev's words: they lie on a stroke of the brush. */
const withHisWords = (text) => text.split(/("[^"]+")/).map((part, i) => (i % 2 ? <BrushedWords key={part} kind="full">{part}</BrushedWords> : part));

/** Seva is sadhana. words: `sadhana` */
export const MarginSadhana = ({ words: { eyebrow, heading, text } }) => (
  <MarginPart id="sadhana" eyebrow={eyebrow} heading={heading} beside={<MarginPhoto photo={photoOf('seva-moment-wa0056')} at="50% 84%" />}>
    <p className="seva-margin-sadhana__text">{withHisWords(text)}</p>
  </MarginPart>
);
