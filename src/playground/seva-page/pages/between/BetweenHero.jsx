import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { halves } from './divide.js';
import { photoOf } from './photos.js';
import { useParted } from './useParted.js';
import './between-hero.css';

const VOLUNTEERS = photoOf('seva-moment-8551', 'var(--at)');

/**
 * The first screen, on paper: the page's name in two halves, and between them a photograph from one edge of the window to the other. As one comes, the
 * halves stand close together, part, and the photograph opens from its middle.
 * words: `hero`
 */
export function BetweenHero({ words: { eyebrow, heading, line, button } }) {
  const whole = useRef(null);
  useParted(whole, { now: true });
  const [first, second] = halves(heading, 1);
  return (
    <section ref={whole} className="seva-between-hero" aria-labelledby="seva-title">
      <h1 className="seva-between-hero__name t-display" id="seva-title">
        <span className="seva-between-hero__first" data-half="first">{first}</span>{' '}
        <span className="seva-between-hero__second" data-half="second">{second}</span>
      </h1>
      <p className="seva-between-hero__eyebrow t-label" data-after="">{eyebrow}</p>
      <div className="seva-between-hero__frame" data-opens="">
        <Photo photo={VOLUNTEERS} className="seva-between-hero__photo" eager fetchPriority="high" />
      </div>
      <div className="seva-between-hero__says" data-after="">
        <p className="seva-between-hero__line t-lede">{line}</p>
        <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
      </div>
    </section>
  );
}
