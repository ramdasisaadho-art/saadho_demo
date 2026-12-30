import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Facts } from '../../given/Facts.jsx';
import { EaseSecondCauses } from './EaseSecondCauses.jsx';
import { LEAVES, SCENES } from './pictures.js';
import './ease-second-scene.css';
import './ease-second-leaves.css';
import './ease-second-first.css';

/**
 * The first screen: what one can give to, as upright photographs side by side, from edge to edge, and all words in one column at the left, low, as the
 * programs' are. Each leaf has its name at its foot. One that is chosen opens to its whole photograph, and its words unfold under the title, with its button.
 * Pressed again, it closes. (Wide, the whole photograph is a wide one of the same moment; narrow, it is the leaf's own, which is upright.)
 * hero: words.js;  offer: the button at rest;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseSecondFirst({ hero, offer, cause, onCause }) {
  const [name, ...rest] = hero.title.split(' ');
  const { slides } = hero;
  return (
    <section className="ease-second-first" aria-labelledby="ease-second-title" data-nav="dark" data-chosen={cause ? '' : undefined}>
      <div className="ease-second-first__stage">
        <div className="ease-second-first__ground" />
        <div className="ease-second-first__screen">
          {slides.map(({ key }, i) => (
            <div key={key} className="ease-second-leaf" data-leaf={key} style={{ '--i': i }} {...place(i, slides.length)}>
              <div className="ease-second-leaf__in">
                <div className="ease-second-leaf__view">
                  <Photo className="ease-second-leaf__photo" photo={LEAVES[key]} eager fetchPriority="high" />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="ease-second-first__shade" />
        {slides.map(({ key }, i) => (
          <div key={key} className="ease-second-first__picture" data-scene={key} style={{ '--i': i }} data-on={key === cause ? '' : undefined} aria-hidden={key !== cause}>
            <Photo className="ease-second-first__photo" photo={SCENES[key]} />
            <div className="ease-second-first__whole" data-leaf={key}>
              <Photo className="ease-second-first__photo" photo={{ ...LEAVES[key], alt: SCENES[key].alt }} />
            </div>
          </div>
        ))}
      </div>
      <div className="ease-second-first__words">
        <div className="container ease-second-first__in">
          <h1 className="ease-second-first__title t-display" id="ease-second-title">
            <span>{name}</span> <span>{rest.join(' ')}</span>
          </h1>
          <p className="ease-second-first__second t-statement-m">{hero.second}</p>
          <div className="ease-second-first__told" id="ease-second-told" aria-live="polite">
            {slides.map((slide) => (
              <div key={slide.key} className="ease-second-told" data-on={slide.key === cause ? '' : undefined} inert={slide.key !== cause}>
                <div>
                  <p className="t-lede">{slide.line}</p>
                  {slide.lineOr && <p className="t-lede">{slide.lineOr}</p>}
                  {slide.last && <p className="t-lede">{slide.last}</p>}
                  {slide.facts && <Facts facts={slide.facts} whole className="ease-second-told__facts t-body-s" />}
                </div>
              </div>
            ))}
          </div>
          <div className="ease-second-first__calls">
            <Calls isOn={!cause} buttons={[offer]} />
            {slides.map((slide) => (
              <Calls key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} />
            ))}
          </div>
          <p className="ease-second-first__note t-meta">{hero.note}</p>
        </div>
        <EaseSecondCauses label={hero.label} slides={slides} cause={cause} onCause={onCause} />
      </div>
    </section>
  );
}

/**
 * Where a leaf stands in the screen as it opens: on the left side or the right, and whether it is an inner one, which goes under its neighbour before the two
 * leave together. Of three, the middle one goes with the left.
 */
function place(i, count) {
  const isLeft = i < count / 2;
  return { 'data-side': isLeft ? 'left' : 'right', 'data-inner': (isLeft ? i > 0 : i < count - 1) ? '' : undefined };
}

/** The buttons at rest, or of the one chosen: they lie one over another, and those of one are there. */
function Calls({ isOn, buttons: [first, second] }) {
  return (
    <div className="ease-second-calls" data-on={isOn ? '' : undefined} inert={!isOn}>
      <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
      {second && <Button variant="text" size="sm">{second.label}</Button>}
    </div>
  );
}
