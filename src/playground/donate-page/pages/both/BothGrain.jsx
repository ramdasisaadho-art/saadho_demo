import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { GRAIN } from './photos.js';
import '#sections/parts/section.css';
import './both-grain.css';

/**
 * A little extra grain: a row of people eating together, and two sentences of the document's extra lines about Annadanam. (Its first and last sentence are
 * the first screen's already.)
 */
export function BothGrain({ text }) {
  const said = text.match(/[^.]+\./g).slice(1, -1).join('').trim();
  return (
    <section className="program-section both-grain">
      <div className="container both-grain__in">
        <div className="both-grain__photo" ref={arrives}><Photo photo={GRAIN} sizes="(min-width: 861px) 45vw, 100vw" /></div>
        <p className="both-grain__said t-statement-l" ref={arrives}>{said}</p>
      </div>
    </section>
  );
}
