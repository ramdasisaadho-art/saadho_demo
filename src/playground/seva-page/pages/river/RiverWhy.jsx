import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { pictureNamed } from './pictures.js';
import './river-why.css';

/** The text without its last sentence, and that sentence, which is set apart. */
function lastSentence(text) {
  const at = text.lastIndexOf('. ') + 1;
  return [text.slice(0, at), text.slice(at + 1)];
}

/** Why seva: the words, and beside them two who serve. words: `why` */
export function RiverWhy({ words: { heading, text } }) {
  const [before, last] = lastSentence(text);
  return (
    <Section id="why" column={false} className="seva-river-why">
      <div className="seva-river-why__sides">
        <div>
          <SectionHead id="why" title={heading} className="seva-river-why__head" />
          <p className="seva-river-why__text t-body">{before}</p>
          <p className="seva-river-why__last t-statement-m">{last}</p>
        </div>
        <div className="seva-river-why__plate">
          <BloomPhoto className="seva-river-why__photo" photo={pictureNamed('seva-cloth')} inView />
        </div>
      </div>
    </Section>
  );
}
