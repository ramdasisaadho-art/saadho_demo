import { useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useReducedMotion } from '#lib/hooks.js';
import { Button } from '#components/Button.jsx';
import { Quote } from '#components/Quote.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Facts } from '../../given/Facts.jsx';
import { PICTURES } from './pictures.js';
import { useComingToRest } from './useComingToRest.js';
import './rest.css';

const at = ([x, y]) => `${x * 100}% ${y * 100}%`;

/**
 * The top of the Donate page: the first screen and "Dāna transforms the one who gives", as one movement, with few words in sight.
 * The first screen is one photograph from edge to edge with the page's own name, its second voice, once or monthly, one button and the note under it; the four things one can
 * give to stand as names on a line at its foot. A name that is pressed brings its photograph, its line and its button; pressed again, the page's own return.
 * As one scrolls the words go, and the photograph draws in and comes to rest on the paper, beside the section's words.
 * The four gifts are their Hindi word and their name; the words of one come when it is pressed.
 * The ashram has the second of the document's two texts (`lineOr`). Winter Seva's "Last winter…" and facts come small, with its line.
 */
// The site's warm paper, as the program pages have it (unless the address asks for another)
export const theme = 'dusk';

export default function Rest({ words: { hero, dana, bar, form } }) {
  const id = useId();
  // Which thing to give to is chosen: none at first, so the page speaks for itself
  const [chosen, setChosen] = useState(null);
  const key = hero.slides.some((slide) => slide.key === chosen) ? chosen : 'page';
  const still = useReducedMotion();
  // Once or each month: only said here, so that one sees at once that this is where one gives
  const [way, setWay] = useState('once');
  // Which gift's words are open: none at first
  const [open, setOpen] = useState(null);

  const keys = ['page', ...hero.slides.map((slide) => slide.key)];
  const root = useRef(null);
  const slot = useRef(null);
  const frame = useRef(null);
  const view = useRef(null);
  const shade = useRef(null);
  const pictures = useRef([]);
  pictures.current = keys.map((k, i) => ({ ...PICTURES[k], ...PICTURES[k].photo, el: pictures.current[i]?.el }));
  useComingToRest({ root, slot, frame, view, shade, pictures, on: !still });

  const names = useRef([]);
  // On a phone the names are one row that is drawn along: the chosen one comes into sight
  const choose = (slide, i) => {
    setChosen(slide.key === key ? null : slide.key);
    names.current[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };

  return (
    <main className="rest" ref={root}>
      <header className="rest__top" data-nav="dark">
        {/* Where nothing travels, and before the script is there: the first screen's own photograph */}
        <div className="rest__still" aria-hidden="true">
          {keys.map((k) => (
            <img key={k} className={cx('rest__photo', k === key && 'is-on')} src={PICTURES[k].photo.src} alt="" style={{ '--wide': at(PICTURES[k].wide), '--tall': at(PICTURES[k].tall) }} />
          ))}
          <div className="rest__shade" />
        </div>

        <div className="container rest__top-in">
          <h1 className="rest__title t-display">{hero.title}</h1>
          <p className="rest__second t-heading-l">{hero.second}</p>

          {/* What comes with the choice opens and closes over the button, so the name, the button and the note stay one group */}
          <div id={`${id}-call`} aria-live="polite">
            <div className={cx('rest__with', key === 'page' && 'is-on')} inert={key !== 'page'}>
              <div className="rest__with-in">
                <div className="rest__ways" role="group" aria-label={form.heading}>
                  {Object.entries(form.tabs).map(([name, label]) => (
                    <button key={name} type="button" className="rest__way t-body-s" aria-pressed={way === name} style={{ '--near': way === name ? 1 : 0 }} onClick={() => setWay(name)}>
                      {label}
                      <BrushLine ink />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {hero.slides.map((slide) => (
              <div key={slide.key} className={cx('rest__with', slide.key === key && 'is-on')} inert={slide.key !== key}>
                <div className="rest__with-in">
                  <p className="rest__line t-body-l">{slide.lineOr ?? slide.line}</p>
                  {slide.last && <p className="rest__last t-meta">{slide.last}</p>}
                  {slide.facts && <Facts facts={slide.facts} className="rest__facts t-meta" />}
                </div>
              </div>
            ))}
            <div className="rest__calls">
              {[{ key: 'page', buttons: [bar.button] }, ...hero.slides].map((slide) => (
                <div key={slide.key} className={cx('rest__call', slide.key === key && 'is-on')} inert={slide.key !== key}>
                  {slide.buttons.map((button) =>
                    button.gift ? (
                      <Button key={button.label} iconAfter={<ArrowIcon />}>{button.label}</Button>
                    ) : (
                      <Button key={button.label} variant="text" href={button.to} className="rest__more">{button.label}</Button>
                    ),
                  )}
                </div>
              ))}
            </div>
            <p className="rest__note t-meta">{hero.note}</p>
          </div>

          <div className="rest__foot">
            <p className="rest__label t-label" id={`${id}-causes`}>{hero.label}</p>
            <ul className="rest__causes no-bar" aria-labelledby={`${id}-causes`}>
              {hero.slides.map((slide, i) => (
                <li key={slide.key} className="rest__cause-row">
                  <button
                    ref={(el) => { names.current[i] = el; }}
                    type="button"
                    aria-pressed={slide.key === key}
                    aria-controls={`${id}-call`}
                    className="rest__cause t-statement-s"
                    style={{ '--near': slide.key === key ? 1 : 0 }}
                    onClick={() => choose(slide, i)}
                  >
                    <span className="rest__cause-name">
                      {slide.title}
                      <BrushLine ink />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      <section className="rest__dana" aria-labelledby={`${id}-dana`}>
        <div className="container rest__dana-in">
          <div className="rest__words">
            <p className="rest__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
            <p className="rest__eyebrow t-label">{dana.eyebrow}</p>
            <h2 className="rest__heading t-title" id={`${id}-dana`}>{dana.heading}</h2>
            <Quote className="rest__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks />
          </div>

          <div className="rest__slot" ref={slot}>
            <div className="rest__frame" ref={frame}>
              <div className="rest__view" ref={view}>
                {keys.map((k, i) => (
                  <img
                    key={k}
                    ref={(el) => { if (pictures.current[i]) pictures.current[i].el = el; }}
                    className={cx('rest__photo', k === key && 'is-on')}
                    src={PICTURES[k].photo.src}
                    alt={k === key ? PICTURES[k].photo.alt : ''}
                    style={{ objectPosition: at(PICTURES[k].heart) }}
                    decoding="async"
                  />
                ))}
                <div className="rest__shade" ref={shade} aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="rest__gifts">
            <p className="rest__intro t-lede">{dana.intro}</p>
            <ul className="rest__names">
              {dana.items.map((item, i) => (
                <li key={item.title}>
                  <button type="button" className="rest__gift" aria-expanded={open === i} aria-controls={`${id}-gift`} onClick={() => setOpen(open === i ? null : i)}>
                    <span className="rest__hindi t-title" lang="hi">{item.hindi}</span>
                    <span className="rest__name t-heading">{item.title}</span>
                    <PenIcon name="down" className="rest__sign" />
                  </button>
                </li>
              ))}
            </ul>
            {/* The words of the one that was pressed: they lie on one another, so the place keeps its height from one to the next */}
            <div id={`${id}-gift`} className={cx('rest__told', open !== null && 'is-open')} aria-live="polite" inert={open === null}>
              <div className="rest__told-in">
                {dana.items.map((item, i) => (
                  <p key={item.title} className={cx('rest__text t-body-l', open === i && 'is-on')} aria-hidden={open !== i}>{item.text}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
