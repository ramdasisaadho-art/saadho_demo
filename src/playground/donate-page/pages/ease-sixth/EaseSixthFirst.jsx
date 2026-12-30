import { useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseSixthCauses } from './EaseSixthCauses.jsx';
import { SCENES } from './pictures.js';
import { usePast } from './usePast.js';
import './ease-sixth-first.css';

/**
 * The first screen: the people at the left, the words in one column beside them, low, and on the line at its foot what one can give to. Its photograph
 * isn't its own: it is the next section's, seen through this one's shade (ease-sixth.css). One that is chosen lays its own photograph into the shade,
 * with its button, and its words unfold under the title. Pressed again, it goes; and once the page has gone on a little (`__mark`) its photograph gives
 * way to the page's own, which the light then comes to. The section is the whole shade, and so hangs under the first screen: `__in` is that screen itself,
 * and says so to the navigation.
 * hero: words.js;  offer: the button at rest;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseSixthFirst({ hero, offer, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  const mark = useRef(null);
  const isPast = usePast(mark);
  return (
    <section className="ease-sixth-first" aria-labelledby="ease-sixth-title">
      <span ref={mark} className="ease-sixth-first__mark" />
      <div className="ease-sixth-first__shade">
        <div className="ease-sixth-first__scenes" data-away={isPast ? '' : undefined}>
          {hero.slides.map(({ key }) => (
            <div key={key} className="ease-sixth-first__picture" data-scene={key} data-on={key === cause ? '' : undefined} aria-hidden={key !== cause}>
              <Photo className="ease-sixth-first__photo" photo={SCENES[key]} eager fetchPriority="low" />
            </div>
          ))}
        </div>
      </div>
      <div className="container ease-sixth-first__in" data-nav="dark">
        <div className="ease-sixth-first__column">
          <h1 className="ease-sixth-first__title" id="ease-sixth-title">
            <span className="ease-sixth-first__name t-display">{name}</span> <span className="ease-sixth-first__whom t-title">{rest.join(' ')}</span>
          </h1>
          <p className="ease-sixth-first__second t-statement-m">{hero.second}</p>
          <div className="ease-sixth-first__told" id="ease-sixth-told" aria-live="polite">
            {hero.slides.map((slide) => (
              <div key={slide.key} className="ease-sixth-told" data-on={slide.key === cause ? '' : undefined} inert={slide.key !== cause}>
                <div>
                  <p className="t-lede">{slide.line}</p>
                  {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                  {slide.last && <p className="t-lede">{slide.last}</p>}
                  {slide.facts && <Facts facts={slide.facts} whole className="t-body-s" />}
                </div>
              </div>
            ))}
          </div>
          <div className="ease-sixth-first__calls">
            <Calls isOn={!cause} buttons={[offer]} />
            {hero.slides.map((slide) => (
              <Calls key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} />
            ))}
          </div>
          <p className="ease-sixth-first__note t-meta">{hero.note}</p>
        </div>
        <EaseSixthCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
      </div>
    </section>
  );
}

/** The buttons at rest, or of the one chosen: they lie one over another, and those of one are there. */
function Calls({ isOn, buttons: [first, second] }) {
  return (
    <div className="ease-sixth-calls" data-on={isOn ? '' : undefined} inert={!isOn}>
      <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
      {second && <Button variant="text" size="sm">{second.label}</Button>}
    </div>
  );
}
