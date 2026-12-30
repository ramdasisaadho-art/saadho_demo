import { Quote } from '#components/Quote.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import './focus-power.css';

/**
 * What the two of them say, on his side, once it is soft: first the section's name, and when that has gone, in the same place, Gurudev's sentence.
 * dana: words.dana
 */
export function FocusPower({ dana }) {
  return (
    <div className="focus-power">
      <div className="container focus-power__in">
        <div className="focus-power__goes">
          <div className="focus-power__name">
            <p className="focus-power__sanskrit t-hindi" lang="sa">{dana.sanskrit}</p>
            <SectionHead id="focus-dana" className="focus-power__head" eyebrow={dana.eyebrow} title={dana.heading} />
          </div>
        </div>
        <Quote className="focus-power__quote" size="l" marks quote={dana.quote.text} name={dana.quote.name} />
      </div>
    </div>
  );
}
