import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { QuoteSaffron } from '#components/QuotePainting.jsx';
import { coverSizes } from '#lib/coverSizes.js';
import { island } from '#lib/island.jsx';
import { Call } from '#sections/parts/Call.jsx';
import { useStepsBack } from './useStepsBack.js';
import './among-hero.css';

// Its place on the wall (among-hero.css)
const PLACES = ['a', 'b', 'c', 'd'];

/** A small word right after a comma goes with the next one, so that a line can turn before it and never after it. */
const turned = (words) => words.replace(/(, \S{1,2}) /g, '$1\u00a0');

/**
 * A page's opening, and what it says next. One photograph fills the window; as one scrolls one steps back from it, and it is one of many on a wall. All of the
 * wall is there from the first, beyond the window's edges: the photograph and the wall go as one, so nothing is ever half empty.
 * title, eyebrow, lede, cta: the first screen's, over `photo`, which has its position, and positionNarrow for two columns
 * zoom:  how much wider than a wide window the photograph lies there: 1.18;  keeps: the point of the window kept in sight as it is cut to its place
 * why:   what the wall says, { title, text: [on the wall, beside the wide photograph, the last line, which is painted as the articles' quotations are] }
 * wall:  the four beside it, from the left's upper one;  wide: the one under them
 */
export function AmongHero({ title, eyebrow, lede, cta, photo, zoom, keeps, why, wall, wide }) {
  const { stage, place } = useStepsBack(keeps);
  const [one, two, last] = why.text;
  return (
    <div className="among-hero">
      <div className="among-hero-steps">
        <div className="among-hero-steps__stage" ref={stage}>
          <section className="among-hero-first" aria-labelledby="among-title" data-nav="dark">
            <Photo
              className="among-hero-first__photo"
              photo={photo}
              sizes={coverSizes(photo, `${zoom * 100}vw`, '100vh', 0.6)}
              style={{ '--pos': photo.position, '--pos-narrow': photo.positionNarrow, '--zoom': `${zoom * 100}%`, objectPosition: 'var(--frame)' }}
              eager
              fetchPriority="high"
            />
            <div className="among-hero-first__words">
              <div className="container">
                {eyebrow && <p className="among-hero-first__eyebrow t-label">{eyebrow}</p>}
                <h1 className="among-hero-first__title t-display" id="among-title">{title}</h1>
                <p className="among-hero-first__line t-lede">{lede}</p>
                {cta && <Call cta={cta} />}
              </div>
            </div>
          </section>
          <div className="among-hero-wall">
            <div className="among-hero-wall__place" ref={place}>
              {/* The same photograph, for where nothing steps back */}
              <Photo photo={{ ...photo, alt: '', position: photo.whole }} sizes="50vw" />
            </div>
            {wall.map((one, i) => (
              <Photo key={one.name} className={`among-hero-wall__photo among-hero-wall__photo--${PLACES[i]}`} photo={one} sizes={coverSizes(one, '25vw', '50vh')} eager />
            ))}
            <div className="among-hero-wall__says">
              <h2 className="t-title">{why.title}</h2>
              <p className="t-lede">{one}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="container">
        <div className="among-hero-why" ref={arrives}>
          <Photo className="among-hero-why__photo" photo={wide} sizes="(min-width: 701px) 75vw, 100vw" />
          <p className="among-hero-why__two t-lede">{two}</p>
        </div>
        <div className="among-hero-why__last">
          <QuoteSaffron size="t-title"><p>{turned(last)}</p></QuoteSaffron>
        </div>
      </div>
    </div>
  );
}

export default island(AmongHero);
