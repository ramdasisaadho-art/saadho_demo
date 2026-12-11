import { everyone } from './content.js';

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
        <ul className="everyone__list">
          {everyone.people.map((p, i) => (
            <li key={p.icon} className="t-statement t-statement--s reveal" style={{ '--delay': `${i * 90}ms` }}>
              {p.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
