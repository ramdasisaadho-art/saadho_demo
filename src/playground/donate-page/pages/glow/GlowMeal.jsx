import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { GlowScene } from './GlowScene.jsx';
import { PICTURES } from './pictures.js';
import './glow-meal.css';

/** Annadanam: out of the food itself, up the hands that serve it, on the axis of the page. */
export function GlowMeal({ words, onGift }) {
  const { title, buttons: [give] } = words.hero.slides.find(({ key }) => key === 'annadanam');
  return (
    <GlowScene id="glow-meal" className="glow-meal" side="middle" picture={PICTURES.annadanam}>
      <h2 className="glow-scene__title t-title" id="glow-meal-title">{title}</h2>
      <p className="glow-scene__text t-body">{words.extra.annadanam}</p>
      <div className="glow-scene__acts">
        <Button iconAfter={<ArrowIcon />} onClick={() => onGift(give)}>{give.label}</Button>
      </div>
    </GlowScene>
  );
}
