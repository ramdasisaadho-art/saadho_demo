import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseCalmCauses } from './EaseCalmCauses.jsx';
import { SCENES } from './pictures.js';
import './ease-calm-scene.css';
import './ease-calm-first.css';

/**
 * The first screen, set as the programs' are: one photograph, its people at the right, and all words in one column at the left, low. On the line at its
 * foot stands what one can give to; one that is chosen brings its photograph and its button, and its words unfold under the title. Pressed again, it goes.
 * hero: words.js;  offer: the button at rest;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseCalmFirst({ hero, offer, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  const shown = cause ?? 'page';
  return (
    <section className="ease-calm-first" aria-labelledby="ease-calm-title" data-nav="dark">
      <div className="ease-calm-first__scene">
        {['page', ...hero.slides.map(({ key }) => key)].map((key) => (
          <div key={key} className="ease-calm-first__picture" data-scene={key} data-on={key === shown ? '' : undefined} aria-hidden={key !== shown}>
            <Photo className="ease-calm-first__photo ease-calm-first__photo--under" photo={{ ...SCENES[key], alt: '' }} eager fetchPriority="low" />
            <Photo className="ease-calm-first__photo" photo={SCENES[key]} eager fetchPriority={key === 'page' ? 'high' : 'low'} />
          </div>
        ))}
      </div>
      <div className="ease-calm-first__words">
        <div className="container ease-calm-first__in">
          <h1 className="ease-calm-first__title t-display" id="ease-calm-title">
            <span>{name}</span> <span>{rest.join(' ')}</span>
          </h1>
          <p className="ease-calm-first__second t-statement-m">{hero.second}</p>
          <div className="ease-calm-first__told" id="ease-calm-told" aria-live="polite">
            {hero.slides.map((slide) => (
              <div key={slide.key} className="ease-calm-told" data-on={slide.key === cause ? '' : undefined} inert={slide.key !== cause}>
                <div>
                  <p className="t-lede">{slide.line}</p>
                  {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                  {slide.last && <p className="t-lede">{slide.last}</p>}
                  {slide.facts && <Facts facts={slide.facts} whole className="ease-calm-told__facts t-body-s" />}
                </div>
              </div>
            ))}
          </div>
          <div className="ease-calm-first__calls">
            <Calls isOn={!cause} buttons={[offer]} />
            {hero.slides.map((slide) => (
              <Calls key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} />
            ))}
          </div>
          <p className="ease-calm-first__note t-meta">{hero.note}</p>
          <EaseCalmCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
        </div>
      </div>
    </section>
  );
}

/** The buttons at rest, or of the one chosen: they lie one over another, and those of one are there. */
function Calls({ isOn, buttons: [first, second] }) {
  return (
    <div className="ease-calm-calls" data-on={isOn ? '' : undefined} inert={!isOn}>
      <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
      {second && <Button variant="text" size="sm">{second.label}</Button>}
    </div>
  );
}
