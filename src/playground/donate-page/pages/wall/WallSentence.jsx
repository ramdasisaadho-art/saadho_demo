import { Quote } from '#components/Quote.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './wall-sentence.css';

/** What giving is, and his own sentence, on the wall beside him. */
export function WallSentence({ dana }) {
  return (
    <div className="wall-sentence">
      <p className="wall-sentence__sanskrit t-hindi" lang="sa" ref={arrives}>{dana.sanskrit}</p>
      <div ref={arrives}>
        <SectionHead className="wall-sentence__head" id="wall-dana" eyebrow={dana.eyebrow} title={dana.heading} />
      </div>
      <div ref={arrives}>
        <Quote quote={dana.quote.text} name={dana.quote.name} size="m" marks />
      </div>
    </div>
  );
}
