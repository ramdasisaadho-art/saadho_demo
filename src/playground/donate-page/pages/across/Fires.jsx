import { arrives } from '#components/arrive/arrives.js';
import { Emblem } from '#components/icons/Emblem.jsx';
import { headingId, SectionHead } from '#sections/parts/SectionHead.jsx';
import './fires.css';

/** The five fires: the page's rest, without a photograph and without a great word. */
export function Fires({ fires }) {
  return (
    <section className="across-fires" aria-labelledby={headingId('fires')}>
      <div className="container">
        <SectionHead id="fires" align="center" title={fires.heading} intro={fires.text} />
        <ul className="across-fires__five" ref={arrives}>
          {fires.five.map(({ name, emblem }, i) => (
            <li key={name} style={{ '--delay': `${i * 260}ms` }}>
              <Emblem name={emblem} />
              <span className="t-heading">{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
