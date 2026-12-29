import { Fragment } from 'react';
import { Quote } from '#components/Quote.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { CardsFrame } from './CardsFrame.jsx';
import { STREAMS } from './photos.js';
import './cards-streams.css';

/**
 * Where an offering flows: two groups of photographs, one large and the others small, each with its words.
 * words: words.streams;  quote: said between the two
 */
export function CardsStreams({ words, quote }) {
  return (
    <Section id="streams" column={false} className="dana-cards-streams">
      <SectionHead id="streams" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} className="dana-cards-streams__head" />
      {words.groups.map(({ title, items }, k) => (
        <Fragment key={title}>
          {k === 1 && <Quote quote={quote.text} name={quote.name} size="l" marks className="dana-cards-streams__quote" />}
          <section className="dana-cards-streams__group">
            <h3 className="dana-cards-streams__name t-statement-m">{title}</h3>
            <ul className="dana-cards-streams__items" data-count={items.length}>
              {items.map((item, i) => (
                <CardsFrame as="li" key={item.title} photo={STREAMS[k][i]} sizes={i ? '(min-width: 1024px) 25vw, 45vw' : '(min-width: 1024px) 60vw, 100vw'} className="dana-cards-streams__item">
                  <div>
                    <h4 className="dana-cards-streams__title t-heading">{item.title}</h4>
                    <p className="dana-cards-streams__text t-body">{item.text}</p>
                  </div>
                </CardsFrame>
              ))}
            </ul>
          </section>
        </Fragment>
      ))}
    </Section>
  );
}
