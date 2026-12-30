import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseThirdCauses } from './EaseThirdCauses.jsx';
import './ease-third-first.css';

/**
 * The words of the first screen, set as the programs' are: one column at the left, low, on the photograph's dusk (EaseThirdCamera.jsx). On the line at its
 * foot stands what one can give to; one that is chosen brings its photograph and its button, and its words unfold under the title. Pressed again, it goes.
 * hero: words.js;  offer: the button at rest;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseThirdFirst({ hero, offer, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  return (
    <section className="ease-third-first" aria-labelledby="ease-third-title" data-nav="dark" data-chosen={cause ? '' : undefined}>
      <div className="container ease-third-first__in">
        <h1 className="ease-third-first__title t-display" id="ease-third-title">
          <span>{name}</span> <span>{rest.join(' ')}</span>
        </h1>
        <p className="ease-third-first__second t-statement-m">{hero.second}</p>
        <div className="ease-third-first__told" id="ease-third-told" aria-live="polite">
          {hero.slides.map((slide) => (
            <div key={slide.key} className="ease-third-told" data-on={slide.key === cause ? '' : undefined} inert={slide.key !== cause}>
              <div>
                <p className="t-lede">{slide.line}</p>
                {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                {slide.last && <p className="t-lede">{slide.last}</p>}
                {slide.facts && <Facts facts={slide.facts} whole className="ease-third-told__facts t-body-s" />}
              </div>
            </div>
          ))}
        </div>
        <div className="ease-third-first__calls">
          <Calls isOn={!cause} buttons={[offer]} />
          {hero.slides.map((slide) => (
            <Calls key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} />
          ))}
        </div>
        <p className="ease-third-first__note t-meta">{hero.note}</p>
        <EaseThirdCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
      </div>
    </section>
  );
}

/** The buttons at rest, or of the one chosen: they lie one over another, and those of one are there. */
function Calls({ isOn, buttons: [first, second] }) {
  return (
    <div className="ease-third-calls" data-on={isOn ? '' : undefined} inert={!isOn}>
      <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
      {second && <Button variant="text" size="sm">{second.label}</Button>}
    </div>
  );
}
