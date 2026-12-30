import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { GlowScene } from './GlowScene.jsx';
import { PICTURES } from './pictures.js';
import './glow-monthly.css';

/** Every month: five people walk towards us through the night, and the light falls on them from the lamp over the river. */
export function GlowMonthly({ nitya, onGift }) {
  return (
    <GlowScene id="glow-monthly" className="glow-monthly" picture={PICTURES.monthly}>
      <p className="glow-scene__eyebrow t-label">{nitya.eyebrow}</p>
      <h2 className="glow-scene__title t-title" id="glow-monthly-title">{nitya.heading}</h2>
      <Quote className="glow-monthly__quote" quote={nitya.quote.text} name={nitya.quote.name} size="m" marks />
      <p className="glow-scene__text t-body">{nitya.text}</p>
      <div className="glow-scene__acts">
        <Button iconAfter={<ArrowIcon />} onClick={() => onGift(nitya.button)}>{nitya.button.label}</Button>
      </div>
    </GlowScene>
  );
}
