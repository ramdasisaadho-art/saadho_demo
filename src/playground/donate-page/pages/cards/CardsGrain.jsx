import { CardsFrame } from './CardsFrame.jsx';
import { GRAIN } from './photos.js';
import './cards-grain.css';

/** The first and the last sentence of the text on Annadanam are its card's: what stands here is what lies between them. */
const between = (text) => text.split(/(?<=[.])\s+/).slice(1, -1).join(' ');

/** The extra grain: the people at their meal, and what a meal is. text: words.extra.annadanam */
export function CardsGrain({ text }) {
  return (
    <section className="dana-cards-grain">
      <div className="container dana-cards-grain__in">
        <CardsFrame photo={GRAIN} sizes="(min-width: 1024px) 45vw, 100vw" className="dana-cards-grain__photo" />
        <p className="dana-cards-grain__text t-statement-m">{between(text)}</p>
      </div>
    </section>
  );
}
