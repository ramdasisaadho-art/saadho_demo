import { intro } from './content.js';

export function Intro() {
  return (
    <section className="section intro" aria-labelledby="intro-title">
      <div className="container intro__grid">
        <h2 id="intro-title" className="title intro__title reveal">
          {intro.title}
        </h2>
        <div className="intro__body">
          <p className="t-statement t-statement--m reveal">{intro.lede}</p>
          <p className="t-body reveal">{intro.body[0]}</p>
          <p className="t-statement t-statement--m reveal">{intro.emphasis}</p>
          <p className="t-body reveal">{intro.body[1]}</p>
        </div>
      </div>
    </section>
  );
}
