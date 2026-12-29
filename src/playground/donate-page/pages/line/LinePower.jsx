import { useState } from 'react';
import { Quote } from '#components/Quote.jsx';
import { cx } from '#lib/cx.js';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import { LineFrame } from './LineFrame.jsx';
import { POWER } from './photos.js';
import '#sections/parts/section.css';
import './line-power.css';

/**
 * The inner power of Dāna: Gurudev with folded hands, out of the page's left edge, and the quotation; then what giving does to the one who gives, as four
 * photographs that rise like steps. A press on one, or being near it, dims it, and its words stand on it.
 */
export function LinePower({ words }) {
  const [open, setOpen] = useState(null);
  return (
    <section id="power" className="program-section line-power" aria-labelledby={headingId('power')}>
      <div className="line-power__lead">
        <LineFrame className="line-power__hands" photo={POWER.hands} drifts />
        <div className="line-power__words">
          <p className="line-power__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
          <SectionHead id="power" className="line-power__head" eyebrow={words.eyebrow} title={words.heading} />
          <Quote className="line-power__quote" quote={words.quote.text} name={words.quote.name} size="m" marks />
        </div>
      </div>
      <div className="container">
        <div className="line-power__gifts">
          <p className="line-power__intro t-lede">{words.intro}</p>
          <ul className="line-power__steps">
            {words.items.map(({ title, hindi, text }, i) => (
              <li key={title} className={cx('line-gift', open === i && 'is-open')}>
                <LineFrame className="line-gift__photo" photo={POWER.gifts[i]} late={i}>
                  <p className="line-gift__text t-body-s">{text}</p>
                  <button type="button" className="line-gift__button" aria-label={title} aria-pressed={open === i} onClick={() => setOpen(open === i ? null : i)} />
                </LineFrame>
                <div className="line-gift__name">
                  <p className="line-gift__hindi t-hindi" lang="hi">{hindi}</p>
                  <h3 className="t-heading">{title}</h3>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
