import { Photo } from '#components/Photo.jsx';
import { withAccent } from '#lib/withAccent.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { photoOf } from './photos.js';
import './walk-sadhana.css';

/** Seva is sadhana: the words, and at the window's right edge Gurudev bent down to a man on the steps of a ghat. */
export function WalkSadhana({ eyebrow, heading, text }) {
  return (
    <Section id="sadhana" column={false}>
      <div className="walk-sadhana">
        <div className="walk-sadhana__plate">
          <Photo photo={photoOf('seva-ghat-close')} sizes="(min-width: 821px) min(43vw, 720px), 80vw" />
        </div>
        <div className="walk-sadhana__words">
          <SectionHead id="sadhana" className="walk-sadhana__head" eyebrow={eyebrow} title={heading} />
          {/* His words are found by their quotation marks */}
          <p className="walk-sadhana__text t-body">{withAccent(text, text.match(/"[^"]+"/)?.[0], 'walk-sadhana__said')}</p>
        </div>
      </div>
    </Section>
  );
}
