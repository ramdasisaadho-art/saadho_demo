import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseFifthCauses } from './EaseFifthCauses.jsx';
import { SCENES } from './pictures.js';
import './ease-fifth-first.css';

/**
 * The first screen. Its right part is lit: what is given, and under it, as its own line, what one can give to. Its left part is in the shade, and has the
 * words: the one who gives sits there, in the next section's picture, which lies under this screen (ease-fifth.css). One of the things chosen brings its
 * photograph at the right, and its words and button unfold under the title. Pressed again, it goes.
 * hero: words.js;  offer: the button at rest;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseFifthFirst({ hero, offer, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  const shown = cause ?? 'page';
  return (
    <section className="ease-fifth-first" aria-labelledby="ease-fifth-title" data-nav="dark">
      <div className="ease-fifth-first__lit">
        {['page', ...hero.slides.map(({ key }) => key)].map((key) => (
          <div key={key} className="ease-fifth-first__picture" data-scene={key} data-on={key === shown ? '' : undefined} aria-hidden={key !== shown}>
            <Photo className="ease-fifth-first__photo" photo={SCENES[key]} eager fetchPriority={key === 'page' ? 'high' : 'low'} />
          </div>
        ))}
      </div>
      <div className="ease-fifth-first__words">
        <h1 className="ease-fifth-first__title t-display" id="ease-fifth-title">
          <span>{name}</span> <span>{rest.join(' ')}</span>
        </h1>
        <p className="ease-fifth-first__second t-statement-m">{hero.second}</p>
        <div className="ease-fifth-first__told" id="ease-fifth-told" aria-live="polite">
          {hero.slides.map((slide) => (
            <div key={slide.key} className="ease-fifth-told" data-on={slide.key === cause ? '' : undefined} inert={slide.key !== cause}>
              <div>
                <p className="t-lede">{slide.line}</p>
                {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                {slide.last && <p className="t-lede">{slide.last}</p>}
                {slide.facts && <Facts facts={slide.facts} whole className="ease-fifth-told__facts t-body-s" />}
              </div>
            </div>
          ))}
        </div>
        <div className="ease-fifth-first__calls">
          <Calls isOn={!cause} buttons={[offer]} />
          {hero.slides.map((slide) => (
            <Calls key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} />
          ))}
        </div>
        <p className="ease-fifth-first__note t-meta">{hero.note}</p>
      </div>
      <EaseFifthCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
    </section>
  );
}

/** The buttons at rest, or of the one chosen: they lie one over another, and those of one are there. */
function Calls({ isOn, buttons: [first, second] }) {
  return (
    <div className="ease-fifth-calls" data-on={isOn ? '' : undefined} inert={!isOn}>
      <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
      {second && <Button variant="text" size="sm">{second.label}</Button>}
    </div>
  );
}
