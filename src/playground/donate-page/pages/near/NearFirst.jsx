import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { RECEIVING } from './cuts.js';
import { NearCut } from './NearCut.jsx';
import './near-first.css';

/** A name in two lines, where there are two columns: "Saadho / Winter Seva". The arrow never stands alone. */
function Name({ title }) {
  const [, first, last] = title.match(/^([^,]+,|\S+) (.+)$/);
  const words = last.split(' ');
  return (
    <>
      <span>{first}</span>{' '}
      <span>
        {words.slice(0, -1).map((word) => `${word} `)}
        <span className="near-first__end">{words.at(-1)}<ArrowIcon className="icon-arrow--sm" /></span>
      </span>
    </>
  );
}

/**
 * The first screen. "Dāna:" stands behind Gurudev, very large; under him the names of what one can give to, each to be pressed at once. As one scrolls the garden
 * round him melts into our paper, and he stays: he steps out of it and goes down to the right, so that the word comes free, and what he says stands beside him.
 * name: "Dāna: A Sacred Offering";  slides, note: words.hero;  quote: words.dana.quote;  onGift(button, event);  buttonRef: the last of the names
 */
export function NearFirst({ name, slides, note, quote, onGift, buttonRef }) {
  const [word, rest] = name.split(/(?<=:) /);
  const { ground, bloom } = RECEIVING;
  return (
    <section className="near-first" aria-labelledby="near-title">
      <div className="near-first__stage">
        <div className="near-first__garden" aria-hidden="true">
          <img className="near-first__bloom" {...bloom} alt="" />
          <img className="near-first__leaves" {...ground} sizes="(min-width: 861px) 100vw, 160vw" alt="" fetchPriority="high" />
        </div>
        <div className="near-first__light" />
        <h1 className="near-first__name" id="near-title">
          <span className="near-first__word t-display">{word}</span>{' '}
          <span className="near-first__rest t-title-s">{rest}</span>
        </h1>
        <div className="near-first__he">
          <NearCut cut={RECEIVING} alt="Gurudev with folded hands and eyes closed" sizes="(min-width: 861px) 60vw, 75vw" eager fetchPriority="high" />
        </div>
        <div className="near-first__veil" />
        <div className="near-first__gives">
          <ul className="near-first__names">
            {slides.map(({ key, title, buttons }, i) => (
              <li key={key}>
                <button type="button" ref={i ? undefined : buttonRef} className="near-first__give t-statement-s" onClick={(e) => onGift(buttons[0], e)}>
                  <Name title={title} />
                </button>
              </li>
            ))}
          </ul>
          <p className="near-first__note t-body-s">{note}</p>
        </div>
        <Quote className="near-first__says" quote={quote.text} name={quote.name} size="l" marks />
      </div>
    </section>
  );
}
