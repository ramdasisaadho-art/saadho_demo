import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { Facts } from '../../given/Facts.jsx';
import { FIRST, PHOTOS } from './photos.js';
import './lens-hero.css';

/**
 * The first screen's words, on the photograph's soft side, in one calm group: the page's name, its second voice, one button and the line that belongs to it. On the
 * paper at the foot the things one can give to, each with a small piece of its photograph: press one, and photograph and words become its own; press it again, and
 * the first ones are back.
 * hero: words.hero;  offer: the button that belongs to none of them;  lens: useLens();  place: where the words stand (photos.js, `before`)
 */
export function LensHero({ hero, offer, lens, place: [side, height, tone] }) {
  const { title, second, slides, note, label } = hero;
  const places = [{ key: FIRST, title: second, buttons: [offer] }, ...slides];
  return (
    <section className="lens-hero" aria-labelledby="lens-hero-title">
      <div className="lens-hero__words" data-side={side} data-height={height} data-tone={tone} data-away={lens.isAway || undefined} data-on-paper>
        <h1 className="lens-hero__title t-display" id="lens-hero-title">{title}</h1>
        <div className="lens-hero__ones">
          {places.map((one) => (
            <div key={one.key} id={`lens-${one.key}`} className="lens-hero__one" hidden={one.key !== lens.said}>
              <p className="lens-hero__second t-statement-m">{one.title}</p>
              {/* (the ashram has two texts to choose from: this one asks) */}
              {one.line && <p className="lens-hero__line t-lede">{one.lineOr ?? one.line}</p>}
              {one.last && <p className="lens-hero__last t-statement-s">{one.last}</p>}
              <div className="lens-hero__calls">
                {one.buttons.map(({ label: says, to }) =>
                  to ? (
                    <Button key={says} variant="text" className="lens-hero__more" href={to}>{says}</Button>
                  ) : (
                    <Button key={says} iconAfter={<ArrowIcon />}>{says}</Button>
                  ),
                )}
              </div>
              {one.facts && <Facts facts={one.facts} whole className="lens-hero__small lens-hero__facts t-meta" />}
              <p className="lens-hero__small t-meta">{note}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="lens-hero__causes" role="group" aria-label={label} data-on-paper>
        <div className="container lens-hero__row">
          {slides.map(({ key, title: name }) => {
            const isOn = key === lens.chosen;
            return (
              <button
                key={key}
                type="button"
                className="lens-hero__cause"
                aria-pressed={isOn}
                aria-controls={`lens-${key}`}
                onClick={() => lens.choose(isOn ? FIRST : key)}
                onPointerEnter={() => lens.nears(key)}
                onFocus={() => lens.nears(key)}
              >
                <img className="lens-hero__small-photo" src={PHOTOS[key].small} width="160" height="160" alt="" />
                <span className="lens-hero__name t-statement-s">
                  {name}
                  <BrushLine />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
