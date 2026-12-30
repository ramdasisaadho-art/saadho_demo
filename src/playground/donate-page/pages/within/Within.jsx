import { useEffect, useId, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useReducedMotion } from '#lib/hooks.js';
import { Button } from '#components/Button.jsx';
import { Quote } from '#components/Quote.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import { PICTURES } from './pictures.js';
import { useGathering } from './useGathering.js';
import './within.css';

const at = ([x, y]) => `${x * 100}% ${y * 100}%`;

/**
 * The top of the Donate page: the first screen and "Dāna transforms the one who gives", as one movement.
 * The first screen is one photograph from edge to edge, of the thing one gives to; its four names stand on a line at its foot.
 * As one scrolls, the photograph gathers into a circle round the place where the giving happens, and comes to rest beside the section's words.
 */
export default function Within({ words: { hero, dana } }) {
  const id = useId();
  const [chosen, setChosen] = useState(hero.slides[0].key);
  const key = hero.slides.some((slide) => slide.key === chosen) ? chosen : hero.slides[0].key;
  const still = useReducedMotion();

  const root = useRef(null);
  const slot = useRef(null);
  const disc = useRef(null);
  const view = useRef(null);
  const shade = useRef(null);
  const pictures = useRef([]);
  pictures.current = hero.slides.map(({ key: k }, i) => ({ ...PICTURES[k], ...PICTURES[k].photo, el: pictures.current[i]?.el }));
  useGathering({ root, slot, disc, view, shade, pictures, on: !still });

  // The four gifts come one after another, once they are seen
  const gifts = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.2 });
    watch.observe(gifts.current);
    return () => watch.disconnect();
  }, []);

  const tabs = useRef([]);
  // On a phone the names are one row that is drawn along: the chosen one comes into sight
  const choose = (i) => {
    setChosen(hero.slides[i].key);
    tabs.current[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = hero.slides.findIndex((slide) => slide.key === key);
    const next = (i + step + hero.slides.length) % hero.slides.length;
    choose(next);
    tabs.current[next]?.focus();
  };

  return (
    <main className="within" ref={root}>
      <header className="within__top" data-nav="dark">
        {/* Where nothing travels, and before the script is there: the first screen's own photograph */}
        <div className="within__still" aria-hidden="true">
          {hero.slides.map((slide) => (
            <img key={slide.key} className={cx('within__photo', slide.key === key && 'is-on')} src={PICTURES[slide.key].photo.src} alt="" style={{ '--wide': at(PICTURES[slide.key].wide), '--tall': at(PICTURES[slide.key].tall) }} />
          ))}
          <div className="within__shade" />
        </div>

        <div className="container within__top-in">
          <div className="within__slides">
            {hero.slides.map((slide) => {
              const on = slide.key === key;
              return (
                <div key={slide.key} id={`${id}-${slide.key}`} role="tabpanel" aria-labelledby={`${id}-tab-${slide.key}`} className={cx('within__slide', on && 'is-on')} inert={!on}>
                  <h1 className="within__title t-display">{slide.title}</h1>
                  <p className="within__line t-body-l">{slide.line}</p>
                  {slide.last && <p className="within__last t-body-s">{slide.last}</p>}
                  {slide.facts && <Facts facts={slide.facts} className="within__facts t-body-s" />}
                  <div className="within__buttons">
                    {slide.buttons.map((button) =>
                      button.gift ? (
                        <Button key={button.label} iconAfter={<ArrowIcon />}>{button.label}</Button>
                      ) : (
                        <Button key={button.label} variant="text" href={button.to} className="within__more">{button.label}</Button>
                      ),
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="within__foot">
            <div className="within__causes no-bar" role="tablist" aria-label={hero.label} onKeyDown={onKeyDown}>
              {hero.slides.map((slide, i) => (
                <button
                  key={slide.key}
                  ref={(el) => { tabs.current[i] = el; }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${slide.key}`}
                  aria-selected={slide.key === key}
                  aria-controls={`${id}-${slide.key}`}
                  tabIndex={slide.key === key ? 0 : -1}
                  className="within__cause t-statement-s"
                  onClick={() => choose(i)}
                >
                  {slide.title}
                </button>
              ))}
            </div>
            <p className="within__note t-meta">{hero.note}</p>
          </div>
        </div>
      </header>

      <section className="within__dana" aria-labelledby={`${id}-dana`} data-nav="dark">
        <div className="container within__dana-in">
          <div className="within__words">
            <p className="within__sanskrit t-heading" lang="sa">{dana.sanskrit}</p>
            <p className="within__eyebrow t-label">{dana.eyebrow}</p>
            <h2 className="within__heading t-title" id={`${id}-dana`}>{dana.heading}</h2>
            <Quote className="within__quote" quote={dana.quote.text} name={dana.quote.name} size="m" marks />
            <p className="within__intro t-lede">{dana.intro}</p>
          </div>

          <div className="within__slot" ref={slot}>
            <div className="within__ring" aria-hidden="true" />
            <div className="within__disc" ref={disc}>
              <div className="within__view" ref={view}>
                {hero.slides.map((slide, i) => (
                  <img
                    key={slide.key}
                    ref={(el) => { if (pictures.current[i]) pictures.current[i].el = el; }}
                    className={cx('within__photo', slide.key === key && 'is-on')}
                    src={PICTURES[slide.key].photo.src}
                    alt={slide.key === key ? PICTURES[slide.key].photo.alt : ''}
                    style={{ objectPosition: at(PICTURES[slide.key].heart) }}
                    decoding="async"
                  />
                ))}
                <div className="within__shade" ref={shade} aria-hidden="true" />
              </div>
            </div>
          </div>

          <ul className={cx('within__gifts', seen && 'is-seen')} ref={gifts}>
            {dana.items.map((item, i) => (
              <li key={item.title} className="within__gift" style={{ '--i': i }}>
                <p className="within__hindi t-heading-s" lang="hi">{item.hindi}</p>
                <h3 className="within__name t-heading">{item.title}</h3>
                <p className="within__text t-body">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
