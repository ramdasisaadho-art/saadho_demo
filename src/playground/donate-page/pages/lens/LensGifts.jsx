import { BrushLine } from '#components/icons/BrushLine.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import './lens-hero.css';
import './lens-gifts.css';

/**
 * What giving does: the section's name on the side that is soft now, and on the paper four words in Hindi with their names. Nothing else, until one asks for
 * one of them: then its text comes under them, and the paper makes room for it.
 * dana: words.dana;  place: where its name stands (photos.js, `after`);  open: which is read, or null;  onOpen(i)
 */
export function LensGifts({ dana, place: [side, height, tone], open, onOpen }) {
  return (
    <section className="lens-gifts" aria-labelledby={headingId('lens-dana')}>
      <div className="lens-gifts__head" data-side={side} data-height={height} data-tone={tone} data-on-paper>
        <SectionHead id="lens-dana" className="lens-gifts__name-of" eyebrow={dana.eyebrow} title={dana.heading} />
      </div>
      <div className="lens-gifts__paper" data-on-paper>
        <div className="container lens-gifts__row">
          {dana.items.map(({ title, hindi }, i) => (
            <button key={title} type="button" className="lens-gifts__gift" aria-expanded={open === i} aria-controls={`lens-gift-${i}`} onClick={() => onOpen(open === i ? null : i)}>
              <span className="lens-gifts__hindi" lang="hi">{hindi}</span>
              <span className="lens-gifts__title t-statement-s">
                {title}
                <BrushLine />
              </span>
            </button>
          ))}
        </div>
        {dana.items.map(({ title, text }, i) => (
          <p key={title} id={`lens-gift-${i}`} className="lens-gifts__text t-lede" hidden={open !== i}>{text}</p>
        ))}
      </div>
    </section>
  );
}
