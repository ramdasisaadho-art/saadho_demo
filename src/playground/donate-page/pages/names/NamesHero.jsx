import { useId, useRef } from 'react';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { NamesLine } from './NamesLine.jsx';
import { NamesOften } from './NamesOften.jsx';
import { useLines } from './useLines.js';
import './names-hero.css';

/**
 * The first screen: what the page is and how one gives, together, and under it the names of what one can give to, a photograph in each. None is
 * chosen at first. The one that is pressed opens, with its line and its button; pressed again, it closes.
 * Then its button has the clay, and the one over the names steps back.
 * offer: the button of the offering that belongs to no one cause;  often: the names of once and monthly
 */
export function NamesHero({ hero, offer, often }) {
  const id = useId();
  const list = useRef(null);
  const { open, isParted, press, onKeyDown } = useLines(list, hero.slides.length);
  return (
    <section className="names-hero" aria-labelledby={`${id}-title`}>
      <div className="container names-hero__in">
        <header className="names-hero__head">
          <h1 className="names-hero__title t-display" id={`${id}-title`}>
            {hero.title}
          </h1>
          <p className="names-hero__second t-title-s">{hero.second}</p>
          <div className="names-hero__offer">
            <NamesOften often={often} />
            <Button variant={open ? 'tint' : 'primary'} iconAfter={<ArrowIcon />}>{offer.label}</Button>
            <p className="names-hero__note t-meta">{hero.note}</p>
          </div>
        </header>
        <ul ref={list} className="names-lines" data-open={open ?? undefined} aria-label={hero.label} style={{ '--names-count': hero.slides.length }} onKeyDown={onKeyDown}>
          {hero.slides.map((slide, i) => (
            <NamesLine key={slide.key} slide={slide} isOpen={open === slide.key} isParted={isParted(i)} onPress={press} />
          ))}
        </ul>
      </div>
    </section>
  );
}
