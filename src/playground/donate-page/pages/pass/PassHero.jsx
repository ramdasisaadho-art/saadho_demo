import { useEffect, useId, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useHydrated, useReducedMotion } from '#lib/hooks.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PassCause } from './PassCause.jsx';
import { PICTURES, SERVING } from './pictures.js';
import './pass-hero.css';

// The share of a window one may scroll before a chosen thing gives way: the paper then reaches the food
const GIVES_WAY = 0.1;

/**
 * The first screen: hands that serve a meal, and beside them the page's name, what it is, and one button. On the line at its foot, what one can give to, each
 * with a small photograph: press one, and its large photograph and its own words come. As one goes on, or presses it again, the meal comes back.
 * button: { label } of the general offering;  top: a ref to the page's top
 */
export function PassHero({ hero, button, top }) {
  const id = useId();
  const [chosen, setChosen] = useState(null);
  const still = useReducedMotion();
  const isHydrated = useHydrated();
  const slide = hero.slides.find(({ key }) => key === chosen);
  const isMeal = !slide || PICTURES[slide.key].photo === SERVING;
  const [name, ...rest] = hero.title.split(' ');

  useEffect(() => {
    if (!chosen || still) return undefined;
    const goesOn = () => -top.current.getBoundingClientRect().top > window.innerHeight * GIVES_WAY && setChosen(null);
    window.addEventListener('scroll', goesOn, { passive: true });
    return () => window.removeEventListener('scroll', goesOn);
  }, [chosen, still, top]);

  // It holds its place under the paper: whoever comes back to it by the keyboard is brought to where it is seen, at once, so that a press is not undone on the way
  const comeBack = ({ target }) => {
    if (still || !target.matches(':focus-visible') || top.current.getBoundingClientRect().top >= 0) return;
    top.current.scrollIntoView({ behavior: 'instant' });
  };

  return (
    <section className={cx('pass-hero pass-frame', slide && 'has-chosen')} aria-labelledby={`${id}-title`} data-nav="dark" onFocus={comeBack} onKeyDown={({ key }) => key === 'Escape' && setChosen(null)}>
      <div className="pass-hero__light">
        <img className="pass-frame__serving" src={SERVING.src} alt={isMeal ? SERVING.alt : ''} width={SERVING.width} height={SERVING.height} fetchPriority="high" />
        {hero.slides.map(({ key }) => {
          const { photo, wide, closer = 1, tall, high = 1 } = PICTURES[key];
          return photo !== SERVING && (
            <div key={key} className={cx('pass-hero__photo', key === chosen && 'is-on')} style={{ '--at-wide': wide, '--closer': closer, '--at-tall': tall, '--high': high }}>
              <img src={photo.src} alt={key === chosen ? photo.alt : ''} decoding="async" fetchPriority="low" />
            </div>
          );
        })}
      </div>
      <div className="pass-hero__shade" aria-hidden="true" />

      <div className="pass-hero__words">
        <h1 className="pass-hero__title" id={`${id}-title`}>
          <span className="pass-hero__name t-display">{name}</span>{' '}
          <span className="pass-hero__rest t-title">{rest.join(' ')}</span>
        </h1>
        <div className={cx('pass-hero__says', !slide && 'is-on')} inert={Boolean(slide)}>
          <p className="pass-hero__second t-statement-m">{hero.second}</p>
          <Button iconAfter={<ArrowIcon />}>{button.label}</Button>
          <p className="pass-hero__note t-body-s">{hero.note}</p>
        </div>
        {hero.slides.map((one) => (
          <PassCause key={one.key} id={`${id}-${one.key}`} slide={one} isOn={one.key === chosen} isAway={isHydrated && one.key !== chosen} />
        ))}
      </div>

      <ul className="pass-hero__causes" aria-label={hero.label}>
        {hero.slides.map(({ key, title }, i) => {
          const { photo, small, near } = PICTURES[key];
          return (
            <li key={key} style={{ '--i': i }}>
              <button type="button" className="pass-hero__cause" aria-pressed={key === chosen} aria-controls={`${id}-${key}`} onClick={() => setChosen(key === chosen ? null : key)}>
                <span className="pass-hero__small">
                  <img src={photo.src} alt="" style={{ objectPosition: small, transformOrigin: small, scale: String(near) }} />
                </span>
                <span className="t-statement-s"><span className="pass-hero__cause-name">{title}</span></span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
