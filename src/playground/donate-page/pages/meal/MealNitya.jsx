import { arrives } from '#components/arrive/arrives.js';
import { Quote } from '#components/Quote.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section.css';
import { WarmButtons } from '../warm/WarmButtons.jsx';
import { WATER } from './photos.js';
import './meal-nitya.css';

/**
 * Nitya Dāna: between two parts full of photographs the bare paper, and the page's one painting, water that goes by the words: down the page on a phone, from
 * the right on a laptop. The words of the heading come after one another by their light. words: words.nitya
 */
export function MealNitya({ words, onGift }) {
  return (
    <section id="nitya" className="program-section meal-nitya" aria-labelledby={headingId('nitya')}>
      <picture className="meal-nitya__water" aria-hidden="true">
        <source media="(min-width: 861px)" srcSet={WATER.wide.src} width={WATER.wide.width} height={WATER.wide.height} />
        <img src={WATER.tall.src} width={WATER.tall.width} height={WATER.tall.height} alt="" loading="lazy" decoding="async" />
      </picture>
      <div className="container meal-nitya__in">
        <p className="meal-nitya__eyebrow t-label">{words.eyebrow}</p>
        <h2 className="meal-nitya__title t-display" id={headingId('nitya')} ref={arrives}>
          {words.heading.split(' ').flatMap((word, i) => [i > 0 && ' ', <span key={i} data-lights={i + 1}>{word}</span>])}
        </h2>
        <Quote className="meal-nitya__quote" quote={words.quote.text} name={words.quote.name} size="l" marks />
        <WarmButtons buttons={[words.button]} onGift={onGift} />
        <p className="meal-nitya__text t-body">{words.text}</p>
      </div>
    </section>
  );
}
