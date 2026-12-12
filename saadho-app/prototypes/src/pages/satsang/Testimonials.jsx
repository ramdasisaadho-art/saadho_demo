import { Quote } from '../../components/Quote.jsx';
import { testimonials } from './content.js';
import './voices.css';

/**
 * "What people have felt, in Satsang": one voice set large (the one marked `featured`,
 * else the first), the others in quiet columns on hairlines. On phones they slide
 * sideways, one beside the next.
 */
export function Testimonials() {
  const { items } = testimonials;
  const featured = items.find((t) => t.featured) ?? items[0];
  const others = items.filter((t) => t !== featured);
  return (
    <section className="section voices" aria-labelledby="voices-title">
      <div className="container">
        <h2 id="voices-title" className="title voices__title reveal">
          {testimonials.title}
        </h2>

        {featured && <Quote {...featured} size="l" className="voices__featured reveal" />}

        {others.length > 0 && (
          <div className="voices__grid">
            {others.map((t, i) => (
              <Quote key={t.name} {...t} className="reveal" style={{ '--delay': `${(i % 3) * 120}ms` }} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
