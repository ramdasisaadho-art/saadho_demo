import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseCauses } from './EaseCauses.jsx';
import { SCENES } from './pictures.js';
import './scene.css';
import './ease-first.css';

/**
 * The first screen, set as the Seva page's is: one photograph, the page's name very large at the height of a face, the button at the foot. On the line at
 * its foot stands what one can give to; one that is chosen brings its photograph, its words and its button, and pressed again it goes.
 * hero: words.js;  offer: the button at rest;  lede: the sentence over it;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseFirst({ hero, offer, lede, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  const shown = cause ?? 'page';
  const scenes = ['page', ...hero.slides.map(({ key }) => key)];
  return (
    <section className="ease-first" aria-labelledby="ease-title" data-nav="dark">
      <div className="ease-first__scene">
        {scenes.map((key) => (
          <div key={key} className="ease-first__picture" data-scene={key} data-on={key === shown ? '' : undefined} aria-hidden={key !== shown}>
            <Photo className="ease-first__photo" photo={SCENES[key]} eager fetchPriority={key === 'page' ? 'high' : 'low'} />
          </div>
        ))}
      </div>
      <div className="ease-first__shade" aria-hidden="true" />
      <div className="ease-first__words">
        <div className="container ease-first__in">
          <div className="ease-first__head">
            <p className="ease-first__small t-label">{hero.second}</p>
            <h1 className="ease-first__title" id="ease-title">
              <span className="ease-first__name t-display">{name}</span>{' '}
              <span className="ease-first__rest t-title">{rest.join(' ')}</span>
            </h1>
          </div>
          <div className="ease-first__foot">
            <div className="ease-first__told" id="ease-told" aria-live="polite">
              <Told isOn={!cause} buttons={[offer]}>
                <p className="ease-first__lede t-lede">{lede}</p>
              </Told>
              {hero.slides.map((slide) => (
                <Told key={slide.key} isOn={slide.key === cause} buttons={slide.buttons}>
                  <p className="t-lede">{slide.line}</p>
                  {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                  {slide.last && <p className="ease-first__last t-body-s">{slide.last}</p>}
                  {slide.facts && <Facts facts={slide.facts} whole className="ease-first__facts t-body-s" />}
                </Told>
              ))}
            </div>
            <p className="ease-first__note t-meta">{hero.note}</p>
          </div>
          <EaseCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
        </div>
      </div>
    </section>
  );
}

/** What is said of one of them, and its buttons: they lie one over another, and one is there. */
function Told({ isOn, buttons: [first, second], children }) {
  return (
    <div className="ease-told" data-on={isOn ? '' : undefined} inert={!isOn}>
      {children}
      <div className="ease-told__buttons">
        <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
        {second && <Button variant="text" size="sm">{second.label}</Button>}
      </div>
    </div>
  );
}
