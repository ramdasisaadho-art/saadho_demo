import { useEffect, useId, useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Button } from '#components/Button.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { cx } from '#lib/cx.js';
import { Facts } from '../../given/Facts.jsx';
import { Flower } from './Flower.jsx';
import { Offering } from './Offering.jsx';
import { FOUR, PHOTOS } from './pictures.js';
import './bloom-hero.css';

/**
 * The first screen: the page's name, one button and its note, and beside them the painted offering, on bare paper. Under them the names of what one can give to, each
 * with a bud. One that is chosen opens its bud and has its photograph, its line and its own button; the offering then lies before the photograph. Chosen again, it is let go.
 *
 * words: words.hero;  offer: the button that belongs to no single cause (words.bar.button);  onLies: told as the offering is given another place
 */
export function BloomHero({ words, offer, onLies }) {
  const { slides } = words;
  const id = useId();
  const [chosen, setChosen] = useState(null);
  // A photograph is fetched as it is first asked for, or as one comes near its name
  const [asked, setAsked] = useState([]);
  const ask = (key) => setAsked((all) => (all.includes(key) ? all : [...all, key]));
  const choose = (key) => {
    ask(key);
    setChosen((now) => (now === key ? null : key));
  };

  useEffect(onLies, [chosen, onLies]);

  return (
    <section className="bloom-hero" aria-labelledby={`${id}-title`} data-chosen={chosen || undefined}>
      <div className="container bloom-hero__in">
        <header className="bloom-hero__head">
          <h1 className="bloom-hero__title t-display" id={`${id}-title`}>{words.title}</h1>
          <p className="bloom-hero__second t-statement-m">{words.second}</p>
        </header>

        {/* All of them lie in one place, and what was said goes before the next comes */}
        <div className="bloom-hero__said" id={`${id}-said`} aria-live="polite">
          <div className={cx('bloom-hero__one', !chosen && 'is-on')}>
            <Button iconAfter={<ArrowIcon />}>{offer.label}</Button>
            <p className="bloom-hero__note t-meta">{words.note}</p>
          </div>
          {slides.map(({ key, line, last, facts, buttons }) => (
            <div key={key} className={cx('bloom-hero__one', key === chosen && 'is-on')}>
              <p className="bloom-hero__line t-body-s">{line}</p>
              <div className="bloom-hero__calls">
                {buttons.map(({ label, gift, to }) => (gift ? <Button key={label} iconAfter={<ArrowIcon />}>{label}</Button> : <MoreLink key={label} label={label} href={to} />))}
              </div>
              {last && <p className="bloom-hero__last t-meta">{last}</p>}
              {facts && <Facts facts={facts} whole className="bloom-hero__facts t-meta" />}
            </div>
          ))}
        </div>

        <ul className="bloom-hero__causes" aria-label={words.label}>
          {slides.map(({ key, title }, i) => (
            <li key={key}>
              <button type="button" className="bloom-hero__cause t-statement-s" aria-pressed={key === chosen} aria-controls={`${id}-said`} onPointerEnter={() => ask(key)} onFocus={() => ask(key)} onClick={() => choose(key)}>
                <Flower {...FOUR[i]} className="bloom-hero__bud" />
                <span>{title}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="bloom-hero__stage">
          <div className="bloom-hero__photos">
            {asked.map((key) => {
              const { photo, position, closer, from } = PHOTOS[key];
              return (
                <img
                  key={key}
                  className="bloom-hero__photo"
                  data-shown={key === chosen || undefined}
                  src={photo.src}
                  width={photo.width}
                  height={photo.height}
                  alt={key === chosen ? photo.alt : ''}
                  style={{ objectPosition: position, '--closer': closer, transformOrigin: from }}
                  decoding="async"
                />
              );
            })}
          </div>
          <Offering className="bloom-hero__offering" />
          {/* Where it will lie, while it is still on its way there (useGoesOver.js) */}
          <span className="bloom-hero__offering bloom-hero__offering--place" data-lies aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
