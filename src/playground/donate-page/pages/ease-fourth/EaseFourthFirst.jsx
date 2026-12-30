import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { EaseFourthCauses } from './EaseFourthCauses.jsx';
import { EaseFourthWord } from './EaseFourthWord.jsx';
import { SCENES } from './pictures.js';
import './ease-fourth-scene.css';
import './ease-fourth-first.css';

/**
 * The first screen: one whole photograph, and on its quiet side one column of type: the page's name, and right under it what one gives to, each a large
 * line. The photograph is that of the line one points at or has chosen; a chosen one opens its words under its name, and the button takes its name.
 * hero: words.js;  offer: the button at rest;  word: { was, is }, the first word and what it turns into;  more: the rest of the title
 * cause: the key of the one chosen, or null;  shown: the key of the one whose photograph is there;  onCause(key): one is pressed;  onNear(key | null): one is pointed at
 */
export function EaseFourthFirst({ hero, offer, word, more, cause, shown, onCause, onNear }) {
  return (
    <section className="ease-fourth-first" aria-labelledby="ease-fourth-title" data-nav="dark" data-open={cause ? '' : undefined}>
      <div className="ease-fourth-first__scene">
        {hero.slides.map(({ key }, i) => (
          <div key={key} className="ease-fourth-first__picture" data-scene={key} data-on={key === shown ? '' : undefined} aria-hidden={key !== shown}>
            <Photo className="ease-fourth-first__photo" photo={SCENES[key]} eager fetchPriority={i ? 'low' : 'high'} />
          </div>
        ))}
      </div>
      <div className="ease-fourth-first__words">
        <div className="ease-fourth-first__in">
          <div className="ease-fourth-first__head">
            <h1 className="ease-fourth-name t-display" id="ease-fourth-title">
              <span className="visually-hidden">{hero.title}</span>
              <EaseFourthWord {...word} side="was" />
              <span className="ease-fourth-name__more t-statement-l" aria-hidden="true">{more}</span>
            </h1>
            <p className="ease-fourth-first__second t-label"><span>{hero.second}</span></p>
          </div>
          <div className="ease-fourth-first__rest">
            <EaseFourthCauses label={hero.label} slides={hero.slides} cause={cause} shown={shown} onCause={onCause} onNear={onNear} />
            <div className="ease-fourth-first__calls">
              <Calls isOn={!cause} buttons={[offer]} />
              {hero.slides.map((slide) => (
                <Calls key={slide.key} isOn={slide.key === cause} buttons={slide.buttons} />
              ))}
            </div>
            <p className="ease-fourth-first__note t-meta">{hero.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The buttons at rest, or of the one chosen: they lie one over another, and those of one are there. */
function Calls({ isOn, buttons: [first, second] }) {
  return (
    <div className="ease-fourth-calls" data-on={isOn ? '' : undefined} inert={!isOn}>
      <Button iconAfter={<ArrowIcon />}>{first.label}</Button>
      {second && <Button variant="text" size="sm">{second.label}</Button>}
    </div>
  );
}
