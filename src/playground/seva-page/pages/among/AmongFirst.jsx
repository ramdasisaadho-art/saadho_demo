import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { photoOf } from './photos.js';
import { sentencesOf } from './sentences.js';
import { useStepsBack } from './useStepsBack.js';
import './among-first.css';

const FIRST = photoOf('seva-hero-8507', 'var(--frame)');
const OTHERS = {
  a: photoOf('seva-kit-caps', '50% 10%'),
  b: photoOf('seva-tree', '80% 40%'),
  c: photoOf('seva-garden', '47% 50%'),
  d: photoOf('seva-hands', '62% 40%'),
};
const WIDE = photoOf('seva-beyond-cities', '50% 70%');

/**
 * The page's opening, and why seva. One photograph fills the window; as one scrolls one steps back from it, and it is one of many on a wall. All of the
 * wall is there from the first, beyond the window's edges: the photograph and the wall go as one, so nothing is ever half empty.
 * hero, why: of ../../given/words.js
 */
export function AmongFirst({ hero, why }) {
  const { stage, place } = useStepsBack();
  const [one, two, last] = sentencesOf(why.text, [3, 3, 1]);
  return (
    <div className="among-opening">
      <div className="among-steps">
        <div className="among-steps__stage" ref={stage}>
          <section className="among-first" aria-labelledby="among-title" data-nav="dark">
            <Photo className="among-first__photo" photo={FIRST} sizes="120vw" eager fetchPriority="high" />
            <div className="among-first__words">
              <div className="container">
                <p className="among-first__eyebrow t-label">{hero.eyebrow}</p>
                <h1 className="among-first__title t-display" id="among-title">{hero.heading}</h1>
                <p className="among-first__line t-lede">{hero.line}</p>
                <Button href={hero.button.to} iconAfter={<ArrowIcon />}>{hero.button.label}</Button>
              </div>
            </div>
          </section>
          <div className="among-wall">
            <div className="among-wall__place" ref={place}>
              {/* The same photograph, for where nothing steps back */}
              <Photo photo={{ ...FIRST, alt: '', position: '50% 20%' }} sizes="50vw" />
            </div>
            {Object.entries(OTHERS).map(([name, photo]) => (
              <Photo key={name} className={`among-wall__photo among-wall__photo--${name}`} photo={photo} sizes="(min-width: 701px) 25vw, 50vw" eager />
            ))}
            <div className="among-wall__says">
              <h2 className="t-title">{why.heading}</h2>
              <p className="t-lede">{one}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="among-why" ref={arrives}>
          <Photo className="among-why__photo" photo={WIDE} sizes="(min-width: 701px) 75vw, 100vw" />
          <p className="among-why__two t-lede">{two}</p>
        </div>
        <p className="among-why__last t-title" ref={arrives}>{last}</p>
      </div>
    </div>
  );
}
