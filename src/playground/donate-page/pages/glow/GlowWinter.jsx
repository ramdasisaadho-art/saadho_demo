import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { GlowScene } from './GlowScene.jsx';
import { PICTURES } from './pictures.js';
import './glow-winter.css';

/** Winter Seva, only while it runs: out of the street lights at the river. */
export function GlowWinter({ winter, onGift }) {
  const [give, more] = winter.buttons;
  return (
    <GlowScene id="glow-winter" className="glow-winter" picture={PICTURES.winter}>
      <p className="glow-scene__eyebrow t-label">{winter.pill}</p>
      <h2 className="glow-scene__title t-title" id="glow-winter-title">{winter.heading}</h2>
      <p className="glow-scene__text t-body">{winter.text}</p>
      <Facts whole facts={winter.facts} className="glow-winter__facts t-statement-s" />
      <div className="glow-scene__acts">
        <Button iconAfter={<ArrowIcon />} onClick={() => onGift(give)}>{give.label}</Button>
        <Button variant="text" href={more.to}>{more.label}</Button>
      </div>
    </GlowScene>
  );
}
