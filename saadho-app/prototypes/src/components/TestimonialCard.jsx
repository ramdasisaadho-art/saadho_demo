import './testimonial.css';

/** A seeker's words. Line breaks in `quote` become paragraphs. */
export function TestimonialCard({ quote, name, className = '', style }) {
  return (
    <figure className={`tcard ${className}`} style={style}>
      <blockquote>
        {quote.split('\n').map((p, i) => (
          <p key={i} className="t-statement t-statement--s">
            {p}
          </p>
        ))}
      </blockquote>
      <figcaption className="t-meta">{name}</figcaption>
    </figure>
  );
}
