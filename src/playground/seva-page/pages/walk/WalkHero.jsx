import { useEffect, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { onceDone } from '#lib/motion.js';
import { PaperPhoto } from './PaperPhoto.jsx';
import { photoOf } from './photos.js';
import './walk-hero.css';

/**
 * The page's opening, in morning light: the words on the paper, and our volunteers crossing a dry riverbed. The photograph has no edge, it becomes the
 * paper. Once it is there the mist lifts from it, from the stones up to the trees. The words don't wait.
 */
export function WalkHero({ eyebrow, heading, line, button }) {
  const scene = useRef(null);
  const [isThere, setThere] = useState(false);
  // Loaded, and ready to be drawn: else the first of the movement is lost
  useEffect(() => onceDone(scene.current.querySelector('img').decode().catch(() => {}), () => setThere(true)), []);
  return (
    <section className="walk-hero" aria-labelledby="walk-hero-title" data-lifts={isThere || undefined}>
      <div className="container walk-hero__container">
        <div className="walk-hero__words">
          <p className="walk-hero__eyebrow t-label">{eyebrow}</p>
          <h1 className="walk-hero__title t-display" id="walk-hero-title">{heading}</h1>
          <p className="walk-hero__line t-lede">{line}</p>
          <div className="walk-hero__cta">
            <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
          </div>
        </div>
      </div>
      <PaperPhoto ref={scene} className="walk-hero__scene" photo={photoOf('seva-beyond-cities', 'var(--hero-frame)')} sizes="(min-width: 821px) 100vw, 180vw" eager fetchPriority="high">
        <span className="walk-hero__mist" />
        <span className="walk-hero__mist walk-hero__mist--last" />
      </PaperPhoto>
    </section>
  );
}
