import { arrives } from '#components/arrive/arrives.js';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { BesidePart } from './BesidePart.jsx';
import { PHOTOS } from './photo.js';
import './beside-sadhana.css';

/** Gurudev's words, which the text has in quotation marks, in a voice of their own. */
const withHisWords = (text) => text.split(/("[^"]+")/).map((part, i) => (i % 2 ? <em key={i} className="seva-beside-sadhana__his">{part}</em> : part));

/** Seva is sadhana, not a task. words: `sadhana` */
export const BesideSadhana = ({ words: { eyebrow, heading, text } }) => (
  <BesidePart id="sadhana" name="sadhana" photo={PHOTOS.sadhana}>
    <div ref={arrives}>
      <SectionHead id="sadhana" eyebrow={eyebrow} title={heading} className="seva-beside-sadhana__head" />
      <p className="seva-beside-sadhana__text t-body">{withHisWords(text)}</p>
    </div>
  </BesidePart>
);
