import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PaintedPhoto } from './PaintedPhoto.jsx';
import { photo } from './photos.js';
import { stroke } from './strokes.js';
import './brush-hero.css';

/* There and back, four times; another four on a phone, where they go from edge to edge */
const STROKES = ['right', 'left', 'right', 'left'].map((goes, i) => ({
  goes,
  style: { '--stroke-wide': stroke(`hero-wide-${i + 1}`), '--stroke-narrow': stroke(`hero-narrow-${i + 1}`) },
}));
const CLOTH = { ...photo('seva-cloth'), position: '50% 50%' };

/**
 * The page's opening, on the paper: its words, and beside them (on a phone over them) a photograph that is painted on in four broad strokes.
 * The words don't wait for it.
 */
export function BrushHero({ words: { eyebrow, heading, line, button } }) {
  return (
    <section className="seva-brush-hero" aria-labelledby="hero-title">
      <PaintedPhoto photo={CLOTH} strokes={STROKES} sizes="(width >= 1000px) 60vw, 135vw" eager className="seva-brush-hero__photo" />
      <div className="container">
        <div className="seva-brush-hero__words">
          <p className="seva-brush-hero__eyebrow t-label arrive">{eyebrow}</p>
          <h1 id="hero-title" className="t-display arrive">{heading}</h1>
          <p className="seva-brush-hero__line t-body-l arrive">{line}</p>
          <div className="seva-brush-hero__call arrive">
            <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
