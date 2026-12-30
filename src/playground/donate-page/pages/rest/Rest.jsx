import { useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useReducedMotion } from '#lib/hooks.js';
import { Button } from '#components/Button.jsx';
import { Quote } from '#components/Quote.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { PICTURES } from './pictures.js';
import { useComingToRest } from './useComingToRest.js';
import './rest.css';

const at = ([x, y]) => `${x * 100}% ${y * 100}%`;

/**
 * The top of the Donate page: the first screen and "Dāna transforms the one who gives", as one movement, with few words in sight.
 * The first screen is one photograph from edge to edge with the page's own name, its second voice and one button; the four things one can
 * give to stand as names on a line at its foot. A name that is pressed brings its photograph, its line and its button; pressed again, the page's own return.
 * As one scrolls the words go, and the photograph draws in and comes to rest on the paper, beside the section's words.
 * The four gifts are their Hindi word and their name; the words of one come when it is pressed.
 * (Of Winter Seva's slide, "Last winter…" and the facts are not on the first screen: the campaign's own section has the facts.)
 */
export default function Rest({ words: { hero, dana, bar } }) {
  const id = useId();
  // Which thing to give to is chosen: none at first, so the page speaks for itself
  const [chosen, setChosen] = useState(null);
  const key = hero.slides.some((slide) => slide.key === chosen) ? chosen : 'page';
  const still = useReducedMotion();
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

          {/* The page's own button, or the line and the button of what was chosen: they lie on one another, so nothing jumps */}
          <div className="rest__calls" id={`${id}-call`} aria-live="polite">
            <div className={cx('rest__call', key === 'page' && 'is-on')} inert={key !== 'page'}>
              <div className="rest__buttons">
                <Button iconAfter={<ArrowIcon />}>{bar.button.label}</Button>
              </div>
            </div>
            {hero.slides.map((slide) => (
              <div key={slide.key} className={cx('rest__call', slide.key === key && 'is-on')} inert={slide.key !== key}>
                <p className="rest__line t-body-l">{slide.line}</p>
                <div className="rest__buttons">
                  {slide.buttons.map((button) =>
                    button.gift ? (
                      <Button key={button.label} iconAfter={<ArrowIcon />}>{button.label}</Button>
                    ) : (
                      <Button key={button.label} variant="text" href={button.to} className="rest__more">{button.label}</Button>
                    ),
                  )}
                </div>
              </div>
            ))}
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
                    onClick={() => choose(slide, i)}
                  >
                    {slide.title}
                  </button>
                </li>
              ))}
            </ul>
            <p className="rest__note t-meta">{hero.note}</p>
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
                    <span className="rest__name t-heading-s">{item.title}</span>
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
