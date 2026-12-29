import { arrives } from '#components/arrive/arrives.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { BesidePart } from './BesidePart.jsx';
import { PHOTOS } from './photo.js';
import './beside-why.css';

/** The text, and its last sentence, which is set apart: it ends at the last full stop but one. */
const apart = (text) => {
  const at = text.lastIndexOf('. ') + 1;
  return [text.slice(0, at), text.slice(at + 1)];
};

/** Why seva. words: `why` */
export function BesideWhy({ words: { heading, text } }) {
  const [first, last] = apart(text);
  return (
    <BesidePart id="why" name="why" photo={PHOTOS.why}>
      <div ref={arrives}>
        <h2 className="t-title" id={headingId('why')}>{heading}</h2>
        <p className="seva-beside-why__text t-body">{first}</p>
        <p className="seva-beside-why__river t-title-s">{last}</p>
      </div>
    </BesidePart>
  );
}
