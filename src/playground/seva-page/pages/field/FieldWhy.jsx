import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-text.css';
import { photoOf } from './photos.js';
import './field-why.css';

/** The text and its last sentence, which is set apart. */
const lastApart = (text) => {
  const at = text.lastIndexOf('. ', text.length - 2) + 1;
  return [text.slice(0, at), text.slice(at + 1)];
};

/** Why seva: a shawl laid round someone's shoulders, beside the words. */
export function FieldWhy({ heading, text }) {
  const [words, last] = lastApart(text);
  return (
    <Section id="why" column={false}>
      <div className="field-why">
        <div className="field-why__plate">
          <BloomPhoto className="field-why__photo" photo={{ ...photoOf('seva-winter-drive'), focus: '36% 28%' }} sizes="(min-width: 800px) 64vw, 113vw" inView />
        </div>
        <div>
          <SectionHead id="why" className="field-why__head" title={heading} />
          <div className="section-text">
            <p className="t-body">{words}</p>
            <p className="field-why__last t-highlight">{last}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
