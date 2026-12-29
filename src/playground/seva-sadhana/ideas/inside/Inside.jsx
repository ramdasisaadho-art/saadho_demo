import { useCallback, useRef } from 'react';
import { Photo } from '#components/Photo.jsx';
import { STACKED } from '#lib/breakpoints.js';
import { useFocusCount } from '#lib/hooks.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { photoOf } from '../../given/section.js';
import alone from './pictures/still-alone.webp?url';
import within from './pictures/still-inside.webp?url';
import './inside.css';

const GARDEN = photoOf('sadhana-still');
const SERVING = photoOf('sadhana-serving');

/** Where a paragraph is as its light comes, of the window's height: just come up under the photograph, or, beside it, a little under the middle (inside.css asks the same). */
const COMES_AT = { under: 0.8, beside: 0.72 };

/**
 * Someone sits with closed eyes, and stays in the window while the words go by. With the second paragraph the garden round them grows pale, with the
 * third the hands that serve are seen inside them, with the fourth the garden is there again. Three pictures of one size lie over each other (the photograph,
 * the one who sits without the garden, the serving in their hair and shawl: pictures/make.py), and only their light changes: which moment it is, is `data-at`.
 */
export default function Inside({ id, eyebrow, title, steps }) {
  const later = useRef([]);
  const at = useFocusCount(later, useCallback(() => window.innerHeight * (window.matchMedia(STACKED).matches ? COMES_AT.under : COMES_AT.beside), []));
  const [first, ...others] = steps;
  return (
    <section className="sadhana-inside" id={id} aria-labelledby={headingId(id)} data-at={at}>
      <div className="sadhana-inside__picture">
        <div className="sadhana-inside__frame">
          <Photo className="sadhana-inside__layer sadhana-inside__garden" photo={{ ...GARDEN, position: undefined }} />
          <span className="sadhana-inside__layer sadhana-inside__sun" />
          <img className="sadhana-inside__layer" src={alone} alt="" width={GARDEN.width} height={GARDEN.height} loading="lazy" decoding="async" />
          <img className="sadhana-inside__layer sadhana-inside__within" src={within} alt={SERVING.alt} width={GARDEN.width} height={GARDEN.height} loading="lazy" decoding="async" />
        </div>
      </div>
      <div className="sadhana-inside__words">
        <div>
          <p className="sadhana-inside__eyebrow t-label">{eyebrow}</p>
          <h2 className="t-title" id={headingId(id)}>{title}</h2>
          <p className="sadhana-inside__first t-statement-m">{first}</p>
        </div>
        {others.map((step, i) => (
          <p key={step} className="t-statement-m" ref={(el) => { later.current[i] = el; }}>{step}</p>
        ))}
      </div>
    </section>
  );
}
