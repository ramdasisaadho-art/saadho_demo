import { useId } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { SwipeButton } from '../../given/SwipeButton.jsx';
import { picture, scenes } from './pictures.js';
import { useScenes } from './useScenes.js';
import { WashMore } from './WashMore.jsx';
import './wash-scenes.css';

const woollens = [picture('winter-caps'), picture('winter-socks')];

/** A choice of causes, with its own photograph, action and (in winter) a closer look at the drive. */
export function WashScenes({ words, offer, actionRef }) {
  const { hero, winter } = words;
  const { slides } = hero;
  const { at, strip, go, keys, swipe } = useScenes(slides.length);
  const id = useId();
  const slide = slides[at];
  const [donate, more] = slide.buttons;
  return (
    <section className="wash-scenes container" id="wash-give" aria-label={hero.label} tabIndex={-1}>
      <div className="wash-scenes__strip no-bar" ref={strip} role="tablist" aria-label={hero.label} onKeyDown={keys}>
        {slides.map(({ key, title }, i) => (
          <button
            type="button" key={key} role="tab" id={`${id}-tab-${i}`}
            className="wash-scenes__tab t-statement-xs"
            aria-controls={id} aria-selected={i === at} tabIndex={i === at ? 0 : -1}
            onClick={() => go(i)}
          >
            <span className="wash-scenes__thumb" aria-hidden="true">
              <Photo photo={scenes[key].small} sizes="90px" />
            </span>
            <span>{title}</span>
            <Ornament className="wash-scenes__line" name="rule-l" stretch drawn={i === at} />
          </button>
        ))}
      </div>
      <div className="wash-scenes__panel" role="tabpanel" id={id} aria-labelledby={`${id}-tab-${at}`} ref={arrives}>
        <div className="wash-scenes__frame" {...swipe}>
          {slides.map(({ key }, i) => (
            <div key={key} className="wash-scenes__print" aria-hidden={i !== at}>
              <Photo photo={scenes[key].large} sizes="(max-width: 800px) 100vw, 50vw" />
            </div>
          ))}
        </div>
        <div className="wash-scenes__info">
          <div className="wash-scenes__index">
            <span className="t-label">{String(at + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
            <SwipeButton label={hero.hint} onClick={() => go(at + 1)} />
          </div>
          <div className="wash-scenes__copy" key={slide.key} aria-live="polite">
            <h2 className="t-title">{slide.title}</h2>
            <p className="t-lede">{slide.line}</p>
            {slide.last && <p className="wash-scenes__last t-highlight">{slide.last}</p>}
            {slide.facts && <Facts facts={slide.facts} className="t-body-s" whole />}
          </div>
          <div className="wash-scenes__actions">
            <Button className="wash-scenes__button" ref={actionRef} iconAfter={<ArrowIcon />} onClick={(e) => offer(donate, e)} aria-haspopup="dialog">{donate.label}</Button>
            {winter && more && (
              <WashMore label={more.label}>
                <div className="wash-scenes__winter">
                  <p className="wash-scenes__last t-label">{winter.pill}</p>
                  <h3 className="t-heading">{winter.heading}</h3>
                  <p className="t-body">{winter.text}</p>
                  <div className="wash-scenes__kit">
                    {winter.cards.map((label, i) => (
                      <figure className="wash-scenes__item" key={label}>
                        <Photo photo={woollens[i]} sizes="160px" className="wash-scenes__wool" />
                        <figcaption className="t-body-s">{label}</figcaption>
                      </figure>
                    ))}
                  </div>
                  <Facts facts={winter.facts} className="t-meta" whole />
                  <Button variant="text" onClick={(e) => offer(winter.buttons[0], e)} aria-haspopup="dialog">{winter.buttons[0].label}</Button>
                </div>
              </WashMore>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
