import { intro } from './content.js';
import './intro.css';

/**
 * "Bring back who you really are": one column to read, centred, right after the hero.
 * It rests on its emphasis, set large and marked by the logo's lower wave, drawn on
 * like ink as it arrives.
 */
export function Intro() {
  const [before, after] = intro.body;
  return (
    <section className="section intro" aria-labelledby="intro-title">
      <div className="container intro__inner">
        <h2 id="intro-title" className="title reveal">
          {intro.title}
        </h2>
        <p className="t-statement t-statement--m intro__lede reveal">{intro.lede}</p>
        {before && <p className="t-body intro__body reveal">{before}</p>}
        <span className="intro__wave reveal" aria-hidden="true" />
        <p className="t-statement t-statement--xl intro__emphasis reveal">{intro.emphasis}</p>
        {after && <p className="t-body intro__body reveal">{after}</p>}
      </div>
    </section>
  );
}
