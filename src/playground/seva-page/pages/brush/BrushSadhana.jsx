import { useRef } from 'react';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { FRONTS, stroke } from './strokes.js';
import { usePainted } from './usePainted.js';
import './painted.css';
import './brush-sadhana.css';

const STROKES = { ...FRONTS, '--clay-wide': stroke('clay-wide'), '--clay-narrow': stroke('clay-narrow') };

/** Gurudev's words, which the text has in quotation marks, in a colour of their own. */
const withHisWords = (text) => text.split(/("[^"]+")/).map((part, i) => (i % 2 ? <span key={i} className="seva-brush-sadhana__his">{part}</span> : part));

/** Seva is sadhana: cream words on one great, calm stroke of clay, from edge to edge. Behind it the sand above and the paper below meet. */
export function BrushSadhana({ words: { eyebrow, heading, text } }) {
  const ref = useRef(null);
  const painted = usePainted(ref);
  return (
    <section id="sadhana" className="seva-brush-sadhana" aria-labelledby={headingId('sadhana')} data-nav="dark">
      <div ref={ref} className="seva-brush-sadhana__clay" style={STROKES} aria-hidden="true" {...painted}>
        <span className="seva-brush-stroke seva-brush-sadhana__stroke" />
      </div>
      <div className="container">
        <div className="seva-brush-sadhana__words">
          <SectionHead id="sadhana" eyebrow={eyebrow} title={heading} className="seva-brush-sadhana__head" />
          <p className="seva-brush-sadhana__text t-body">{withHisWords(text)}</p>
        </div>
      </div>
    </section>
  );
}
