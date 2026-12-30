import { headingId } from '#sections/parts/SectionHead.jsx';
import { HER } from './cuts.js';
import { NearCut } from './NearCut.jsx';
import { HER_WORDS } from './photos.js';
import './near-turns.css';

/**
 * What Dāna does in the one who gives, on one picture, which stays while the four go by: the grip loosens and it opens; it clears; she grows lighter; and the wall behind her is gone, and she sits
 * on our paper. words: words.dana
 */
export function NearTurns({ words }) {
  const { sanskrit, eyebrow, heading, intro, items } = words;
  return (
    <section id="dana" className="near-turns" aria-labelledby={headingId('dana')}>
      <header className="near-turns__head container">
        <p className="near-turns__eyebrow t-label">{eyebrow}</p>
        <h2 className="near-turns__heading t-title" id={headingId('dana')}>{heading}</h2>
        <p className="near-turns__sanskrit t-statement-s" lang="sa">{sanskrit}</p>
        <p className="near-turns__intro t-lede">{intro}</p>
      </header>
      <div className="near-turns__way container">
        <div className="near-turns__picture">
          <div className="near-turns__frame">
            <div className="near-turns__photo">
              <img className="near-turns__wall" {...HER.ground} alt="" loading="lazy" decoding="async" />
              <span className="near-turns__shadow" />
              <div className="near-turns__her"><NearCut cut={HER} alt={HER_WORDS} /></div>
            </div>
            <span className="near-turns__foot" />
            <span className="near-turns__haze" />
          </div>
        </div>
        <ol className="near-turns__list">
          {items.map(({ title, hindi, text }) => (
            <li key={title} className="near-turns__item">
              <h3 className="near-turns__title t-title-s">{title} <span className="near-turns__hindi t-meta" lang="hi">{hindi}</span></h3>
              <p className="near-turns__text t-body">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
