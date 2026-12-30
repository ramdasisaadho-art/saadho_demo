import { RowDot } from '#components/icons/RowDot.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { EMBRACE } from './pictures.js';
import { useThought } from './useThought.js';
import './ease-told-gifts.css';

// The title, the quotation and the sentence are told before the four
const BEFORE = 3;

/**
 * What giving does in the one who gives. Its picture is what the wool of the first screen turns out to be (ease-told.css), and stays in the window; beside
 * it the words are told as one scrolls, one thought at a time: the title, the quotation, the sentence, then the four gifts the sentence leads to. Four
 * small dots, there from the sentence on, say which of them it is; each leads to its own.
 */
export function EaseToldGifts({ dana }) {
  const { at, steps, goTo } = useThought();
  const thought = (i) => ({ className: 'ease-told-thought', 'data-when': i === at ? 'now' : i < at ? 'past' : 'next' });
  return (
    <section className="ease-told-gifts" aria-labelledby="ease-told-gifts-title">
      <div className="ease-told-gifts__stage">
        <div className="ease-told-gifts__picture">
          <div className="ease-told-gifts__nearer">
            <Photo className="ease-told-gifts__photo" photo={EMBRACE} eager />
          </div>
        </div>
        <div className="ease-told-gifts__words">
          <div {...thought(0)}>
            <p className="ease-told-gifts__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
            <p className="ease-told-gifts__eyebrow t-label">{dana.eyebrow}</p>
            <h2 className="ease-told-gifts__title t-display" id="ease-told-gifts-title">{dana.heading}</h2>
          </div>
          <div {...thought(1)}>
            <Quote className="ease-told-gifts__quote" quote={dana.quote.text} name={dana.quote.name} size="l" marks sign="brush" />
          </div>
          <div {...thought(2)}>
            <p className="ease-told-gifts__intro t-statement-l">{dana.intro}</p>
          </div>
          <ol className="ease-told-gifts__four">
            {dana.items.map(({ title, hindi, text }, i) => (
              <li key={title} {...thought(BEFORE + i)}>
                <h3>
                  <span className="ease-told-gift__hindi t-display" lang="hi">{hindi}</span>{' '}
                  <span className="ease-told-gift__name t-title">{title}</span>
                </h3>
                <p className="ease-told-gift__text t-body-l">{text}</p>
              </li>
            ))}
          </ol>
          <div className="ease-told-gifts__dots" data-on={at >= BEFORE - 1 ? '' : undefined} role="group" aria-label={dana.eyebrow}>
            {dana.items.map(({ title }, i) => (
              <button key={title} type="button" className="ease-told-gifts__dot" aria-label={title} aria-current={at === BEFORE + i ? 'step' : undefined} onClick={() => goTo(BEFORE + i)}>
                <RowDot active={at === BEFORE + i} />
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* The way: a piece for each thought */}
      <div className="ease-told-gifts__way" ref={steps} aria-hidden="true">
        {Array.from({ length: BEFORE + dana.items.length }, (_, i) => <div key={i} />)}
      </div>
    </section>
  );
}
