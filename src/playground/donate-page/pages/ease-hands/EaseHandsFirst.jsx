import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseHandsCauses } from './EaseHandsCauses.jsx';
import { SCENES } from './pictures.js';
import './scene.css';
import './ease-hands-first.css';

/**
 * The first screen: one photograph, and all its words in one column on the dark beside what the hand gives. Under them, on the fine line the other pages'
 * facts stand under, four small photographs: what one can give to. One that is chosen fills the window, and brings its words and its button; pressed again
 * it goes.
 * hero: words.js;  offer: the button at rest;  lede: the sentence over it;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseHandsFirst({ hero, offer, lede, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  const shown = cause ?? 'page';
  const scenes = ['page', ...hero.slides.map(({ key }) => key)];
  return (
    <section className="ease-hands-first" aria-labelledby="ease-hands-title" data-nav="dark">
      <div className="ease-hands-first__scene">
        {scenes.map((key) => (
          <div key={key} className="ease-hands-first__picture" data-scene={key} data-on={key === shown ? '' : undefined} aria-hidden={key !== shown}>
            <Photo className="ease-hands-first__photo" photo={SCENES[key]} eager fetchPriority={key === 'page' ? 'high' : 'low'} />
          </div>
        ))}
      </div>
      <div className="ease-hands-first__shade" aria-hidden="true" />
      <div className="ease-hands-first__words">
        <div className="ease-hands-first__in">
          <div className="ease-hands-first__head">
            <h1 className="ease-hands-first__title t-display" id="ease-hands-title">
              <span className="ease-hands-first__name">{name}</span> <span className="ease-hands-first__rest">{rest.join(' ')}</span>
            </h1>
            <p className="ease-hands-first__second t-heading-l">{hero.second}</p>
          </div>
          <div className="ease-hands-first__told" id="ease-hands-told" aria-live="polite">
            <Told isOn={!cause} buttons={[offer]} note={hero.note}>
              <p className="ease-hands-first__lede t-lede">{lede}</p>
            </Told>
            {hero.slides.map((slide) => (
              <Told key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} note={hero.note}>
                <p className="t-lede">{slide.line}</p>
                {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                {slide.last && <p className="ease-hands-told__small t-body-s">{slide.last}</p>}
                {slide.facts && <Facts facts={slide.facts} whole className="ease-hands-told__small t-body-s" />}
              </Told>
            ))}
          </div>
          <EaseHandsCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
        </div>
      </div>
    </section>
  );
}

/** What is said of one of them, its buttons, and the note that holds for each: they lie one over another, and one is there. */
function Told({ isOn, buttons: [first, second], note, children }) {
  return (
    <div className="ease-hands-told" data-on={isOn ? '' : undefined} inert={!isOn}>
      {children}
      <div className="ease-hands-told__buttons">
        <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
        {second && <Button variant="text" size="sm">{second.label}</Button>}
      </div>
      <p className="ease-hands-told__note t-meta">{note}</p>
    </div>
  );
}
