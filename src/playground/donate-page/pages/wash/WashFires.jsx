import { useRef } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { Photo } from '#components/Photo.jsx';
import { CarouselControls } from '#sections/parts/CarouselControls.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { useDeck } from '#sections/parts/useDeck.js';
import { moments } from './pictures.js';
import '#sections/parts/deck.css';
import './wash-fires.css';

/** The five fires stand together on a wide screen. On a phone the row is read a photograph at a time. */
export function WashFires({ fires }) {
  const row = useRef(null);
  const items = useRef([]);
  const { controls } = useDeck(row, items, fires.five.length);
  return (
    <Section id="wash-fires" className="wash-fires" column={false}>
      <SectionHead id="wash-fires" title={fires.heading} intro={fires.text} align="center" />
      <ul className="deck no-bar wash-fires__row" ref={row} tabIndex={controls ? 0 : undefined} aria-labelledby="wash-fires-title">
        {fires.five.map(({ name, emblem }, index) => (
          <li className="wash-fires__item" key={emblem} ref={(el) => { items.current[index] = el; }}>
            <figure className="wash-fires__moment" ref={arrives}>
              <Photo className="wash-fires__picture" photo={moments[emblem]} sizes="(max-width: 860px) 65vw, 24vw" />
              <figcaption className="wash-fires__name t-highlight">
                <Emblem className="wash-fires__mark" name={emblem} /> {name}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {controls && <CarouselControls {...controls} labels={fires.five.map(({ name }) => name)} />}
    </Section>
  );
}
