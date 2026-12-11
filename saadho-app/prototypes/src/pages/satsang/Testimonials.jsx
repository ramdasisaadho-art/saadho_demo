import { TestimonialCard } from '../../components/TestimonialCard.jsx';
import { testimonials } from './content.js';

export function Testimonials() {
  return (
    <section className="section voices" aria-labelledby="voices-title">
      <div className="container">
        <header className="voices__head reveal">
          <h2 id="voices-title" className="title">
            {testimonials.title}
          </h2>
        </header>
        <div className="voices__grid">
          {testimonials.items.map((t, i) => (
            <TestimonialCard
              key={t.name}
              {...t}
              className="reveal"
              style={{ '--delay': `${(i % 3) * 120}ms` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
