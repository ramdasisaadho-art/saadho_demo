import { Photo } from '#components/Photo.jsx';
import { photo } from './photos.js';
import './gold-meal.css';

const HANDS = photo('seva-meal-hands', '50% 50%');

/**
 * The little extra grain: the two sentences of the document's extra lines that stand nowhere else (the first and the last are the slide's), beside
 * the hands of those who eat.
 */
export function GoldMeal({ text }) {
  const [, grain, spirit] = text.split(/(?<=\.) /);
  return (
    <section className="dana-gold-meal container">
      <div className="dana-gold-meal__photo">
        <Photo photo={HANDS} />
      </div>
      <p className="dana-gold-meal__text t-statement-m">
        {grain} {spirit}
      </p>
    </section>
  );
}
