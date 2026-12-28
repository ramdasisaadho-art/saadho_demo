import { useRef } from 'react';
import { island } from '#lib/island.jsx';
import { cx } from '#lib/cx.js';
import { arrives } from '#components/arrive/arrives.js';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import { useDeck } from '#sections/parts/useDeck.js';
import '#sections/parts/deck.css';
import '#sections/parts/quiet-card.css';
import './voices-carousel.css';

/** So many cards, at most, come one after another: no more are in sight, and one leafed to is there. */
const IN_SIGHT = 2;

/**
 * What seekers who have walked the sadhana say of it, as a carousel on the sand: each voice a
 * card, an opening quotation mark over its words in the body's paragraph face and under them the speaker's name in small clay
 * capitals after a dot, laid in a row (useDeck) that the reader leafs through with a finger, a
 * trackpad or the arrow keys once it has focus; the row snaps to each. One card at a phone's
 * width, two from a tablet's. Under the row a dot for each voice between two arrows (for a
 * mouse): those in view drawn out, and touching one brings that voice to the start of the row.
 * As one scrolls down to it the row rises a little, and its cards come up by their light from the left (arrives).
 * A quote in Devanagari is set in its own face (`lang`).
 */
export function VoicesCarousel({ id, eyebrow, title, titleEm, items }) {
  const row = useRef(null);
  const cards = useRef([]);
  const { controls } = useDeck(row, cards, items.length);
  return (
    <Section id={id} surface="sand" column={false} className="voices-carousel">
      <SectionHead id={id} eyebrow={eyebrow} title={title} titleEm={titleEm} align="center" wide />
      {/* The row is what moves, not each card: it cuts what leaves it */}
      <div ref={arrives}>
        <ol ref={row} className="deck no-bar voices-carousel__row" data-rises tabIndex={0} aria-labelledby={headingId(id)}>
          {items.map((v, i) => (
            <li key={i} ref={(el) => (cards.current[i] = el)} className="voices-carousel__card quiet-card" data-lights={Math.min(i, IN_SIGHT)}>
              <figure>
                <QuoteIcon className="voices-carousel__icon" />
                <blockquote className={cx('voices-carousel__quote t-body', v.lang === 'hi' && 't-hindi')} lang={v.lang}>
                  {v.text}
                </blockquote>
                <figcaption className="voices-carousel__name t-label">{v.name}</figcaption>
              </figure>
            </li>
          ))}
        </ol>
      </div>
      {controls && <CarouselControls labels={items.map((v) => v.name)} {...controls} />}
    </Section>
  );
}

export default island(VoicesCarousel);
