import { useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { useInView } from '#lib/hooks.js';
import { withAccent } from '#lib/withAccent.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { photoOf } from './photos.js';
import './field-dark.css';
import './field-sadhana.css';

/** Seva is sadhana: Gurudev in the garden, which dissolves into a warm dark; on that the words, a lamp's light behind them. */
export function FieldSadhana({ eyebrow, heading, text }) {
  const words = useRef(null);
  const isLit = useInView(words);
  return (
    <Section id="sadhana" surface="night" column={false} className="field-sadhana field-dark">
      <Photo className="field-sadhana__garden" photo={photoOf('seva-garden')} sizes="(min-width: 1000px) 80vw, 150vw" style={{ objectPosition: undefined }} />
      <div className="field-sadhana__words" ref={words}>
        <Lamplight lit={isLit} />
        <SectionHead id="sadhana" className="field-sadhana__head" eyebrow={eyebrow} title={heading} />
        {/* His words are found by their quotation marks */}
        <p className="field-sadhana__text t-body">{withAccent(text, text.match(/"[^"]+"/)?.[0], 'field-sadhana__said')}</p>
      </div>
    </Section>
  );
}
