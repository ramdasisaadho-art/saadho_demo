import { useId, useRef, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Quote } from '#components/Quote.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { arrives } from '#components/arrive/arrives.js';
import { useInView } from '#lib/hooks.js';
import { cx } from '#lib/cx.js';
import { Flower } from './Flower.jsx';
import { FOUR } from './pictures.js';
import './bloom-gifts.css';

/**
 * What giving does within the one who gives, a little at a time: first one sentence, by itself; then the title and the four flowers, each with one word; and last what
 * Gurudev says. A flower that is pressed opens, and its name and words stand under the title. Pressed again, it is let go.
 * The flowers are those of the first screen's leaf (useGoesOver.js: data-to); on a phone, where words lie between, there are others here, which open as one comes to them.
 *
 * words: words.dana
 */
export function BloomGifts({ words }) {
  const id = useId();
  const [chosen, setChosen] = useState(null);
  const all = useRef(null);
  const isSeen = useInView(all, 0.2);

  return (
    <section className="bloom-gifts" aria-labelledby={`${id}-title`}>
      <div className="container">
        <div className="bloom-gifts__first" ref={arrives}>
          <p className="bloom-gifts__sanskrit t-hindi" lang="sa">{words.sanskrit}</p>
          <p className="bloom-gifts__intro t-statement-m">{words.intro}</p>
        </div>

        <div className="bloom-gifts__four">
          <div className="bloom-gifts__head" ref={arrives}>
            <SectionHead id={id} eyebrow={words.eyebrow} title={words.heading} />
          </div>

          <ul className="bloom-gifts__all" ref={all} data-seen={isSeen || undefined} data-chosen={chosen !== null || undefined}>
            {words.items.map(({ title, hindi }, i) => (
              <li key={title}>
                <button type="button" className="bloom-gifts__one" aria-expanded={i === chosen} aria-controls={`${id}-${i}`} onClick={() => setChosen((now) => (now === i ? null : i))}>
                  <span className="bloom-gifts__place" data-to={i}>
                    <span className="bloom-gifts__goes">
                      <Flower {...FOUR[i]} />
                    </span>
                  </span>
                  <span className="bloom-gifts__word t-heading-l" lang="hi">{hindi} <ArrowIcon className="icon-arrow--sm" /></span>
                  <span className="visually-hidden">{title}</span>
                </button>
              </li>
            ))}
          </ul>

          {/* All four lie in one place, as high as the longest, so that nothing moves as another is pressed */}
          <div className="bloom-gifts__said" aria-live="polite">
            {words.items.map(({ title, text }, i) => (
              <div key={title} id={`${id}-${i}`} className={cx('bloom-gifts__text', i === chosen && 'is-on')}>
                <h3 className="t-heading">{title}</h3>
                <p className="t-body">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div ref={arrives}>
          <Quote quote={words.quote.text} name={words.quote.name} size="m" align="center" marks className="bloom-gifts__quote" />
        </div>
      </div>
    </section>
  );
}
