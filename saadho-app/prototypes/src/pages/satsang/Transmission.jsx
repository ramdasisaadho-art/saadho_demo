import { Photo } from '../../components/Photo.jsx';
import { Quote } from '../../components/Quote.jsx';
import { Emblem } from '../../components/icons/Emblem.jsx';
import { transmission as t } from './content.js';
import './transmission.css';

/**
 * "Satsang is an energy transmission": the dark, lamp-lit section. Gurudev's words beside
 * him at the microphone, the photo dissolving into the dark; then the three steps, each
 * with its emblem painted on as it arrives (listening, receiving, transformation).
 */
export function Transmission() {
  return (
    <section className="section tx" aria-labelledby="tx-title" data-nav="dark">
      <div className="container">
        <div className="tx__lead">
          {t.photo && (
            <div className="tx__media reveal">
              <Photo photo={t.photo} className="tx__photo" />
            </div>
          )}
          <div className="tx__words">
            <h2 id="tx-title" className="title reveal">
              {t.title}
            </h2>
            <Quote quote={t.quote} name={t.by} size="l" className="tx__quote reveal" />
          </div>
        </div>

        <ol className="tx__steps">
          {t.steps.map((s, i) => (
            <li key={s.n} className="tx__step reveal" style={{ '--delay': `${i * 240}ms` }}>
              {s.emblem && <Emblem name={s.emblem} className="tx__emblem" />}
              <span className="t-label tx__n">{s.n}</span>
              <h3 className="t-statement t-statement--m tx__step-title">{s.title}</h3>
              <p className="t-body tx__step-text">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
