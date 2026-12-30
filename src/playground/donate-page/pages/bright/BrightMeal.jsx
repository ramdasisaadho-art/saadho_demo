import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrightLight } from './BrightLight.jsx';
import { BrightWords } from './BrightWords.jsx';
import { PICTURES } from './pictures.js';
import './bright-meal.css';

/** Annadanam: the meal is served, on a white cloth as wide as the page. */
export function BrightMeal({ words, onGift }) {
  const { title, buttons: [give] } = words.hero.slides.find(({ key }) => key === 'annadanam');
  return (
    <section className="bright-meal bright-part page-part" aria-labelledby="bright-meal-title">
      <BrightLight className="bright-meal__light" picture={PICTURES.annadanam} />
      <div className="container">
        <BrightWords className="bright-meal__words">
          <h2 className="bright-title t-title" id="bright-meal-title">{title}</h2>
          <div className="bright-meal__told">
            <p className="bright-text t-body">{words.extra.annadanam}</p>
            <div className="bright-acts">
              <Button iconAfter={<ArrowIcon />} onClick={() => onGift(give)}>{give.label}</Button>
            </div>
          </div>
        </BrightWords>
      </div>
    </section>
  );
}
