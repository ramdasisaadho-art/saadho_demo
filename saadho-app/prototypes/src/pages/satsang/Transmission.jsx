import { Ripples } from '../../components/Ripples.jsx';
import { PHOTOS } from '../../assets.js';
import { transmission as t } from './content.js';

export function Transmission() {

  return (
    <section className="section tx" aria-labelledby="tx-title" data-nav="dark">
      <div className="container">
        <h2 id="tx-title" className="title tx__title reveal">
          {t.title}
        </h2>

        <figure className="tx__quote reveal">
          <blockquote>
            <p className="t-statement t-statement--l">“{t.quote}”</p>
          </blockquote>
          <figcaption className="t-label">
            <img className="tx__face" src={PHOTOS.gurudevFace.src} alt="" width="40" height="40" />
            {t.by}
          </figcaption>
        </figure>

        <ol className="tx__steps">
          {t.steps.map((s, i) => (
            <li key={s.n} className="tx__step reveal" style={{ '--delay': `${i * 160}ms` }}>
              <Ripples depth={i + 1} className="tx__ripples" />
              <span className="t-label tx__n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
