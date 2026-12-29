import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-text.css';
import { photoOf } from './photos.js';
import './walk-why.css';

/** The last sentence apart: [all before it, it]. */
const lastApart = (text) => {
  const at = text.lastIndexOf('. ', text.length - 2) + 1;
  return [text.slice(0, at), text.slice(at + 1)];
};

/** Why seva: Gurudev at the window's left edge, and the words, whose last line, the river's, stands level with the picture's foot. */
export function WalkWhy({ heading, text }) {
  const [most, last] = lastApart(text);
  return (
    <Section id="why" column={false}>
      <div className="walk-why">
        <div className="walk-why__words">
          <SectionHead id="why" title={heading} className="walk-why__head" />
          <div className="section-text">
            <p className="t-body">{most}</p>
            <p className="walk-why__last t-title-s">{last}</p>
          </div>
        </div>
        <div className="walk-why__plate">
          <Photo photo={photoOf('gurudev-folded-hands', '42% 50%')} sizes="(min-width: 821px) 74vw, 145vw" />
        </div>
      </div>
    </Section>
  );
}
