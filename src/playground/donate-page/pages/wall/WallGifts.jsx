import { useId } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SectionIntro } from '#sections/parts/SectionHead.jsx';
import { useOpensInPlace } from './useOpensInPlace.js';
import './wall-gifts.css';

/**
 * What giving does in the one who gives, on the paper the wall has become. Of each there is only the word of the tradition and its name; press one, and
 * what it means comes under it. One at a time, in a place that is kept for it.
 */
export function WallGifts({ dana }) {
  const id = useId();
  const { whole, open, choose } = useOpensInPlace();
  return (
    <section className="page-part wall-gifts" aria-labelledby="wall-dana-title">
      <div className="container">
        <div ref={arrives}>
          <SectionIntro className="wall-gifts__intro" intro={dana.intro} />
        </div>
        <div className="wall-gifts__all" ref={whole}>
          <ul className="wall-gifts__list">
            {dana.items.map(({ title, hindi, text }, i) => (
              <li key={title} className="wall-gift" data-glides data-open={i === open ? '' : undefined}>
                <div ref={arrives}>
                  <h3>
                    <button type="button" className="wall-gift__press" aria-expanded={i === open} aria-controls={`${id}-${i}`} onClick={() => choose(i)}>
                      <span className="wall-gift__hindi t-title" lang="hi">{hindi}</span>
                      <span className="wall-gift__name t-heading">{title}</span>
                      <PenIcon name="down" />
                      <span className="wall-gift__under"><BrushLine /></span>
                      <BrushLine />
                    </button>
                  </h3>
                  <p className="wall-gift__text t-body" id={`${id}-${i}`} data-lights>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
