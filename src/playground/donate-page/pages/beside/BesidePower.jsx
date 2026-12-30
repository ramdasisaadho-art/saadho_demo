import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { coverSizes } from '#lib/coverSizes.js';
import { POWER_PHOTOS } from './photos.js';
import './beside-power.css';

/**
 * What giving does in the one who gives. A sheet of paper comes over the last photograph; then the four gifts come up over it as photographs too. Where
 * those before went under the next, these stay: each stops a little lower than the one before and leaves its name in sight, until all four are there.
 * dana: the page's words;  seenRef: useSceneSeen's
 */
export function BesidePower({ dana, seenRef, isWide }) {
  return (
    <section className="beside-power" aria-labelledby="beside-power-title" ref={seenRef}>
      <div className="beside-power__paper">
        <p className="beside-power__sanskrit t-body t-hindi" lang="sa">{dana.sanskrit}</p>
        <p className="beside-power__label t-label">{dana.eyebrow}</p>
        <h2 className="t-title" id="beside-power-title">{dana.heading}</h2>
        <Quote className="beside-power__quote" quote={dana.quote.text} name={dana.quote.name} size="l" marks />
        <p className="beside-power__intro t-lede">{dana.intro}</p>
      </div>
      <ol className="beside-power__gifts">
        {dana.items.map(({ title, hindi, text }, i) => (
          <li key={title} className="beside-power__way" style={{ '--i': i }}>
            <div className="beside-power__gift" data-nav={isWide ? undefined : 'dark'}>
              <div className="beside-power__picture">
                <Photo
                  photo={POWER_PHOTOS[i]}
                  sizes={coverSizes(POWER_PHOTOS[i], isWide ? '62vw' : '100vw', '100vh')}
                  style={{ '--pos': POWER_PHOTOS[i].position, '--pos-narrow': POWER_PHOTOS[i].narrow, objectPosition: 'var(--frame)' }}
                />
              </div>
              <h3 className="beside-power__name t-heading">
                {title} <span className="beside-power__hindi" lang="hi">{hindi}</span>
              </h3>
              <p className="beside-power__text t-body">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
