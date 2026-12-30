import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { BrightLight } from './BrightLight.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-monthly.css';

/** Every month: four who set out again, and over them a sky so light that the words stand in it. */
export function BrightMonthly({ nitya, onGift }) {
  return (
    <section className="bright-monthly bright-part page-part" aria-labelledby="bright-monthly-title">
      <div className="bright-monthly__sky">
        <BrightLight className="bright-monthly__light" picture={PICTURES.monthly} />
        <BrightWords beside className="bright-monthly__head">
          <p className="bright-eyebrow t-label">{nitya.eyebrow}</p>
          <h2 className="bright-title t-title" id="bright-monthly-title">{nitya.heading}</h2>
        </BrightWords>
      </div>
      <div className="container">
        <BrightWords className="bright-monthly__words">
          <Quote className="bright-monthly__quote" quote={nitya.quote.text} name={nitya.quote.name} size="m" marks />
          <div>
            <p className="bright-text t-body">{nitya.text}</p>
            <div className="bright-acts">
              <Button iconAfter={<ArrowIcon />} onClick={() => onGift(nitya.button)}>{nitya.button.label}</Button>
            </div>
          </div>
        </BrightWords>
      </div>
    </section>
  );
}
