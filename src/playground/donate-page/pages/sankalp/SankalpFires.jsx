import { arrives } from '#components/arrive/arrives.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { FIRES } from './photos.js';
import { SankalpPhoto } from './SankalpPhoto.jsx';
import './sankalp-fires.css';

/** The five fires: the page's own sentence, large, each fire's emblem before its word, and seekers' moments under it. words: `fires` */
export function SankalpFires({ words: { heading, text, five } }) {
  // (whole words: "Guru", and not the beginning of "Gurudev"). The comma stays with the word
  const parts = text.split(new RegExp(`\\b((?:${five.map(({ word }) => word).join('|')})\\b[,.]?)`));
  return (
    <Section id="fires" column={false} className="sankalp-fires">
      <SectionHead id="fires" title={heading} titleSize="small" className="sankalp-fires__head" />
      <p className="sankalp-fires__text t-statement-l">
        {parts.map((part, i) =>
          i % 2 ? (
            <span key={i} className="sankalp-fires__fire">
              <Emblem name={five.find(({ word }) => part.startsWith(word)).emblem} className="sankalp-fires__emblem" />
              {part}
            </span>
          ) : part,
        )}
      </p>
      <ul className="sankalp-fires__moments">
        {FIRES.map((photo) => (
          <li key={photo.src} ref={arrives}>
            <SankalpPhoto photo={photo} className="sankalp-fires__photo" />
          </li>
        ))}
      </ul>
    </Section>
  );
}
