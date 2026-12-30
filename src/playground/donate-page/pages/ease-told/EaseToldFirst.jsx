import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseToldCauses } from './EaseToldCauses.jsx';
import { SCENES } from './pictures.js';
import './scene.css';
import './ease-told-first.css';

/**
 * The first screen: one photograph, in which the one who gives and the one who is given to are both seen, and all the words in one group on its dark side.
 * On the line at its foot stands what one can give to; one that is chosen brings its photograph, its words and its button, and pressed again it goes.
 * hero: words.js;  offer: the button at rest;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseToldFirst({ hero, offer, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  const shown = cause ?? 'page';
  const scenes = ['page', ...hero.slides.map(({ key }) => key)];
  return (
    <section className="ease-told-first" aria-labelledby="ease-told-title" data-nav="dark">
      <div className="ease-told-first__scene">
        {scenes.map((key) => (
          <div key={key} className="ease-told-first__picture" data-given={key} data-on={key === shown ? '' : undefined} aria-hidden={key !== shown}>
            <Photo className="ease-told-first__photo" photo={SCENES[key]} eager fetchPriority={key === 'page' ? 'high' : 'low'} />
          </div>
        ))}
      </div>
      <div className="ease-told-first__shade" aria-hidden="true" />
      <div className="ease-told-first__words">
        <div className="container ease-told-first__in">
          <h1 className="ease-told-first__title" id="ease-told-title">
            <span className="ease-told-first__name t-display">{name}</span>{' '}
            <span className="ease-told-first__rest t-title">{rest.join(' ')}</span>
          </h1>
          <div className="ease-told-first__says" id="ease-told-says" aria-live="polite">
            <Says isOn={!cause} gold={hero.second} buttons={[offer]} note={hero.note} />
            {hero.slides.map((slide) => (
              <Says key={slide.key} isOn={slide.key === cause} page={hero.title} gold={slide.title} buttons={slide.buttons} note={hero.note}>
                <p className="t-lede">{slide.line}</p>
                {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                {slide.last && <p className="ease-told-first__last t-body-s">{slide.last}</p>}
                {slide.facts && <Facts facts={slide.facts} whole className="ease-told-first__facts t-body-s" />}
              </Says>
            ))}
          </div>
          <EaseToldCauses label={hero.label} slides={hero.slides} cause={cause} onCause={onCause} />
        </div>
      </div>
    </section>
  );
}

/**
 * Under the page's name: the line in gold, what is said of it, its buttons and the note. There is one for the page and one for each cause, one over
 * another, and one of them is seen.
 * page: the page's name once more, small: on a phone what is said of a cause takes the large one's place
 */
function Says({ isOn, page, gold, buttons: [first, second], note, children }) {
  return (
    <div className="ease-told-says" data-on={isOn ? '' : undefined} inert={!isOn}>
      {page && <p className="ease-told-says__page t-title" aria-hidden="true">{page}</p>}
      <p className="ease-told-says__gold t-heading">{gold}</p>
      {children && <div className="ease-told-says__more">{children}</div>}
      <div className="ease-told-says__buttons">
        <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
        {second && <Button variant="text" size="sm">{second.label}</Button>}
      </div>
      <p className="ease-told-says__note t-meta">{note}</p>
    </div>
  );
}
