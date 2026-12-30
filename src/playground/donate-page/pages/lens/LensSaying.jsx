import { arrives } from '#components/arrive/arrives.js';
import { Quote } from '#components/Quote.jsx';
import { SectionIntro } from '#sections/parts/SectionHead.jsx';
import './lens-saying.css';

/** What the tradition and Gurudev say of it, alone on the paper, in a moment of its own. dana: words.dana */
export const LensSaying = ({ dana }) => (
  <div className="lens-saying container">
    <p ref={arrives} className="lens-saying__sanskrit t-statement-m t-hindi" lang="sa">{dana.sanskrit}</p>
    <div ref={arrives}>
      <SectionIntro className="lens-saying__line" intro={dana.intro} />
    </div>
    <div ref={arrives}>
      <Quote size="l" align="center" marks quote={dana.quote.text} name={dana.quote.name} />
    </div>
  </div>
);
