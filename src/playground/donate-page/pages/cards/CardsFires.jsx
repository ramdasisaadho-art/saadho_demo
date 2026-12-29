import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { CardsFrame } from './CardsFrame.jsx';
import { FIRES } from './photos.js';
import './cards-fires.css';

/** The one that stands large: the sangha itself. */
const LARGE = 'Sangha';

/** The five fires, a group of photographs with their names. words: words.fires */
export function CardsFires({ words }) {
  const all = [...words.five].sort((a, b) => (b.name === LARGE) - (a.name === LARGE));
  return (
    <Section id="fires" column={false}>
      <SectionHead id="fires" title={words.heading} intro={words.text} className="dana-cards-fires__head" />
      <ul className="dana-cards-fires">
        {all.map(({ name }) => (
          <CardsFrame as="li" key={name} photo={FIRES[name]} sizes={name === LARGE ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, 45vw'} className={`dana-cards-fires__one dana-cards-fires__one--${name.toLowerCase()}`}>
            <p className="dana-cards-fires__name t-statement-s">{name}</p>
          </CardsFrame>
        ))}
      </ul>
    </Section>
  );
}
