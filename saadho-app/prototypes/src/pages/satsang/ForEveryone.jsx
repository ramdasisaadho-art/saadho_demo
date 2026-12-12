import { BloomPhoto } from '../../components/BloomPhoto.jsx';
import { everyone } from './content.js';
import './everyone.css';

/**
 * "Satsang is for everyone": seekers in a field, printed across the sand from edge to
 * edge, then the people Satsang is for, side by side like captions beneath it.
 */
export function ForEveryone() {
  return (
    <section className="section everyone" aria-labelledby="everyone-title">
      <div className="container">
        <header className="everyone__head reveal">
          <h2 id="everyone-title" className="title">
            {everyone.title}
          </h2>
          <p className="t-body">{everyone.text}</p>
        </header>
      </div>

      {everyone.photo && <BloomPhoto photo={everyone.photo} inView className="everyone__photo" />}

      <div className="container">
        <ul className="everyone__list">
          {everyone.people.map((p, i) => (
            <li key={p} className="t-statement t-statement--s reveal" style={{ '--delay': `${i * 90}ms` }}>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
