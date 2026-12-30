import { Photo } from '#components/Photo.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { HandsGlimpses } from './HandsGlimpses.jsx';
import { CIRCLE } from './photos.js';
import './hands-fires.css';

/**
 * The five fires: at first only hands in one fire, over the whole window; as one scrolls one steps back, and it is a whole circle of people on the paper, with
 * the words beside it. The page's own scrolling moves it, by CSS alone. words: words.fires
 */
export function HandsFires({ words }) {
  return (
    <section id="fires" aria-labelledby={headingId('fires')}>
      <div className="hands-fires">
        <div className="hands-fires__stage">
          <div className="hands-fires__circle" data-nav="picture"><Photo photo={CIRCLE} sizes="(min-width: 861px) 80vw, 300vw" /></div>
          <span className="hands-edge" aria-hidden="true" />
          <span className="hands-fires__foot" aria-hidden="true" />
          <div className="hands-fires__words">
            <h2 className="t-title" id={headingId('fires')}>{words.heading}</h2>
            <p className="hands-fires__text t-body">{words.text}</p>
          </div>
        </div>
      </div>
      <HandsGlimpses label={words.heading} />
    </section>
  );
}
