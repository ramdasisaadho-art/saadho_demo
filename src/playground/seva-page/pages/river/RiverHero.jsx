import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import { RiverWash } from './RiverWash.jsx';
import './river-hero.css';

/** The first screen: bright paper, the page's name on it, and behind it the spring the river comes from. words: `hero` */
export function RiverHero({ words: { eyebrow, heading, line, button } }) {
  return (
    <section className="seva-river-hero" aria-labelledby="seva-title">
      <RiverWash name="seva-spring" flows="in" className="seva-river-hero__wash" />
      <div className="container seva-river-hero__inner">
        <div className={cx('seva-river-hero__words', 'seva-river-clear')}>
          <p className="seva-river-hero__eyebrow t-label">{eyebrow}</p>
          <h1 className="seva-river-hero__name t-display" id="seva-title">{heading}</h1>
          <p className="seva-river-hero__line t-body-l">{line}</p>
          <div className="seva-river-hero__call">
            <Button href={button.to} iconAfter={<ArrowIcon />}>{button.label}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
